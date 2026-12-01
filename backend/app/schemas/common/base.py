from pydantic import BaseModel, ConfigDict


class SchemaBase(BaseModel):
    """Shared configuration for API data schemas."""

    model_config = ConfigDict(from_attributes=True)
