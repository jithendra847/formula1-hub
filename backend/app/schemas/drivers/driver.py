from datetime import date

from app.schemas.common.base import SchemaBase


class DriverBase(SchemaBase):
    driver_ref: str
    permanent_number: int | None = None
    code: str | None = None
    forename: str
    surname: str
    date_of_birth: str | None = None
    nationality: str | None = None
    profile_url: str | None = None


class DriverCreate(DriverBase):
    pass


class DriverRead(DriverBase):
    id: int
