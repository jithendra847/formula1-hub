from decimal import Decimal

from app.schemas.common.base import SchemaBase
from app.schemas.drivers.driver import DriverSummary
from app.schemas.races.race import RaceSummary
from app.schemas.teams.team import ConstructorSummary


class RaceResultBase(SchemaBase):
    race_id: int
    driver_id: int
    constructor_id: int
    car_number: int | None = None
    grid_position: int | None = None
    finishing_position: int | None = None
    position_text: str | None = None
    points: Decimal = Decimal("0")
    laps_completed: int = 0
    status: str | None = None
    race_time: str | None = None
    fastest_lap_rank: int | None = None
    fastest_lap_time: str | None = None
    fastest_lap_speed: Decimal | None = None


class RaceResultCreate(RaceResultBase):
    pass


class RaceResultRead(RaceResultBase):
    id: int
    race: RaceSummary
    driver: DriverSummary
    constructor: ConstructorSummary

    # Decimals would be sent as text ("25.00"); charts need numbers.
    points: float
    fastest_lap_speed: float | None = None
