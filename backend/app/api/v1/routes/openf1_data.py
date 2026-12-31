from fastapi import APIRouter

from app.api.v1.parameters import OpenF1YearPath, SessionKeyPath
from app.providers.openf1_dependencies import OpenF1
from app.schemas.common.responses import APIResponse
from app.schemas.openf1 import (
    OpenF1Driver,
    OpenF1Meeting,
    OpenF1Message,
    OpenF1Result,
    OpenF1Session,
)

router = APIRouter(prefix="/openf1", tags=["OpenF1"])


@router.get("/years/{year}/meetings", response_model=APIResponse[list[OpenF1Meeting]])
async def get_meetings(client: OpenF1, year: OpenF1YearPath):
    """Return Grand Prix weekends for a year."""

    meetings = await client.get_meetings(year)
    return APIResponse(message="Grand Prix weekends retrieved successfully.", data=meetings)


@router.get("/years/{year}/sessions", response_model=APIResponse[list[OpenF1Session]])
async def get_sessions(client: OpenF1, year: OpenF1YearPath):
    """Return all sessions for a year."""

    sessions = await client.get_sessions(year)
    return APIResponse(message="Sessions retrieved successfully.", data=sessions)


@router.get("/sessions/latest", response_model=APIResponse[list[OpenF1Session]])
async def get_latest_session(client: OpenF1):
    """Return the latest session available from OpenF1."""

    sessions = await client.get_latest_session()
    return APIResponse(message="Latest session retrieved successfully.", data=sessions)


@router.get("/sessions/{session_key}/drivers", response_model=APIResponse[list[OpenF1Driver]])
async def get_session_drivers(client: OpenF1, session_key: SessionKeyPath):
    """Return drivers participating in a session."""

    drivers = await client.get_drivers(session_key)
    return APIResponse(message="Session drivers retrieved successfully.", data=drivers)


@router.get("/sessions/{session_key}/results", response_model=APIResponse[list[OpenF1Result]])
async def get_session_results(client: OpenF1, session_key: SessionKeyPath):
    """Return the final order of a finished session."""

    results = await client.get_results(session_key)
    return APIResponse(message="Session results retrieved successfully.", data=results)


@router.get(
    "/sessions/{session_key}/race-control",
    response_model=APIResponse[list[OpenF1Message]],
)
async def get_session_race_control(client: OpenF1, session_key: SessionKeyPath):
    """Return race-control messages for a session."""

    messages = await client.get_race_control(session_key)
    return APIResponse(message="Race-control messages retrieved successfully.", data=messages)
