from fastapi import APIRouter, Depends

from app.api.v1.parameters import OpenF1YearPath, SessionKeyPath
from app.providers.openf1 import OpenF1Client
from app.providers.openf1_dependencies import get_openf1_client
from app.schemas.common.responses import APIResponse


router = APIRouter()


@router.get(
    "/openf1/years/{year}/meetings",
    response_model=APIResponse[list[dict]],
    tags=["OpenF1"],
)
async def get_meetings(
    year: OpenF1YearPath,
    client: OpenF1Client = Depends(get_openf1_client),
):
    """Return Grand Prix weekends for a year."""

    meetings = await client.get_meetings(year)
    return APIResponse(
        message="Grand Prix weekends retrieved successfully.",
        data=meetings,
    )


@router.get(
    "/openf1/years/{year}/sessions",
    response_model=APIResponse[list[dict]],
    tags=["OpenF1"],
)
async def get_sessions(
    year: OpenF1YearPath,
    client: OpenF1Client = Depends(get_openf1_client),
):
    """Return all sessions for a year."""

    sessions = await client.get_sessions(year)
    return APIResponse(
        message="Sessions retrieved successfully.",
        data=sessions,
    )


@router.get(
    "/openf1/sessions/latest",
    response_model=APIResponse[list[dict]],
    tags=["OpenF1"],
)
async def get_latest_session(
    client: OpenF1Client = Depends(get_openf1_client),
):
    """Return the latest session available from OpenF1."""

    sessions = await client.get_latest_session()
    return APIResponse(
        message="Latest session retrieved successfully.",
        data=sessions,
    )


@router.get(
    "/openf1/sessions/{session_key}/drivers",
    response_model=APIResponse[list[dict]],
    tags=["OpenF1"],
)
async def get_session_drivers(
    session_key: SessionKeyPath,
    client: OpenF1Client = Depends(get_openf1_client),
):
    """Return drivers participating in a session."""

    drivers = await client.get_drivers(session_key)
    return APIResponse(
        message="Session drivers retrieved successfully.",
        data=drivers,
    )


@router.get(
    "/openf1/sessions/{session_key}/race-control",
    response_model=APIResponse[list[dict]],
    tags=["OpenF1"],
)
async def get_session_race_control(
    session_key: SessionKeyPath,
    client: OpenF1Client = Depends(get_openf1_client),
):
    """Return race-control messages for a session."""

    messages = await client.get_race_control(session_key)
    return APIResponse(
        message="Race-control messages retrieved successfully.",
        data=messages,
    )
