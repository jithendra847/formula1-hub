import httpx
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.providers.dependencies import get_jolpica_client


class FakeJolpicaClient:
    async def get_race_calendar(self, season="current"):
        return [{"season": season, "raceName": "Australian Grand Prix"}]

    async def get_driver_standings(self, season="current"):
        return [{"position": "1", "points": "100"}]

    async def get_constructor_standings(self, season="current"):
        return [{"position": "1", "points": "200"}]


@pytest.fixture
def client():
    app.dependency_overrides[get_jolpica_client] = FakeJolpicaClient

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()


def test_current_season_calendar(client):
    response = client.get("/api/v1/seasons/current/calendar")

    assert response.status_code == 200
    assert response.json()["data"][0]["season"] == "current"


def test_historical_season_calendar(client):
    response = client.get("/api/v1/seasons/2025/calendar")

    assert response.status_code == 200
    assert response.json()["data"][0]["season"] == "2025"


def test_driver_standings(client):
    response = client.get("/api/v1/standings/current/drivers")

    assert response.status_code == 200
    assert response.json()["data"][0]["position"] == "1"


def test_constructor_standings(client):
    response = client.get("/api/v1/standings/current/constructors")

    assert response.status_code == 200
    assert response.json()["data"][0]["points"] == "200"


def test_provider_error_returns_502(client):
    class FailingJolpicaClient:
        async def get_race_calendar(self, season="current"):
            raise httpx.ConnectError("Provider unavailable")

    app.dependency_overrides[get_jolpica_client] = FailingJolpicaClient

    response = client.get("/api/v1/seasons/current/calendar")

    assert response.status_code == 502
