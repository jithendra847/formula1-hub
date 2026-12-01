from fastapi import APIRouter

from app.schemas.common.responses import HealthResponse

router = APIRouter()


@router.get("/health", response_model=HealthResponse, tags=["Health"])
async def health_check() -> HealthResponse:
    """Confirm that the F1 Hub API is operational."""

    return HealthResponse(
        status="healthy",
        service="f1-hub-api",
        version="1.0.0",
    )
