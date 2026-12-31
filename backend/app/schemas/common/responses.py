from math import ceil
from typing import Generic, TypeVar

from pydantic import BaseModel, ConfigDict

from app.services.pagination import Page, Pagination


ResponseData = TypeVar("ResponseData")


class APIResponse(BaseModel, Generic[ResponseData]):
    """Standard structure for API responses."""

    success: bool = True
    message: str
    data: ResponseData | None = None


class PaginationInfo(BaseModel):
    """Tells the client where it is in a long list."""

    page: int
    page_size: int
    total_items: int
    total_pages: int


class PaginatedResponse(BaseModel, Generic[ResponseData]):
    """Standard structure for responses that contain one page of a list."""

    success: bool = True
    message: str
    data: list[ResponseData]
    pagination: PaginationInfo


def paginated_response(
    message: str,
    page: Page,
    pagination: Pagination,
) -> PaginatedResponse:
    return PaginatedResponse(
        message=message,
        data=page.items,
        pagination=PaginationInfo(
            page=pagination.page,
            page_size=pagination.page_size,
            total_items=page.total_items,
            total_pages=ceil(page.total_items / pagination.page_size),
        ),
    )


class HealthResponse(BaseModel):
    """Response returned by the API health endpoint."""

    model_config = ConfigDict(from_attributes=True)

    status: str
    service: str
    version: str


class DatabaseHealthResponse(BaseModel):
    """Response returned by the database health endpoint."""

    status: str
    database: str
