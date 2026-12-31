from typing import Literal

from fastapi import APIRouter

from app.api.v1.parameters import (
    PaginationParameters,
    ReferencePath,
    SortOrder,
    TextFilter,
)
from app.core.session import DatabaseSession
from app.schemas import CareerRead, DriverRead
from app.schemas.common.responses import (
    APIResponse,
    PaginatedResponse,
    paginated_response,
)
from app.services import career_service, driver_service

router = APIRouter(prefix="/drivers", tags=["Drivers"])


@router.get("", response_model=PaginatedResponse[DriverRead])
def list_drivers(
    database_session: DatabaseSession,
    pagination: PaginationParameters,
    search: TextFilter = None,
    nationality: TextFilter = None,
    sort_by: Literal["surname", "nationality", "date_of_birth"] = "surname",
    order: SortOrder = "asc",
):
    """Return drivers. `search` looks for text in the full name."""

    page = driver_service.list_drivers(
        database_session, pagination, search, nationality, sort_by, order
    )
    return paginated_response("Drivers retrieved.", page, pagination)


@router.get("/{driver_ref}", response_model=APIResponse[DriverRead])
def get_driver(database_session: DatabaseSession, driver_ref: ReferencePath):
    """Return one driver, for example `max_verstappen`."""

    driver = driver_service.get_driver(database_session, driver_ref)
    return APIResponse(message="Driver retrieved.", data=driver)


@router.get("/{driver_ref}/career", response_model=APIResponse[CareerRead])
def get_driver_career(database_session: DatabaseSession, driver_ref: ReferencePath):
    """Return a driver's career totals and championship result per season."""

    career = career_service.get_driver_career(database_session, driver_ref)
    return APIResponse(message="Driver career retrieved.", data=career)
