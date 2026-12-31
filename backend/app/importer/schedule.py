"""Save the planned sessions of this year and the next one, from OpenF1."""

import asyncio

from sqlalchemy import true

from app.importer.saving import replace_rows
from app.models import ScheduledSession
from app.schemas import ScheduledSessionCreate


async def import_schedule(database_session, client, this_year, pause=1):
    """Replace the saved schedule. Returns the number of sessions."""

    rows = []
    for year in (this_year, this_year + 1):
        meetings = await client.get_meetings(year)
        sessions = await client.get_sessions(year)
        # OpenF1 allows three requests per second.
        await asyncio.sleep(pause)

        event_names = {x["meeting_key"]: x["meeting_name"] for x in meetings}
        for session in sessions:
            if not session["is_cancelled"]:
                rows.append(session_values(session, event_names))

    # true() means every row: the whole schedule is replaced.
    count = replace_rows(database_session, ScheduledSession, true(), rows)
    database_session.commit()
    return count


def session_values(session, event_names):
    return ScheduledSessionCreate(
        meeting_key=session["meeting_key"],
        event_name=event_names[session["meeting_key"]],
        circuit=session["circuit_short_name"],
        country=session["country_name"],
        name=session["session_name"],
        starts_at=session["date_start"],
        ends_at=session["date_end"],
    ).model_dump()
