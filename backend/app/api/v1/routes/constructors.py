from fastapi import APIRouter

from app.api.v1.parameters import PaginationParameters, ReferencePath, TextFilter
from app.core.session import DatabaseSession
from app.schemas import ConstructorRead
from app.schemas.common.responses import (
    APIResponse,
    PaginatedResponse,
    paginated_response,
)
from app.services import constructor_service

router = APIRouter(prefix="/constructors", tags=["Constructors"])


@router.get("", response_model=PaginatedResponse[ConstructorRead])
def list_constructors(
    database_session: DatabaseSession,
    pagination: PaginationParameters,
    search: TextFilter = None,
    nationality: TextFilter = None,
):
    """Return constructors in alphabetical order."""

    page = constructor_service.list_constructors(
        database_session, pagination, search, nationality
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
