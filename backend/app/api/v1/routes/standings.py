from fastapi import APIRouter

from app.api.v1.parameters import SeasonPath
from app.core.session import DatabaseSession
from app.schemas import ConstructorStandingRead, DriverStandingRead
from app.schemas.common.responses import APIResponse
from app.services import standing_service

router = APIRouter(prefix="/standings", tags=["Standings"])


@router.get(
    "/{season}/drivers",
    response_model=APIResponse[list[DriverStandingRead]],
)
def get_driver_standings(database_session: DatabaseSession, season: SeasonPath):
    """Return the official drivers' championship standings."""

    standings = standing_service.get_driver_standings(database_session, season)
    return APIResponse(message="Driver standings retrieved.", data=standings)


@router.get(
    "/{season}/constructors",
    response_model=APIResponse[list[ConstructorStandingRead]],
)
def get_constructor_standings(database_session: DatabaseSession, season: SeasonPath):
    """Return the official constructors' championship standings (from 1958)."""

    standings = standing_service.get_constructor_standings(database_session, season)
    return APIResponse(message="Constructor standings retrieved.", data=standings)
