from app.schemas.common.base import SchemaBase


class ConstructorBase(SchemaBase):
    constructor_ref: str
    name: str
    nationality: str | None = None
    profile_url: str | None = None


class ConstructorCreate(ConstructorBase):
    pass


class ConstructorRead(ConstructorBase):
    id: int


class ConstructorSummary(SchemaBase):
    """The constructor details shown inside a race result."""

    constructor_ref: str
    name: str
