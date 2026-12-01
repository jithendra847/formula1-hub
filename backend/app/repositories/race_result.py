from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.result import RaceResult
from app.repositories.base import BaseRepository


class RaceResultRepository(BaseRepository[RaceResult]):
    """Database operations for race results."""

    def __init__(self, database_session: Session):
        super().__init__(database_session, RaceResult)

    def get_by_race_and_driver(
        self,
        race_id: int,
        driver_id: int,
    ) -> RaceResult | None:
        statement = select(RaceResult).where(
            RaceResult.race_id == race_id,
            RaceResult.driver_id == driver_id,
        )
        return self.database_session.scalar(statement)
