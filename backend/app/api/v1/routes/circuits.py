from typing import Literal

from fastapi import APIRouter

from app.api.v1.parameters import (
    PaginationParameters,
    ReferencePath,
    SortOrder,
    TextFilter,
)
from app.core.session import DatabaseSession
from app.schemas import CircuitRead
from app.schemas.common.responses import (
    APIResponse,
    PaginatedResponse,
    paginated_response,
)
from app.services import circuit_service

router = APIRouter(prefix="/circuits", tags=["Circuits"])


@router.get("", response_model=PaginatedResponse[CircuitRead])
def list_circuits(
    database_session: DatabaseSession,
    pagination: PaginationParameters,
    search: TextFilter = None,
    country: TextFilter = None,
    sort_by: Literal["name", "country"] = "name",
    order: SortOrder = "asc",
):
    """Return circuits. `search` looks in the name, location and country."""

    page = circuit_service.list_circuits(
        database_session, pagination, search, country, sort_by, order
    )
    return paginated_response("Circuits retrieved.", page, pagination)


@router.get("/{circuit_ref}", response_model=APIResponse[CircuitRead])
def get_circuit(database_session: DatabaseSession, circuit_ref: ReferencePath):
    """Return one circuit, for example `spa`."""

    circuit = circuit_service.get_circuit(database_session, circuit_ref)
    return APIResponse(message="Circuit retrieved.", data=circuit)
