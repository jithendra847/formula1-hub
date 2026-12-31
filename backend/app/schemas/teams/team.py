from app.schemas.common.base import SchemaBase


class ConstructorCreate(SchemaBase):
    constructor_ref: str
    name: str
    nationality: str | None = None
    profile_url: str | None = None


class ConstructorRead(ConstructorCreate):
    id: int


class ConstructorSummary(SchemaBase):
    """The constructor details shown inside a race result."""

    constructor_ref: str
    name: str
