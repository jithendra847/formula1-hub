from datetime import time
from decimal import Decimal

from app.schemas.common.base import SchemaBase
from app.schemas.drivers.driver import DriverSummary


class PitStopBase(SchemaBase):
    race_id: int
    driver_id: int
    stop_number: int
    lap: int
    local_time: time | None = None
    duration_seconds: Decimal | None = None


class PitStopCreate(PitStopBase):
    pass


class PitStopRead(PitStopBase):
    id: int
    driver: DriverSummary
    duration_seconds: float | None = None
