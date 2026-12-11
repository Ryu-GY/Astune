from datetime import datetime
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

from fastapi import APIRouter

from app.astro.night import summarize
from app.core.error_codes import ErrorCode
from app.core.exceptions import AstuneError
from app.schemas.common import ErrorResponse
from app.schemas.night import NightData, NightRequest, NightResponse
from app.services.preview_service import get_astronomy_engine

router = APIRouter(prefix="/stars", tags=["stars"])


@router.post("/night", response_model=NightResponse, summary="한 별의 오늘 밤 관측 정보",
             description="관측지의 현지 정오부터 다음 날 정오까지 10분 간격으로 별과 태양의 고도를 계산해 뜨고 지는 시각, 가장 높은 시각, 어두운 시간대의 관측 적기를 돌려줍니다.",
             responses={400: {"model": ErrorResponse}, 404: {"model": ErrorResponse, "description": "STAR_NOT_FOUND"},
                        422: {"model": ErrorResponse, "description": "TIMEZONE_NOT_FOUND 또는 EPHEMERIS_OUT_OF_RANGE"}})
def star_night(payload: NightRequest) -> NightResponse:
    try:
        zone = ZoneInfo(payload.timezone)
    except (ZoneInfoNotFoundError, ValueError) as exc:
        raise AstuneError(ErrorCode.TIMEZONE_NOT_FOUND, "unknown timezone") from exc
    local_date = payload.date or datetime.now(zone).date()
    record, sample = get_astronomy_engine().sample_night(payload.hip_id, payload.latitude, payload.longitude, payload.timezone, local_date)
    return NightResponse(data=NightData(hip_id=record.hip_id, display_name=record.display_name, date=local_date,
                                        timezone=payload.timezone, **summarize(sample)))
