from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.circuit import Circuit
from app.repositories.base import BaseRepository


class CircuitRepository(BaseRepository[Circuit]):
    """Handle database operations for racing circuits."""

    def __init__(self, database_session: Session):
        super().__init__(database_session, Circuit)

    def get_by_reference(self, circuit_ref: str) -> Circuit | None:
        statement = select(Circuit).where(
            Circuit.circuit_ref == circuit_ref
        )
        return self.database_session.scalar(statement)

    def get_by_country(self, country: str) -> list[Circuit]:
        statement = (
            select(Circuit)
            .where(Circuit.country.ilike(f"%{country}%"))
            .order_by(Circuit.name)
        )
        return list(self.database_session.scalars(statement).all())
