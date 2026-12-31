from datetime import UTC, datetime

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import ScheduledSession


def get_next_race(database_session: Session) -> list[ScheduledSession]:
    """Return all sessions of the next race weekend, or an empty list.

    A weekend stays the next one until its race should have finished.
    """

    race = database_session.scalar(
        select(ScheduledSession)
        .where(
            ScheduledSession.name == "Race",
            ScheduledSession.ends_at > datetime.now(UTC),
        )
        .order_by(ScheduledSession.starts_at)
        .limit(1)
    )
    if race is None:
        return []

    sessions = database_session.scalars(
        select(ScheduledSession)
        .where(ScheduledSession.meeting_key == race.meeting_key)
        .order_by(ScheduledSession.starts_at)
    )
    return list(sessions)
