"""The OpenF1 data that our API passes on. The field names are OpenF1's own."""

from datetime import datetime

from app.schemas.common.base import SchemaBase

# Seconds, a text such as "+1 LAP", or in qualifying a list with Q1, Q2 and Q3.
Gap = float | str | list[float | None] | None


class OpenF1Meeting(SchemaBase):
    """A race weekend, or testing before the season."""

    meeting_key: int
    meeting_name: str
    location: str
    country_name: str
    circuit_short_name: str
    date_start: datetime
    date_end: datetime
    year: int
    is_cancelled: bool


class OpenF1Session(SchemaBase):
    session_key: int
    session_name: str
    session_type: str
    meeting_key: int
    location: str
    country_name: str
    circuit_short_name: str
    date_start: datetime
    date_end: datetime
    year: int
    is_cancelled: bool


class OpenF1Driver(SchemaBase):
    driver_number: int
    first_name: str
    last_name: str
    name_acronym: str
    team_name: str
    team_colour: str | None = None


class OpenF1Result(SchemaBase):
    driver_number: int
    position: int | None = None
    number_of_laps: int | None = None
    duration: float | list[float | None] | None = None
    gap_to_leader: Gap = None
    dnf: bool = False
    dns: bool = False
    dsq: bool = False


class OpenF1Message(SchemaBase):
    """A message from race control, such as a yellow flag."""

    date: datetime
    lap_number: int | None = None
    driver_number: int | None = None
    category: str
    flag: str | None = None
    scope: str | None = None
    message: str


class OpenF1Position(SchemaBase):
    date: datetime
    driver_number: int
    position: int


class OpenF1Interval(SchemaBase):
    date: datetime
    driver_number: int
    gap_to_leader: Gap = None
    interval: Gap = None


class OpenF1Lap(SchemaBase):
    driver_number: int
    lap_number: int
    date_start: datetime | None = None
    lap_duration: float | None = None
    duration_sector_1: float | None = None
    duration_sector_2: float | None = None
    duration_sector_3: float | None = None
    i1_speed: int | None = None
    i2_speed: int | None = None
    st_speed: int | None = None
    is_pit_out_lap: bool = False


class OpenF1CarData(SchemaBase):
    date: datetime
    driver_number: int
    speed: int | None = None
    throttle: int | None = None
    brake: int | None = None
    rpm: int | None = None
    n_gear: int | None = None


class OpenF1PitStop(SchemaBase):
    date: datetime
    driver_number: int
    lap_number: int
    # Time in the pit lane, and the time the car stood still.
    lane_duration: float | None = None
    stop_duration: float | None = None


class OpenF1Stint(SchemaBase):
    driver_number: int
    stint_number: int
    lap_start: int | None = None
    lap_end: int | None = None
    compound: str | None = None
    tyre_age_at_start: int | None = None
