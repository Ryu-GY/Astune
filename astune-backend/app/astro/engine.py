from __future__ import annotations

from dataclasses import dataclass
from datetime import UTC
from functools import cached_property
from pathlib import Path
import numpy as np

from app.astro.catalog import PreparedStarTarget, load_prepared_star_targets
from app.astro.schemas import (
    AstronomyMeta,
    BirthMomentInput,
    ReadingMetrics,
    RepresentativeStarResult,
    SelectedConstellation,
    SelectedStar,
)
from app.astro.time_utils import resolve_local_datetime
from app.core.error_codes import ErrorCode
from app.core.exceptions import AstuneError


@dataclass(frozen=True, slots=True)
class EngineConfig:
    catalog_path: Path
    ephemeris_path: Path
    source_label: str = "ESA Hipparcos bright subset"
    catalog_version: str = "hipparcos_bright_v1"
    engine_name: str = "Skyfield"


@dataclass(frozen=True, slots=True)
class CandidateScore:
    target: PreparedStarTarget
    altitude_deg: float
    azimuth_deg: float
    zenith_distance_deg: float


def _is_better_candidate(candidate: CandidateScore, best: CandidateScore | None) -> bool:
    if best is None:
        return True

    # 1) altitude 최대
    if candidate.altitude_deg != best.altitude_deg:
        return candidate.altitude_deg > best.altitude_deg

    # 2) zenith distance 최소
    if candidate.zenith_distance_deg != best.zenith_distance_deg:
        return candidate.zenith_distance_deg < best.zenith_distance_deg

    # 3) magnitude 최소(더 밝은 별)
    if candidate.target.record.magnitude != best.target.record.magnitude:
        return candidate.target.record.magnitude < best.target.record.magnitude

    # 4) 완전 동률이면 hip_id 안정 정렬
    return candidate.target.record.hip_id < best.target.record.hip_id


