import httpx
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.providers.openf1_dependencies import get_openf1_client


class FakeOpenF1Client:
    async def get_positions(self, session_key):
        return [{"date": "2026-03-06T01:40:00+00:00", "driver_number": 1, "position": 1}]

    async def get_intervals(self, session_key):
        return [{"date": "2026-03-06T01:40:00+00:00", "driver_number": 1, "gap_to_leader": None}]

    async def get_laps(self, session_key, driver_number=None):
        return [{"driver_number": driver_number or 1, "lap_number": 10}]

    async def get_car_data(self, session_key, driver_number=None):
        return [{"date": "2026-03-06T01:40:00+00:00", "driver_number": driver_number or 1, "speed": 315}]

    async def get_pit_stops(self, session_key):
        return [{"date": "2026-03-06T01:40:00+00:00", "driver_number": 1, "lap_number": 9, "stop_duration": 2.4}]

    async def get_stints(self, session_key):
        return [{"driver_number": 1, "stint_number": 1, "compound": "SOFT"}]


@pytest.fixture
def client():
    app.dependency_overrides[get_openf1_client] = FakeOpenF1Client

    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()


def test_positions_endpoint(client):
    response = client.get("/api/v1/telemetry/9999/positions")
    assert response.status_code == 200
    assert response.json()["data"][0]["position"] == 1


def test_intervals_endpoint(client):
    response = client.get("/api/v1/telemetry/9999/intervals")
    assert response.status_code == 200
    assert response.json()["data"][0]["gap_to_leader"] is None


def test_laps_endpoint(client):
    response = client.get("/api/v1/telemetry/9999/laps?driver_number=55")
    assert response.status_code == 200
    assert response.json()["data"][0]["driver_number"] == 55


def test_car_data_endpoint(client):
    response = client.get("/api/v1/telemetry/9999/car-data?driver_number=55")
    assert response.status_code == 200
    assert response.json()["data"][0]["speed"] == 315


def test_pit_stops_endpoint(client):
    response = client.get("/api/v1/telemetry/9999/pit-stops")
    assert response.status_code == 200
    assert response.json()["data"][0]["stop_duration"] == 2.4


def test_stints_endpoint(client):
    response = client.get("/api/v1/telemetry/9999/stints")
    assert response.status_code == 200
    assert response.json()["data"][0]["compound"] == "SOFT"


def test_provider_error_returns_502(client):
    class FailingOpenF1Client:
        async def get_positions(self, session_key):
            raise httpx.ConnectError("Provider unavailable")

    app.dependency_overrides[get_openf1_client] = FailingOpenF1Client

    response = client.get("/api/v1/telemetry/9999/positions")
    assert response.status_code == 502
