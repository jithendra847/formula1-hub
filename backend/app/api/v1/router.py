from fastapi import APIRouter

from app.api.v1.routes import (
    circuits,
    constructors,
    drivers,
    f1_data,
    health,
    openf1_data,
    races,
    seasons,
    standings,
    telemetry,
)

api_router = APIRouter()

api_router.include_router(health.router)

# Read from PostgreSQL
api_router.include_router(drivers.router)
api_router.include_router(constructors.router)
api_router.include_router(seasons.router)
api_router.include_router(races.router)
api_router.include_router(circuits.router)
api_router.include_router(standings.router)

# Forwarded to external providers
api_router.include_router(f1_data.router)
api_router.include_router(openf1_data.router)
api_router.include_router(telemetry.router, prefix="/telemetry", tags=["Telemetry"])
