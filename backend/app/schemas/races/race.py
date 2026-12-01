from datetime import date, time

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
