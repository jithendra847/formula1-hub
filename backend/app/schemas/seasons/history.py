from app.schemas.common.base import SchemaBase
from app.schemas.drivers.driver import DriverSummary
from app.schemas.teams.team import ConstructorSummary


class ChampionsRead(SchemaBase):
    """The champions of one season."""

    year: int
    driver: DriverSummary
    driver_team: ConstructorSummary | None
    constructor: ConstructorSummary | None  # the title began in 1958


class RecordRead(SchemaBase):
    """How often one driver or constructor did something, such as winning."""

    driver: DriverSummary | None = None
    constructor: ConstructorSummary | None = None
    count: int


class RecordsRead(SchemaBase):
    titles: list[RecordRead]
    wins: list[RecordRead]
    podiums: list[RecordRead]
    races: list[RecordRead]


class SeasonTrendRead(SchemaBase):
    """One season in numbers."""

    year: int
    races: int
    winners: int  # different drivers who won a race
    starts: int  # of all cars in all races
    finishes: int
