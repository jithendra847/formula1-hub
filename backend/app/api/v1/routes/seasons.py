from fastapi import APIRouter

from app.api.v1.parameters import PaginationParameters, SortOrder, YearPath
from app.core.session import DatabaseSession
from app.schemas import RaceRead, SeasonRead
from app.schemas.common.responses import (
    APIResponse,
    PaginatedResponse,
    paginated_response,
)
from app.services import race_service, season_service

router = APIRouter(prefix="/seasons", tags=["Seasons"])


@router.get("", response_model=PaginatedResponse[SeasonRead])
def list_seasons(
    database_session: DatabaseSession,
    pagination: PaginationParameters,
    order: SortOrder = "desc",
):
    """Return seasons, newest first."""

    page = season_service.list_seasons(database_session, pagination, order)
    return paginated_response("Seasons retrieved.", page, pagination)


@router.get("/{year}", response_model=APIResponse[SeasonRead])
def get_season(database_session: DatabaseSession, year: YearPath):
    season = season_service.get_season(database_session, year)
    return APIResponse(message="Season retrieved.", data=season)


@router.get("/{year}/races", response_model=PaginatedResponse[RaceRead])
def list_season_races(
    database_session: DatabaseSession,
    pagination: PaginationParameters,
    year: YearPath,
):
    """Return the races of one season in calendar order."""

    season_service.get_season(database_session, year)
    page = race_service.list_races(database_session, pagination, year=year)
    return paginated_response("Season races retrieved.", page, pagination)
