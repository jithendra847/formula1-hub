from fastapi import APIRouter

from app.api.v1.parameters import CarNumberFilter, SessionKeyPath
from app.providers.openf1_dependencies import OpenF1
from app.schemas.common.responses import APIResponse
from app.schemas.openf1 import (
    OpenF1CarData,
    OpenF1Interval,
    OpenF1Lap,
    OpenF1PitStop,
    OpenF1Position,
    OpenF1Stint,
)

router = APIRouter(prefix="/telemetry", tags=["Telemetry"])


@router.get("/{session_key}/positions", response_model=APIResponse[list[OpenF1Position]])
async def get_positions(client: OpenF1, session_key: SessionKeyPath):
    data = await client.get_positions(session_key)
    return APIResponse(message="Driver positions retrieved.", data=data)


@router.get("/{session_key}/intervals", response_model=APIResponse[list[OpenF1Interval]])
async def get_intervals(client: OpenF1, session_key: SessionKeyPath):
    data = await client.get_intervals(session_key)
    return APIResponse(message="Driver intervals retrieved.", data=data)


@router.get("/{session_key}/laps", response_model=APIResponse[list[OpenF1Lap]])
async def get_laps(
    client: OpenF1,
    session_key: SessionKeyPath,
    driver_number: CarNumberFilter = None,
):
    data = await client.get_laps(session_key, driver_number)
    return APIResponse(message="Lap data retrieved.", data=data)


@router.get("/{session_key}/car-data", response_model=APIResponse[list[OpenF1CarData]])
async def get_car_data(
    client: OpenF1,
    session_key: SessionKeyPath,
    driver_number: CarNumberFilter = None,
):
    data = await client.get_car_data(session_key, driver_number)
    return APIResponse(message="Car telemetry retrieved.", data=data)


@router.get("/{session_key}/pit-stops", response_model=APIResponse[list[OpenF1PitStop]])
async def get_pit_stops(client: OpenF1, session_key: SessionKeyPath):
    data = await client.get_pit_stops(session_key)
    return APIResponse(message="Pit-stop data retrieved.", data=data)


@router.get("/{session_key}/stints", response_model=APIResponse[list[OpenF1Stint]])
async def get_stints(client: OpenF1, session_key: SessionKeyPath):
    data = await client.get_stints(session_key)
    return APIResponse(message="Tyre stint data retrieved.", data=data)
