from fastapi import APIRouter, Depends

from app.api.v1.routes import (
    analytics,
    circuits,
    constructors,
    drivers,
    filters,
    health,
    history,
    openf1_data,
    races,
    schedule,
    seasons,
    standings,
    telemetry,
)
from app.core.limits import openf1_limit, request_limit

api_router = APIRouter(dependencies=[Depends(request_limit.check)])

api_router.include_router(health.router)

# Read from PostgreSQL
api_router.include_router(drivers.router)
api_router.include_router(constructors.router)
api_router.include_router(seasons.router)
api_router.include_router(races.router)
api_router.include_router(circuits.router)
api_router.include_router(filters.router)
api_router.include_router(standings.router)
api_router.include_router(schedule.router)
api_router.include_router(analytics.router)
api_router.include_router(history.router)

# Forwarded to OpenF1
openf1_only = [Depends(openf1_limit.check)]
api_router.include_router(openf1_data.router, dependencies=openf1_only)
api_router.include_router(telemetry.router, dependencies=openf1_only)
