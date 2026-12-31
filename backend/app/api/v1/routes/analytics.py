from typing import Literal

from fastapi import APIRouter

from app.api.v1.parameters import YearPath
from app.core.session import DatabaseSession
from app.schemas import SeasonAnalyticsRead
from app.schemas.common.responses import APIResponse
from app.services import analytics_service

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get(
    "/{year}/{championship}",
    response_model=APIResponse[SeasonAnalyticsRead],
)
def get_season_analytics(
    database_session: DatabaseSession,
    year: YearPath,
    championship: Literal["drivers", "constructors"],
):
    """Return points after each race, podiums and average positions of a season."""

    analytics = analytics_service.get_season_analytics(
        database_session, year, championship
    )
    return APIResponse(message="Season analytics retrieved.", data=analytics)
