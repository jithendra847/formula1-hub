"""Test how provider problems and invalid provider requests are reported."""

import asyncio

import httpx
import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.providers.dependencies import get_jolpica_client
from app.providers.jolpica import JolpicaClient
from app.providers.openf1 import OpenF1Client
from app.providers.openf1_dependencies import get_openf1_client

client = TestClient(app)


def answering(status_code, body):
    return httpx.MockTransport(lambda request: httpx.Response(status_code, json=body))


@pytest.fixture(autouse=True)
def failing_providers():
    """Real clients whose provider always fails, so nothing leaves the test."""

    transport = answering(503, {"error": "internal provider details"})
    app.dependency_overrides[get_jolpica_client] = lambda: JolpicaClient(transport)
    app.dependency_overrides[get_openf1_client] = lambda: OpenF1Client(transport)
    yield
    app.dependency_overrides.clear()


@pytest.mark.parametrize("path", [
    "/seasons/2021/calendar",
    "/openf1/years/2024/meetings",
    "/openf1/years/2024/sessions",
    "/openf1/sessions/latest",
    "/openf1/sessions/9999/drivers",
    "/openf1/sessions/9999/race-control",
    "/telemetry/9999/positions",
    "/telemetry/9999/intervals",
    "/telemetry/9999/laps",
    "/telemetry/9999/car-data",
    "/telemetry/9999/pit-stops",
    "/telemetry/latest/stints",
])
def test_every_provider_route_reports_a_failure_as_502(path):
    response = client.get(f"/api/v1{path}")

    assert response.status_code == 502
    assert response.json() == {
        "detail": "F1 data provider is temporarily unavailable."
    }


@pytest.mark.parametrize("path", [
    "/seasons/abcd/calendar",
    "/seasons/1949/calendar",
    "/openf1/years/2022/sessions",
    "/openf1/sessions/abc/drivers",
    "/telemetry/abc/laps",
])
def test_invalid_requests_never_reach_the_provider(path):
    assert client.get(f"/api/v1{path}").status_code == 422


def test_openf1_no_results_is_an_empty_list():
    transport = answering(404, {"detail": "No results found."})
    assert asyncio.run(OpenF1Client(transport).get_laps("9999")) == []


def test_openf1_unknown_address_is_still_an_error():
    transport = answering(404, {"detail": "Not Found"})
    with pytest.raises(httpx.HTTPStatusError):
        asyncio.run(OpenF1Client(transport).get_laps("9999"))
