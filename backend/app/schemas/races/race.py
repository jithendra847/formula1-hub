from datetime import date, time

from app.schemas.circuits.circuit import CircuitSummary
from app.schemas.common.base import SchemaBase


class RaceBase(SchemaBase):
    season_id: int
    circuit_id: int
    round: int
    name: str
    race_date: date
    race_time: time | None = None
    race_url: str | None = None


class RaceCreate(RaceBase):
    pass


class RaceRead(RaceBase):
    id: int
    year: int
    circuit: CircuitSummary


class RaceSummary(SchemaBase):
    """The race details shown inside a race result."""

    id: int
    year: int
    round: int
    name: str
    race_date: date
