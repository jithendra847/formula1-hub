from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.race import Race
from app.repositories.base import BaseRepository


class RaceRepository(BaseRepository[Race]):
    """Database operations for F1 races."""

    def __init__(self, database_session: Session):
        super().__init__(database_session, Race)

    def get_by_season_and_round(
        self,
        season_id: int,
        round_number: int,
    ) -> Race | None:
        statement = select(Race).where(
            Race.season_id == season_id,
            Race.round == round_number,
        )
        return self.database_session.scalar(statement)
