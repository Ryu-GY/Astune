import datetime as dt
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class NightRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True, extra="forbid")
    hip_id: int = Field(gt=0, strict=True)
    latitude: float = Field(ge=-90, le=90, allow_inf_nan=False, strict=True)
    longitude: float = Field(ge=-180, le=180, allow_inf_nan=False, strict=True)
    timezone: str = Field(min_length=1, max_length=80)
    date: dt.date | None = Field(default=None, description="관측할 밤의 현지 날짜(그날 정오~다음 날 정오). 비우면 오늘.")


class SkyPoint(BaseModel):
    time: datetime
    altitude_deg: float
    azimuth_deg: float


class Window(BaseModel):
    start: datetime
    end: datetime


class Series(BaseModel):
    start: datetime
    step_minutes: int
    star_altitudes: list[float]
    sun_altitudes: list[float]


class NightData(BaseModel):
    hip_id: int
    display_name: str
    date: dt.date
    timezone: str
    status: str
    rise: datetime | None
    set: datetime | None
    highest: SkyPoint
    dark_start: datetime | None
    dark_end: datetime | None
    best: SkyPoint | None
    good_window: Window | None
    series: Series


class NightResponse(BaseModel):
    success: bool = True
    data: NightData
