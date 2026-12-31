from decimal import Decimal

from app.schemas.common.base import SchemaBase
from app.schemas.drivers.driver import DriverSummary
from app.schemas.teams.team import ConstructorSummary


class StandingBase(SchemaBase):
    round: int
    position: int | None = None
    position_text: str
    points: Decimal
    wins: int


class DriverStandingCreate(StandingBase):
    season_id: int
    driver_id: int
    constructor_id: int | None = None


class ConstructorStandingCreate(StandingBase):
    season_id: int
    constructor_id: int


class DriverStandingRead(StandingBase):
    points: float
    driver: DriverSummary
    # The team of the driver's last race in that season.
    constructor: ConstructorSummary | None = None


class ConstructorStandingRead(StandingBase):
    points: float
    constructor: ConstructorSummary
