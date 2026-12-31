from fastapi import APIRouter

from app.api.v1.parameters import (
    PaginationParameters,
    PositionFilter,
    RecordId,
    ReferenceFilter,
    SortOrder,
    YearFilter,
)
from app.core.session import DatabaseSession
from app.schemas import (
    PitStopRead,
    QualifyingResultRead,
    RaceRead,
    RaceResultRead,
)
from app.schemas.common.responses import (
    APIResponse,
    PaginatedResponse,
    paginated_response,
)
from app.services import race_service

router = APIRouter()


@router.get("/races", response_model=PaginatedResponse[RaceRead], tags=["Races"])
def list_races(
    database_session: DatabaseSession,
    pagination: PaginationParameters,
    year: YearFilter = None,
    circuit: ReferenceFilter = None,
    order: SortOrder = "desc",
):
    """Return races by date, newest first."""

    page = race_service.list_races(
        database_session, pagination, year, circuit, order
    )
    return paginated_response("Races retrieved.", page, pagination)


@router.get("/races/{race_id}", response_model=APIResponse[RaceRead], tags=["Races"])
def get_race(database_session: DatabaseSession, race_id: RecordId):
    race = race_service.get_race(database_session, race_id)
    return APIResponse(message="Race retrieved.", data=race)


@router.get(
    "/races/{race_id}/results",
    response_model=APIResponse[list[RaceResultRead]],
    tags=["Results"],
)
def get_race_results(database_session: DatabaseSession, race_id: RecordId):
    """Return the full classification of one race, winner first."""

    results = race_service.get_race_results(database_session, race_id)
    return APIResponse(message="Race results retrieved.", data=results)


@router.get(
    "/races/{race_id}/sprint",
    response_model=APIResponse[list[RaceResultRead]],
    tags=["Results"],
)
def get_sprint_results(database_session: DatabaseSession, race_id: RecordId):
    """Return the sprint results (from 2021). Empty when there was no sprint."""

    results = race_service.get_sprint_results(database_session, race_id)
    return APIResponse(message="Sprint results retrieved.", data=results)


@router.get(
    "/races/{race_id}/qualifying",
    response_model=APIResponse[list[QualifyingResultRead]],
    tags=["Results"],
)
def get_qualifying_results(database_session: DatabaseSession, race_id: RecordId):
    """Return the qualifying results (from 1994), pole position first."""

    results = race_service.get_qualifying_results(database_session, race_id)
    return APIResponse(message="Qualifying results retrieved.", data=results)


@router.get(
    "/races/{race_id}/pit-stops",
    response_model=APIResponse[list[PitStopRead]],
    tags=["Results"],
)
def get_pit_stops(database_session: DatabaseSession, race_id: RecordId):
    """Return the pit stops (from 2011) in the order they happened."""

    stops = race_service.get_pit_stops(database_session, race_id)
    return APIResponse(message="Pit stops retrieved.", data=stops)


@router.get(
    "/results",
    response_model=PaginatedResponse[RaceResultRead],
    tags=["Results"],
)
def list_results(
    database_session: DatabaseSession,
    pagination: PaginationParameters,
    year: YearFilter = None,
    driver: ReferenceFilter = None,
    constructor: ReferenceFilter = None,
    circuit: ReferenceFilter = None,
    position: PositionFilter = None,
):
    """Return results from many races, for example all winners of 2021."""

    page = race_service.list_results(
        database_session, pagination, year, driver, constructor, circuit, position
    )
    return paginated_response("Results retrieved.", page, pagination)
