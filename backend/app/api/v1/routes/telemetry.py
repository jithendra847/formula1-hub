from fastapi import APIRouter, Depends

from app.api.v1.parameters import SessionKeyPath
from app.providers.openf1 import OpenF1Client
from app.providers.openf1_dependencies import get_openf1_client
from app.schemas.common.responses import APIResponse


router = APIRouter()


@router.get("/{session_key}/positions", response_model=APIResponse[list[dict]])
async def get_positions(
    session_key: SessionKeyPath,
    client: OpenF1Client = Depends(get_openf1_client),
):
    data = await client.get_positions(session_key)
    return APIResponse(message="Driver positions retrieved.", data=data)


@router.get("/{session_key}/intervals", response_model=APIResponse[list[dict]])
async def get_intervals(
    session_key: SessionKeyPath,
    client: OpenF1Client = Depends(get_openf1_client),
):
    data = await client.get_intervals(session_key)
    return APIResponse(message="Driver intervals retrieved.", data=data)


@router.get("/{session_key}/laps", response_model=APIResponse[list[dict]])
async def get_laps(
    session_key: SessionKeyPath,
    driver_number: int | None = None,
    client: OpenF1Client = Depends(get_openf1_client),
):
    data = await client.get_laps(session_key, driver_number)
    return APIResponse(message="Lap data retrieved.", data=data)


@router.get("/{session_key}/car-data", response_model=APIResponse[list[dict]])
async def get_car_data(
    session_key: SessionKeyPath,
    driver_number: int | None = None,
    client: OpenF1Client = Depends(get_openf1_client),
):
    data = await client.get_car_data(session_key, driver_number)
    return APIResponse(message="Car telemetry retrieved.", data=data)


@router.get("/{session_key}/pit-stops", response_model=APIResponse[list[dict]])
async def get_pit_stops(
    session_key: SessionKeyPath,
    client: OpenF1Client = Depends(get_openf1_client),
):
    data = await client.get_pit_stops(session_key)
    return APIResponse(message="Pit-stop data retrieved.", data=data)


@router.get("/{session_key}/stints", response_model=APIResponse[list[dict]])
async def get_stints(
    session_key: SessionKeyPath,
    client: OpenF1Client = Depends(get_openf1_client),
):
    data = await client.get_stints(session_key)
    return APIResponse(message="Tyre stint data retrieved.", data=data)
