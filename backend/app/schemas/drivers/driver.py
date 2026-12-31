from datetime import date

from app.schemas.common.base import SchemaBase


class DriverCreate(SchemaBase):
    driver_ref: str
    permanent_number: int | None = None
    code: str | None = None
    forename: str
    surname: str
    date_of_birth: date | None = None
    nationality: str | None = None
    profile_url: str | None = None


class DriverRead(DriverCreate):
    id: int


class DriverSummary(SchemaBase):
    """The driver details shown inside a race result."""

    driver_ref: str
    code: str | None = None
    forename: str
    surname: str
