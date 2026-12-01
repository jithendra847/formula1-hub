import httpx
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.providers.openf1_dependencies import get_openf1_client


class FakeOpenF1Client:
    async def get_meetings(self, year=None):
        return [{"meeting_name": "Australian Grand Prix", "year": year}]

    async def get_sessions(self, year=None):
        return [{"session_name": "Practice 1", "year": year}]

    async def get_latest_session(self):
        return [{"session_name": "Race", "session_key": 9999}]

    async def get_drivers(self, session_key="latest"):
        return [{"full_name": "Example Driver", "session_key": session_key}]

    async def get_race_control(self, session_key="latest"):
        return [{"category": "Flag", "flag": "YELLOW"}]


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
    assert response.json()["data"][0]["full_name"] == "Example Driver"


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