class AstronomyEngine:
    def __init__(self, config: EngineConfig) -> None:
        self.config = config

    @cached_property
    def _timescale(self):
        from skyfield.api import load

        # 오프라인 런타임을 위해 builtin=True 사용.
        return load.timescale(builtin=True)

    @cached_property
    def _ephemeris(self):
        from skyfield.api import load_file

        if not self.config.ephemeris_path.exists():
            raise AstuneError(
                ErrorCode.CATALOG_NOT_READY,
                "ephemeris file not found",
                details={"ephemeris_path": str(self.config.ephemeris_path)},
            )

        try:
            eph = load_file(str(self.config.ephemeris_path))
        except Exception as exc:
            raise AstuneError(ErrorCode.CATALOG_NOT_READY, "ephemeris file could not be loaded") from exc
        return eph

    @cached_property
    def _earth(self):
        return self._ephemeris["earth"]

    @cached_property
    def _prepared_targets(self) -> tuple[PreparedStarTarget, ...]:
        return load_prepared_star_targets(str(self.config.catalog_path))

    @cached_property
    def _star_field(self):
        from skyfield.api import Star
        records = [item.record for item in self._prepared_targets]
        return Star(
            ra_hours=np.array([star.ra_hours for star in records]),
            dec_degrees=np.array([star.dec_degrees for star in records]),
            ra_mas_per_year=np.array([star.ra_mas_per_year for star in records]),
            dec_mas_per_year=np.array([star.dec_mas_per_year for star in records]),
            parallax_mas=np.array([star.parallax_mas for star in records]),
            epoch=np.array([1721045.0 + star.epoch_year * 365.25 for star in records]),
        )

    @cached_property
    def _hip_ids(self):
        return np.array([item.record.hip_id for item in self._prepared_targets])

    @cached_property
    def _magnitudes(self):
        return np.array([item.record.magnitude for item in self._prepared_targets])

    def preflight(self) -> dict:
        """Warm reusable objects and check the local SPK without a network request."""
        self._earth
        self._star_field
        self._magnitudes
        self._timescale
        segments = self._ephemeris.segments
        start = max(segment.spk_segment.start_jd for segment in segments)
        end = min(segment.spk_segment.end_jd for segment in segments)
        if start >= end:
            raise AstuneError(ErrorCode.CATALOG_NOT_READY, "ephemeris has no shared date coverage")
        # Exercise Earth evaluation to catch incomplete or incompatible SPKs at startup.
        self._earth.at(self._timescale.tdb_jd((start + end) / 2))
        return {
            "catalog_version": self.config.catalog_version,
            "catalog_count": len(self._prepared_targets),
            "ephemeris": self.config.ephemeris_path.name,
            "start_jd_tdb": start, "end_jd_tdb": end,
            "start_tdb": self._timescale.tdb_jd(start).tdb_strftime("%Y-%m-%d"),
            "end_tdb": self._timescale.tdb_jd(end).tdb_strftime("%Y-%m-%d"),
        }

    def close(self) -> None:
        ephemeris = self.__dict__.pop("_ephemeris", None)
        self.__dict__.pop("_earth", None)
        if ephemeris is not None:
            ephemeris.close()

    def calculate_representative_star(
        self,
        request: BirthMomentInput,
    ) -> RepresentativeStarResult:
        from skyfield.api import wgs84
        from skyfield.errors import EphemerisRangeError

        if not self._prepared_targets:
            raise AstuneError(
                ErrorCode.BRIGHT_STAR_SUBSET_EMPTY,
                "bright star subset is empty",
            )

        resolved = resolve_local_datetime(
            local_date=request.birth_date,
            local_time=request.birth_time_local,
            timezone_name=request.timezone,
            dst_fold=request.dst_fold,
        )

        skyfield_time = self._timescale.from_datetime(resolved.utc_dt.astimezone(UTC))
        observer = self._earth + wgs84.latlon(request.latitude, request.longitude)

        best: CandidateScore | None = None
        candidate_count = 0
        try:
            observer_at_time = observer.at(skyfield_time)
            # One vectorized Skyfield observation replaces thousands of scalar calls.
            alt, az, _distance = observer_at_time.observe(self._star_field).apparent().altaz()
            altitudes, azimuths = np.asarray(alt.degrees), np.asarray(az.degrees)
            if not np.isfinite(altitudes).all() or not np.isfinite(azimuths).all():
                raise ValueError("non-finite apparent coordinates")
            # Fainter stars with a recorded astrological nature join the bright ones when the caller lists them.
            eligible = (self._magnitudes <= request.max_magnitude) | np.isin(self._hip_ids, request.extra_star_ids)
            visible = (altitudes > 0) & eligible
            candidate_count = int(np.count_nonzero(visible))
            for index in np.flatnonzero(visible):
                candidate = CandidateScore(
                    target=self._prepared_targets[index],
                    altitude_deg=float(altitudes[index]),
                    azimuth_deg=float(azimuths[index]),
                    zenith_distance_deg=float(90.0 - altitudes[index]),
                )
                if _is_better_candidate(candidate, best):
                    best = candidate
        except EphemerisRangeError as exc:
            raise AstuneError(ErrorCode.EPHEMERIS_OUT_OF_RANGE, "birth date is outside the ephemeris date range") from exc
        except Exception as exc:  # noqa: BLE001 - 라이브러리 예외를 도메인 에러로 래핑
            raise AstuneError(
                ErrorCode.CALCULATION_FAILED,
                "astronomical calculation failed",
            ) from exc

        if best is None:
            raise AstuneError(
                ErrorCode.NO_VISIBLE_STAR_CANDIDATE,
                "no visible star satisfies max_magnitude",
            )

        record = best.target.record
        return RepresentativeStarResult(
            selected_star=SelectedStar(
                id=record.hip_id,
                display_name=record.display_name,
                magnitude=record.magnitude,
            ),
            selected_constellation=SelectedConstellation(
                code=record.constellation_code,
                name_ko=record.constellation_name_ko,
                name_en=record.constellation_name_en,
            ),
            metrics=ReadingMetrics(
                zenith_distance_deg=round(best.zenith_distance_deg, 3),
                altitude_deg=round(best.altitude_deg, 3),
                azimuth_deg=round(best.azimuth_deg, 3),
            ),
            astronomy_meta=AstronomyMeta(
                source_label=self.config.source_label,
                catalog_version=self.config.catalog_version,
                engine_name=self.config.engine_name,
                candidate_count=candidate_count,
                calculated_at_utc=resolved.utc_dt.isoformat(),
            ),
        )

    @cached_property
    def _target_index(self) -> dict[int, int]:
        return {item.record.hip_id: index for index, item in enumerate(self._prepared_targets)}

    def sample_night(self, hip_id: int, latitude: float, longitude: float, timezone_name: str, local_date):
        """Altitude of one star and of the Sun every ten minutes from local noon to the next noon."""
        from zoneinfo import ZoneInfo, ZoneInfoNotFoundError
        from skyfield.api import Star, wgs84
        from skyfield.errors import EphemerisRangeError
        from app.astro.night import NightSample, night_times

        index = self._target_index.get(hip_id)
        if index is None:
            raise AstuneError(ErrorCode.STAR_NOT_FOUND, "star is not in the catalog")
        try:
            zone = ZoneInfo(timezone_name)
        except (ZoneInfoNotFoundError, ValueError) as exc:
            raise AstuneError(ErrorCode.TIMEZONE_NOT_FOUND, "unknown timezone") from exc
        record = self._prepared_targets[index].record
        star = Star(ra_hours=record.ra_hours, dec_degrees=record.dec_degrees, ra_mas_per_year=record.ra_mas_per_year,
                    dec_mas_per_year=record.dec_mas_per_year, parallax_mas=record.parallax_mas,
                    epoch=1721045.0 + record.epoch_year * 365.25)
        times = night_times(local_date, zone)
        try:
            t = self._timescale.from_datetimes(times)
            observer = (self._earth + wgs84.latlon(latitude, longitude)).at(t)
            star_alt, star_az, _ = observer.observe(star).apparent().altaz()
            sun_alt, _, _ = observer.observe(self._ephemeris["sun"]).apparent().altaz()
        except EphemerisRangeError as exc:
            raise AstuneError(ErrorCode.EPHEMERIS_OUT_OF_RANGE, "date is outside the ephemeris date range") from exc
        return record, NightSample(times=times, star_altitudes=np.asarray(star_alt.degrees),
                                   star_azimuths=np.asarray(star_az.degrees), sun_altitudes=np.asarray(sun_alt.degrees))
