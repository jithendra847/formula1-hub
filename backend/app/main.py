import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware

from app.api.v1.router import api_router
from app.core.config import settings
from app.core.errors import register_error_handlers

logging.basicConfig(
    level=settings.LOG_LEVEL,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)

app = FastAPI(
    title=settings.APP_NAME,
    description="Backend API for the F1 Hub platform.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    # Nobody can log in and nothing can be changed, so reading is enough.
    allow_methods=["GET"],
)

# Sends large answers compressed. The laps of a race shrink from 283 to 32 kB.
app.add_middleware(GZipMiddleware, minimum_size=1000)


@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    # Browsers must not guess the type of an answer.
    response.headers["X-Content-Type-Options"] = "nosniff"
    # Other websites cannot show our pages, such as /docs, inside their own.
    response.headers["X-Frame-Options"] = "DENY"
    return response


register_error_handlers(app)

app.include_router(
    api_router,
    prefix=settings.API_V1_PREFIX,
)


@app.get("/", tags=["Root"])
async def root():
    return {
        "message": "Welcome to F1 Hub API",
        "status": "running",
    }
