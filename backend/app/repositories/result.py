from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.result import RaceResult
from app.repositories.base import BaseRepository


class RaceResultRepository(BaseRepository[RaceResult]):
    """Handle database operations for Grand Prix results."""

    def __init__(self, database_session: Session):
        super().__init__(database_session, RaceResult)

    def get_by_race(self, race_id: int) -> list[RaceResult]:
        statement = (
            select(RaceResult)
            .where(RaceResult.race_id == race_id)
            .order_by(RaceResult.finishing_position)
        )
        return list(self.database_session.scalars(statement).all())
