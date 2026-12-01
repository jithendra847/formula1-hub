import httpx
from fastapi import APIRouter, Depends, HTTPException

from app.providers.dependencies import get_jolpica_client
from app.providers.jolpica import JolpicaClient
from app.schemas.common.responses import APIResponse


router = APIRouter()


@router.get(
    "/seasons/{season}/calendar",
    response_model=APIResponse[list[dict]],
    tags=["Seasons"],
)
async def get_season_calendar(
    season: str,
    client: JolpicaClient = Depends(get_jolpica_client),
):
    """Return the race calendar for a season."""

    try:
        races = await client.get_race_calendar(season)
        return APIResponse(
            message="Race calendar retrieved successfully.",
            data=races,
        )
    except httpx.HTTPError as error:
        raise HTTPException(
            status_code=502,
            detail="F1 data provider is temporarily unavailable.",
        ) from error


@router.get(
    "/standings/{season}/drivers",
    response_model=APIResponse[list[dict]],
    tags=["Standings"],
)
async def get_driver_standings(
    season: str,
    client: JolpicaClient = Depends(get_jolpica_client),
):
    """Return driver championship standings for a season."""

    try:
        standings = await client.get_driver_standings(season)
        return APIResponse(
            message="Driver standings retrieved successfully.",
            data=standings,
        )
    except httpx.HTTPError as error:
        raise HTTPException(
            status_code=502,
            detail="F1 data provider is temporarily unavailable.",
        ) from error


@router.get(
    "/standings/{season}/constructors",
    response_model=APIResponse[list[dict]],
    tags=["Standings"],
)
async def get_constructor_standings(
    season: str,
    client: JolpicaClient = Depends(get_jolpica_client),
):
    """Return constructor championship standings for a season."""

    try:
        standings = await client.get_constructor_standings(season)
        return APIResponse(
            message="Constructor standings retrieved successfully.",
            data=standings,
        )
    except httpx.HTTPError as error:
        raise HTTPException(
            status_code=502,
            detail="F1 data provider is temporarily unavailable.",
        ) from error
