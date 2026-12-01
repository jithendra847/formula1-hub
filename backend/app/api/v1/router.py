from fastapi import APIRouter

from app.api.v1.routes import f1_data, health, openf1_data, telemetry

api_router = APIRouter()

api_router.include_router(health.router)
api_router.include_router(f1_data.router)
api_router.include_router(openf1_data.router)
api_router.include_router(telemetry.router, prefix="/telemetry", tags=["Telemetry"])
