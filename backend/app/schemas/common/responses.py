from typing import Generic, TypeVar

from pydantic import BaseModel, ConfigDict


ResponseData = TypeVar("ResponseData")


class APIResponse(BaseModel, Generic[ResponseData]):
    """Standard structure for API responses."""

    success: bool = True
    message: str
    data: ResponseData | None = None


class HealthResponse(BaseModel):
    """Response returned by the API health endpoint."""

    model_config = ConfigDict(from_attributes=True)

    status: str
    service: str
    version: str
