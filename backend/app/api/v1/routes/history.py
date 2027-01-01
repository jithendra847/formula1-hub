from fastapi import APIRouter

from app.core.session import DatabaseSession
from app.schemas import ChampionsRead, RecordsRead, SeasonTrendRead
from app.schemas.common.responses import APIResponse
from app.services import history_service

router = APIRouter(prefix="/history", tags=["History"])


@router.get("/champions", response_model=APIResponse[list[ChampionsRead]])
def get_champions(database_session: DatabaseSession):
    """Return the champions of every finished season, newest first."""

    champions = history_service.get_champions(database_session)
    return APIResponse(message="Champions retrieved.", data=champions)


@router.get("/records/drivers", response_model=APIResponse[RecordsRead])
def get_driver_records(database_session: DatabaseSession):
    """Return the drivers with the most titles, wins, podiums and races."""

    records = history_service.get_records(database_session, "drivers")
    return APIResponse(message="Driver records retrieved.", data=records)


@router.get("/records/constructors", response_model=APIResponse[RecordsRead])
def get_constructor_records(database_session: DatabaseSession):
    """Return the constructors with the most titles, wins, podiums and races."""

    records = history_service.get_records(database_session, "constructors")
    return APIResponse(message="Constructor records retrieved.", data=records)


@router.get("/trends", response_model=APIResponse[list[SeasonTrendRead]])
def get_season_trends(database_session: DatabaseSession):
    """Return races, different winners, starts and finishes per season."""

    trends = history_service.get_season_trends(database_session)
    return APIResponse(message="Season trends retrieved.", data=trends)
