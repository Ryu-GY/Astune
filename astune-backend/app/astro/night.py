"""When a given star is up, and when the sky is dark enough to see it, through one local night."""
from __future__ import annotations

from dataclasses import dataclass
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

import numpy as np

STEP_MINUTES = 10
# The sky counts as dark once the Sun is 12 degrees below the horizon (nautical twilight): bright stars are
# plainly visible by then. Near the horizon stars are dimmed and hidden, so "good" viewing starts at 15 degrees.
DARK_SUN_ALTITUDE = -12.0
GOOD_STAR_ALTITUDE = 15.0


@dataclass(frozen=True, slots=True)
class NightSample:
    times: list[datetime]
    star_altitudes: np.ndarray
    star_azimuths: np.ndarray
    sun_altitudes: np.ndarray


def night_times(local_date: date, zone: ZoneInfo) -> list[datetime]:
    """Local noon to the next local noon, every ten minutes, as aware datetimes (DST-safe via UTC steps)."""
    start = datetime.combine(local_date, time(12), tzinfo=zone)
    end = datetime.combine(local_date + timedelta(days=1), time(12), tzinfo=zone)
    start_utc, end_utc = start.astimezone(ZoneInfo("UTC")), end.astimezone(ZoneInfo("UTC"))
    # Subtract in UTC: aware datetimes sharing one zone subtract as wall clocks, which hides a DST hour.
    count = int((end_utc - start_utc).total_seconds() // (STEP_MINUTES * 60)) + 1
    return [(start_utc + timedelta(minutes=STEP_MINUTES * i)).astimezone(zone) for i in range(count)]


def _crossings(times: list[datetime], values: np.ndarray, level: float):
    """Times where values cross level, linearly interpolated, as (datetime, rising)."""
    out = []
    above = values > level
    for i in np.flatnonzero(above[1:] != above[:-1]):
        a, b = values[i], values[i + 1]
        fraction = (level - a) / (b - a) if b != a else 0.0
        out.append((times[i] + (times[i + 1] - times[i]) * float(fraction), bool(b > a)))
    return out


def summarize(sample: NightSample) -> dict:
    times, alt, az, sun = sample.times, sample.star_altitudes, sample.star_azimuths, sample.sun_altitudes
    dark = sun < DARK_SUN_ALTITUDE
    star_events = _crossings(times, alt, 0.0)
    sun_events = _crossings(times, sun, DARK_SUN_ALTITUDE)
    rise = next((t for t, up in star_events if up), None)
    set_ = next((t for t, up in star_events if not up), None)
    dark_start = next((t for t, up in sun_events if not up), None)
    dark_end = next((t for t, up in sun_events if up), None)
    peak = int(np.argmax(alt))
    viewable = dark & (alt > 0)
    best = None
    if viewable.any():
        index = int(np.flatnonzero(viewable)[np.argmax(alt[viewable])])
        best = {"time": times[index], "altitude_deg": round(float(alt[index]), 1), "azimuth_deg": round(float(az[index]), 1)}
    good = dark & (alt >= GOOD_STAR_ALTITUDE)
    good_window = None
    if good.any():
        indices = np.flatnonzero(good)
        good_window = {"start": times[int(indices[0])], "end": times[int(indices[-1])]}
    if alt.max() <= 0:
        status = "never_up"
    elif not dark.any():
        status = "no_darkness"
    elif alt.min() > 0:
        status = "always_up"
    elif best is None:
        status = "daytime_only"
    else:
        status = "visible"
    return {
        "status": status,
        "rise": rise, "set": set_,
        "highest": {"time": times[peak], "altitude_deg": round(float(alt[peak]), 1), "azimuth_deg": round(float(az[peak]), 1)},
        "dark_start": dark_start, "dark_end": dark_end,
        "best": best, "good_window": good_window,
        "series": {
            "start": times[0], "step_minutes": STEP_MINUTES,
            "star_altitudes": [round(float(v), 1) for v in alt],
            "sun_altitudes": [round(float(v), 1) for v in sun],
        },
    }
