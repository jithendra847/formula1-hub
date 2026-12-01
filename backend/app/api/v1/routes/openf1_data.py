import httpx
from fastapi import APIRouter, Depends, HTTPException

from app.providers.openf1 import OpenF1Client
from app.providers.openf1_dependencies import get_openf1_client
from app.schemas.common.responses import APIResponse


router = APIRouter()


def provider_error(error: httpx.HTTPError) -> HTTPException:
    return HTTPException(
        status_code=502,
        detail="OpenF1 data provider is temporarily unavailable.",
    )


@router.get(
    "/openf1/years/{year}/meetings",
    response_model=APIResponse[list[dict]],
    tags=["OpenF1"],
)
async def get_meetings(
    year: int,
    client: OpenF1Client = Depends(get_openf1_client),
):
    """Return Grand Prix weekends for a year."""

    try:
        meetings = await client.get_meetings(year)
        return APIResponse(
            message="Grand Prix weekends retrieved successfully.",
            data=meetings,
        )
    except httpx.HTTPError as error:
        raise provider_error(error) from error


@router.get(
    "/openf1/years/{year}/sessions",
    response_model=APIResponse[list[dict]],
    tags=["OpenF1"],
)
async def get_sessions(
    year: int,
    client: OpenF1Client = Depends(get_openf1_client),
):
    """Return all sessions for a year."""

    try:
        sessions = await client.get_sessions(year)
        return APIResponse(
            message="Sessions retrieved successfully.",
            data=sessions,
        )
    except httpx.HTTPError as error:
        raise provider_error(error) from error


@router.get(
    "/openf1/sessions/latest",
    response_model=APIResponse[list[dict]],
    tags=["OpenF1"],
)
async def get_latest_session(
    client: OpenF1Client = Depends(get_openf1_client),
):
    """Return the latest session available from OpenF1."""

    try:
        sessions = await client.get_latest_session()
        return APIResponse(
            message="Latest session retrieved successfully.",
            data=sessions,
        )
    except httpx.HTTPError as error:
        raise provider_error(error) from error


@router.get(
    "/openf1/sessions/{session_key}/drivers",
    response_model=APIResponse[list[dict]],
    tags=["OpenF1"],
)
async def get_session_drivers(
    session_key: str,
    client: OpenF1Client = Depends(get_openf1_client),
):
    """Return drivers participating in a session."""

    try:
        drivers = await client.get_drivers(session_key)
        return APIResponse(
            message="Session drivers retrieved successfully.",
            data=drivers,
        )
    except httpx.HTTPError as error:
        raise provider_error(error) from error


@router.get(
    "/openf1/sessions/{session_key}/race-control",
    response_model=APIResponse[list[dict]],
    tags=["OpenF1"],
)
async def get_session_race_control(
    session_key: str,
    client: OpenF1Client = Depends(get_openf1_client),
):
    """Return race-control messages for a session."""

    try:
        messages = await client.get_race_control(session_key)
        return APIResponse(
            message="Race-control messages retrieved successfully.",
            data=messages,
        )
    except httpx.HTTPError as error:
        raise provider_error(error) from error
