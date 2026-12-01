from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.race import Race
from app.repositories.base import BaseRepository


class RaceRepository(BaseRepository[Race]):
    """Handle database operations for Grand Prix events."""

    def __init__(self, database_session: Session):
        super().__init__(database_session, Race)

    def get_by_season(self, season_id: int) -> list[Race]:
        statement = (
            select(Race)
            .where(Race.season_id == season_id)
            .order_by(Race.round)
        )
        return list(self.database_session.scalars(statement).all())
