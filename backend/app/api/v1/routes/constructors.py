from typing import Literal

from fastapi import APIRouter

from app.api.v1.parameters import (
    PaginationParameters,
    ReferencePath,
    SortOrder,
    TextFilter,
)
from app.core.session import DatabaseSession
from app.schemas import CareerRead, ConstructorRead
from app.schemas.common.responses import (
    APIResponse,
    PaginatedResponse,
    paginated_response,
)
from app.services import career_service, constructor_service

router = APIRouter(prefix="/constructors", tags=["Constructors"])


@router.get("", response_model=PaginatedResponse[ConstructorRead])
def list_constructors(
    database_session: DatabaseSession,
    pagination: PaginationParameters,
    search: TextFilter = None,
    nationality: TextFilter = None,
    sort_by: Literal["name", "nationality"] = "name",
    order: SortOrder = "asc",
):
    """Return constructors. `search` looks for text in the name."""

    page = constructor_service.list_constructors(
        database_session, pagination, search, nationality, sort_by, order
    )
    return paginated_response("Constructors retrieved.", page, pagination)


@router.get("/{constructor_ref}", response_model=APIResponse[ConstructorRead])
def get_constructor(
    database_session: DatabaseSession,
    constructor_ref: ReferencePath,
):
    """Return one constructor, for example `mercedes`."""

    constructor = constructor_service.get_constructor(
        database_session, constructor_ref
    )
    return APIResponse(message="Constructor retrieved.", data=constructor)


@router.get("/{constructor_ref}/career", response_model=APIResponse[CareerRead])
def get_constructor_career(
    database_session: DatabaseSession,
    constructor_ref: ReferencePath,
):
    """Return a constructor's totals and championship result per season."""

    career = career_service.get_constructor_career(database_session, constructor_ref)
    return APIResponse(message="Constructor career retrieved.", data=career)
