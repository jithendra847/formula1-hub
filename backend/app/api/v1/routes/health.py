from fastapi import APIRouter
from sqlalchemy import text

from app.core.session import DatabaseSession
from app.schemas.common.responses import DatabaseHealthResponse, HealthResponse

router = APIRouter()


@router.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check() -> HealthResponse:
    """Confirm that the F1 Hub API is operational."""

    return HealthResponse(
        status="healthy",
        service="f1-hub-api",
        version="1.0.0",
    )


# A plain `def` route: FastAPI runs it in a worker thread, so the blocking
# database call cannot freeze other requests.
@router.get(
    "/health/database",
    response_model=DatabaseHealthResponse,
    tags=["Health"],
    responses={503: {"description": "PostgreSQL cannot be reached."}},
)
def database_health_check(
    database_session: DatabaseSession,
) -> DatabaseHealthResponse:
    """Confirm that the API can run a query on PostgreSQL."""

    database_session.execute(text("SELECT 1"))
    return DatabaseHealthResponse(status="healthy", database="connected")
