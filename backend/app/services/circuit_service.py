from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.core.errors import NotFoundError
from app.models import Circuit
from app.services.pagination import Page, Pagination, paginate


def list_circuits(
    database_session: Session,
    pagination: Pagination,
    search: str | None = None,
    country: str | None = None,
) -> Page:
    statement = select(Circuit)

    if search:
        term = search.strip()
        statement = statement.where(
            or_(
                Circuit.name.icontains(term, autoescape=True),
                Circuit.location.icontains(term, autoescape=True),
            )
        )
    if country:
        statement = statement.where(
            func.lower(Circuit.country) == country.strip().lower()
        )

    statement = statement.order_by(Circuit.name, Circuit.id)
    return paginate(database_session, statement, pagination)


def get_circuit(database_session: Session, circuit_ref: str) -> Circuit:
    circuit = database_session.scalar(
        select(Circuit).where(Circuit.circuit_ref == circuit_ref)
    )
    if circuit is None:
        raise NotFoundError(f"Circuit '{circuit_ref}' was not found.")
    return circuit
