from app.schemas.common.base import SchemaBase
from app.schemas.drivers.driver import DriverSummary
from app.schemas.teams.team import ConstructorSummary


class SeasonEntryRead(SchemaBase):
    """The season of one driver or constructor in numbers."""

    # From the official standings.
    position: int | None
    official_points: float
    wins: int
    driver: DriverSummary | None
    constructor: ConstructorSummary | None

    # Calculated from the results.
    points_by_round: list[float]  # the total after each race
    podiums: int
    average_start: float | None
    average_finish: float | None


class SeasonAnalyticsRead(SchemaBase):
    races: list[str]  # the names, in calendar order
    entries: list[SeasonEntryRead]  # in championship order
