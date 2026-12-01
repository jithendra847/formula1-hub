from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.team import Constructor
from app.repositories.base import BaseRepository


class ConstructorRepository(BaseRepository[Constructor]):
    """Handle database operations for F1 constructors."""

    def __init__(self, database_session: Session):
        super().__init__(database_session, Constructor)

    def get_by_reference(self, constructor_ref: str) -> Constructor | None:
        statement = select(Constructor).where(
            Constructor.constructor_ref == constructor_ref
        )
        return self.database_session.scalar(statement)
