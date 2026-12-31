import httpx
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.providers.openf1_dependencies import get_openf1_client


TIMES = {"date_start": "2026-03-06T01:30:00+00:00", "date_end": "2026-03-06T02:30:00+00:00"}
PLACE = {
    "location": "Melbourne", "country_name": "Australia",
    "circuit_short_name": "Melbourne", "is_cancelled": False,
}


def session_row(name, key=9999, year=2026):
    return {
        "session_name": name, "session_key": key, "session_type": "Race",
        "meeting_key": 1, "year": year, **TIMES, **PLACE,
    }


class FakeOpenF1Client:
    async def get_meetings(self, year=None):
        return [{
            "meeting_name": "Australian Grand Prix", "meeting_key": 1, "year": year,
            **TIMES, **PLACE,
        }]

    async def get_sessions(self, year=None):
        return [session_row("Practice 1", year=year)]

    async def get_latest_session(self):
        return [session_row("Race")]

    async def get_drivers(self, session_key="latest"):
        return [{
            "driver_number": 1, "first_name": "Example", "last_name": "Driver",
            "name_acronym": "EXA", "team_name": "Team",
        }]

    async def get_results(self, session_key="latest"):
        # A race, a lapped car, and qualifying with Q1, Q2 and Q3.
        return [
            {"driver_number": 1, "position": 1, "duration": 5256.635, "gap_to_leader": 0},
            {"driver_number": 2, "position": 2, "duration": None, "gap_to_leader": "+1 LAP"},
            {"driver_number": 3, "position": 3, "duration": [84.5, 84.1, None],
             "gap_to_leader": [0.0, 0.2, None]},
        ]

    async def get_race_control(self, session_key="latest"):
        return [{
            "date": "2026-03-06T01:40:00+00:00", "category": "Flag", "flag": "YELLOW",
            "message": "YELLOW IN TRACK SECTOR 3", "sector": 3,
        }]


@pytest.fixture
def client():
    app.dependency_overrides[get_openf1_client] = FakeOpenF1Client

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()


def test_get_meetings(client):
    response = client.get("/api/v1/openf1/years/2026/meetings")

    assert response.status_code == 200
    assert response.json()["data"][0]["year"] == 2026


def test_get_sessions(client):
    response = client.get("/api/v1/openf1/years/2026/sessions")

    assert response.status_code == 200
    assert response.json()["data"][0]["session_name"] == "Practice 1"


def test_get_latest_session(client):
    response = client.get("/api/v1/openf1/sessions/latest")

    assert response.status_code == 200
    assert response.json()["data"][0]["session_key"] == 9999


def test_get_session_drivers(client):
    response = client.get("/api/v1/openf1/sessions/latest/drivers")

    assert response.status_code == 200
    assert response.json()["data"][0]["last_name"] == "Driver"


def test_get_session_results(client):
    response = client.get("/api/v1/openf1/sessions/9999/results")

    assert response.status_code == 200
    results = response.json()["data"]
    assert [x["duration"] for x in results] == [5256.635, None, [84.5, 84.1, None]]
    assert [x["gap_to_leader"] for x in results] == [0, "+1 LAP", [0.0, 0.2, None]]


def test_get_race_control(client):
    response = client.get("/api/v1/openf1/sessions/latest/race-control")

    assert response.status_code == 200
    assert response.json()["data"][0]["flag"] == "YELLOW"


def test_openf1_provider_error_returns_502(client):
    class FailingOpenF1Client:
        async def get_meetings(self, year=None):
            raise httpx.ConnectError("Provider unavailable")

    app.dependency_overrides[get_openf1_client] = FailingOpenF1Client

    response = client.get("/api/v1/openf1/years/2026/meetings")

    assert response.status_code == 502
