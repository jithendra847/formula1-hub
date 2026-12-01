from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.season import Season
from app.repositories.base import BaseRepository


class SeasonRepository(BaseRepository[Season]):
    """Handle database operations for championship seasons."""

    def __init__(self, database_session: Session):
        super().__init__(database_session, Season)

    def get_by_year(self, year: int) -> Season | None:
        statement = select(Season).where(Season.year == year)
        return self.database_session.scalar(statement)
