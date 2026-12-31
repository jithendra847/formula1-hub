from app.schemas.common.base import SchemaBase


class CircuitCreate(SchemaBase):
    circuit_ref: str
    name: str
    location: str | None = None
    country: str | None = None
    latitude: float | None = None
    longitude: float | None = None
    altitude: int | None = None
    circuit_url: str | None = None


class CircuitRead(CircuitCreate):
    id: int


class CircuitSummary(SchemaBase):
    """The circuit details shown inside a race."""

    circuit_ref: str
    name: str
    location: str | None = None
    country: str | None = None
