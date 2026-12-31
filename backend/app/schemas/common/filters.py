from app.schemas.common.base import SchemaBase


class FiltersRead(SchemaBase):
    """The choices for the filters above each list."""

    driver_nationalities: list[str]
    constructor_nationalities: list[str]
    circuit_countries: list[str]
