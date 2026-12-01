from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.models.driver import Driver
from app.repositories.base import BaseRepository


class DriverRepository(BaseRepository[Driver]):
    """Provide database operations specific to F1 drivers."""

    def __init__(self, database_session: Session):
        super().__init__(database_session, Driver)

    def get_by_reference(self, driver_ref: str) -> Driver | None:
        statement = select(Driver).where(Driver.driver_ref == driver_ref)
        return self.database_session.scalar(statement)

    def search_by_name(
        self,
        search_term: str,
        limit: int = 20,
    ) -> list[Driver]:
        search_pattern = f"%{search_term.strip()}%"

        statement = (
            select(Driver)
            .where(
                or_(
                    Driver.forename.ilike(search_pattern),
                    Driver.surname.ilike(search_pattern),
                )
            )
            .order_by(Driver.surname, Driver.forename)
            .limit(limit)
        )

        return list(self.database_session.scalars(statement).all())
