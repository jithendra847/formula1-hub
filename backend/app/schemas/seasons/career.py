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
    championship_years: list[int]
    seasons: list[CareerSeasonRead]
