import logging

import httpx
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from sqlalchemy.exc import InterfaceError, OperationalError, SQLAlchemyError

logger = logging.getLogger(__name__)


class NotFoundError(Exception):
    """Raised by services when a requested record does not exist."""


def not_found(request: Request, error: NotFoundError) -> JSONResponse:
    return JSONResponse(status_code=404, content={"detail": str(error)})


def provider_unavailable(request: Request, error: httpx.HTTPError) -> JSONResponse:
    """An external F1 data provider failed or could not be reached."""

    logger.warning("F1 data provider failed on %s: %r", request.url.path, error)
    return JSONResponse(
        status_code=502,
        content={"detail": "F1 data provider is temporarily unavailable."},
    )


def database_unavailable(request: Request, error: Exception) -> JSONResponse:
    """PostgreSQL could not be reached: a temporary problem, so return 503."""

    logger.error("Database unavailable on %s", request.url.path, exc_info=error)
    return JSONResponse(
        status_code=503,
        content={"detail": "The database is temporarily unavailable."},
    )


def database_error(request: Request, error: Exception) -> JSONResponse:
    """Any other database failure: log the details, but never expose them."""

    logger.error("Database error on %s", request.url.path, exc_info=error)
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected database error occurred."},
    )


def register_error_handlers(app: FastAPI) -> None:
    """Handle errors in one place instead of in every route."""

    app.add_exception_handler(NotFoundError, not_found)
    app.add_exception_handler(httpx.HTTPError, provider_unavailable)
    app.add_exception_handler(OperationalError, database_unavailable)
    app.add_exception_handler(InterfaceError, database_unavailable)
    app.add_exception_handler(SQLAlchemyError, database_error)
