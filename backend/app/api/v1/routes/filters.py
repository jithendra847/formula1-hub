from fastapi import APIRouter

from app.core.session import DatabaseSession
from app.schemas import FiltersRead
from app.schemas.common.responses import APIResponse
from app.services import filter_service

router = APIRouter(tags=["Filters"])


@router.get("/filters", response_model=APIResponse[FiltersRead])
def get_filters(database_session: DatabaseSession):
    """Return the nationalities and countries that the lists can be filtered by."""

    filters = filter_service.get_filters(database_session)
    return APIResponse(message="Filters retrieved.", data=filters)
