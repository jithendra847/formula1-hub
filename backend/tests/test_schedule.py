"""Test the schedule import with a fake OpenF1, and the next race endpoint."""

import asyncio
from datetime import UTC, datetime, timedelta

import pytest
from sqlalchemy import select

from app.importer.saving import SuspiciousDataError
from app.importer.schedule import import_schedule
from app.models import ScheduledSession


def session(meeting_key, name, starts_at, cancelled=False):
    return {
        "meeting_key": meeting_key, "session_name": name,
        "circuit_short_name": "Sakhir", "country_name": "Bahrain",
        "date_start": starts_at, "date_end": starts_at.replace("T11", "T12"),
        "is_cancelled": cancelled,
    }


class FakeOpenF1:
    def __init__(self):
        self.sessions = {
            2026: [session(1, "Race", "2026-12-06T11:00:00+00:00")],
            2027: [
                session(2, "Practice 1", "2027-03-12T11:30:00+00:00"),
                session(2, "Race", "2027-03-14T11:00:00+00:00"),
                session(3, "Race", "2027-03-21T11:00:00+00:00", cancelled=True),
            ],
        }

    async def get_meetings(self, year):
        return [
            {"meeting_key": key, "meeting_name": f"Grand Prix {key}"}
            for key in (1, 2, 3)
        ]

    async def get_sessions(self, year):
        return self.sessions.get(year, [])


def run_import(database_session, openf1):
    return asyncio.run(import_schedule(database_session, openf1, 2026, pause=0))


def test_import_saves_this_year_and_the_next(database_session):
    # Importing twice replaces the schedule and does not double it.
    run_import(database_session, FakeOpenF1())
    assert run_import(database_session, FakeOpenF1()) == 3

    saved = database_session.scalars(
        select(ScheduledSession).order_by(ScheduledSession.starts_at)
    ).all()
    # The cancelled race is left out.
    assert [(x.event_name, x.name) for x in saved] == [
        ("Grand Prix 1", "Race"), ("Grand Prix 2", "Practice 1"), ("Grand Prix 2", "Race"),
    ]
    assert saved[1].starts_at == datetime(2027, 3, 12, 11, 30, tzinfo=UTC)


def test_an_empty_answer_keeps_the_saved_schedule(database_session):
    openf1 = FakeOpenF1()
    run_import(database_session, openf1)

    openf1.sessions = {}
    with pytest.raises(SuspiciousDataError):
        run_import(database_session, openf1)
    assert database_session.query(ScheduledSession).count() == 3


def add_session(database_session, meeting_key, name, hours_from_now):
    starts_at = datetime.now(UTC) + timedelta(hours=hours_from_now)
    database_session.add(ScheduledSession(
        meeting_key=meeting_key, event_name=f"Grand Prix {meeting_key}",
        circuit="Sakhir", country="Bahrain", name=name,
        starts_at=starts_at, ends_at=starts_at + timedelta(hours=2),
    ))
    database_session.flush()


def next_race(api_client):
    response = api_client.get("/api/v1/schedule/next-race")
    assert response.status_code == 200
    return [(x["event_name"], x["name"]) for x in response.json()["data"]]


def test_next_race_has_all_sessions_of_its_weekend(api_client, database_session):
    add_session(database_session, 1, "Race", -100)  # finished
    add_session(database_session, 2, "Day 1", 5)  # testing, no race
    add_session(database_session, 4, "Race", 400)
    add_session(database_session, 3, "Race", 24)
    add_session(database_session, 3, "Practice 1", -24)  # finished, same weekend

    assert next_race(api_client) == [
        ("Grand Prix 3", "Practice 1"), ("Grand Prix 3", "Race"),
    ]


def test_a_race_that_has_started_is_still_the_next_one(api_client, database_session):
    add_session(database_session, 1, "Race", -1)
    add_session(database_session, 2, "Race", 200)
    assert next_race(api_client) == [("Grand Prix 1", "Race")]


def test_without_a_schedule_the_list_is_empty(api_client):
    assert next_race(api_client) == []
