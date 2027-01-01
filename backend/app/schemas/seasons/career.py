from app.schemas.common.base import SchemaBase
from app.schemas.seasons.standing import StandingBase
from app.schemas.teams.team import ConstructorSummary


class CareerSeasonRead(StandingBase):
    """The place of a driver or constructor in one season."""

    year: int
    points: float
    constructor: ConstructorSummary | None = None


class CareerRead(SchemaBase):
    """The totals and seasons of one driver or constructor."""

    races: int
    wins: int
    podiums: int
    poles: int  # started from the first place on the grid
    fastest_laps: int  # the source has them since 2004
    points: float  # the sum of the official standings
    championship_years: list[int]
    seasons: list[CareerSeasonRead]
