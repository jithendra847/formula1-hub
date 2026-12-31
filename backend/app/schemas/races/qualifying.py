from app.schemas.common.base import SchemaBase
from app.schemas.drivers.driver import DriverSummary
from app.schemas.teams.team import ConstructorSummary


class QualifyingResultBase(SchemaBase):
    race_id: int
    driver_id: int
    constructor_id: int
    car_number: int | None = None
    position: int | None = None
    q1_time: str | None = None
    q2_time: str | None = None
    q3_time: str | None = None


class QualifyingResultCreate(QualifyingResultBase):
    pass


class QualifyingResultRead(QualifyingResultBase):
    id: int
    driver: DriverSummary
    constructor: ConstructorSummary
