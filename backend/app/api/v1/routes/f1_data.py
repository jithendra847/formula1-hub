from fastapi import APIRouter, Depends

from app.api.v1.parameters import SeasonPath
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
    season: SeasonPath,
    client: JolpicaClient = Depends(get_jolpica_client),
):
    """Return the race calendar for a season."""

    races = await client.get_race_calendar(season)
    return APIResponse(
        message="Race calendar retrieved successfully.",
        data=races,
    )
