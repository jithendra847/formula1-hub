from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.errors import NotFoundError
from app.models import Circuit
from app.services.pagination import Page, Pagination, paginate
from app.services.search import contains_text, in_order

SORT_COLUMNS = {
    "name": Circuit.name,
    "country": Circuit.country,
}


def list_circuits(
    database_session: Session,
    pagination: Pagination,
    search: str | None = None,
    country: str | None = None,
    sort_by: str = "name",
    order: str = "asc",
) -> Page:
    statement = select(Circuit)

    if search:
        statement = statement.where(
            or_(
                contains_text(Circuit.name, search),
                contains_text(Circuit.location, search),
                contains_text(Circuit.country, search),
            )
        )
    if country:
        statement = statement.where(
            func.lower(Circuit.country) == country.strip().lower()
        )

    statement = statement.order_by(
        in_order(SORT_COLUMNS[sort_by], order), Circuit.name, Circuit.id
    )
    return paginate(database_session, statement, pagination)


def get_circuit(database_session: Session, circuit_ref: str) -> Circuit:
    circuit = database_session.scalar(
        select(Circuit).where(Circuit.circuit_ref == circuit_ref)
    )
    if circuit is None:
        raise NotFoundError(f"Circuit '{circuit_ref}' was not found.")
    return circuit
