"""Security headers and the limit on requests per visitor."""

import pytest
from fastapi.testclient import TestClient

from app.core import limits
from app.main import app
from app.providers.openf1_dependencies import get_openf1_client

HEALTH = "/api/v1/health"
SESSIONS = "/api/v1/openf1/years/2026/sessions"


class FakeOpenF1Client:
    async def get_sessions(self, year):
        return []


@pytest.fixture
def visitor():
    app.dependency_overrides[get_openf1_client] = FakeOpenF1Client
    yield TestClient(app, client=("203.0.113.1", 50000))
    app.dependency_overrides.clear()


def statuses(client, address, number):
    return [client.get(address).status_code for _ in range(number)]


@pytest.mark.parametrize("address", ["/", "/docs", HEALTH, "/api/v1/nothing"])
def test_every_answer_has_security_headers(visitor, address):
    headers = visitor.get(address).headers

    assert headers["x-content-type-options"] == "nosniff"
    assert headers["x-frame-options"] == "DENY"


def test_one_visitor_cannot_send_too_many_requests(visitor, monkeypatch):
    monkeypatch.setattr(limits.time, "time", lambda: 6000.0)
    assert statuses(visitor, HEALTH, 121) == [200] * 120 + [429]

    refused = visitor.get(HEALTH)
    assert refused.headers["retry-after"] == "60"
    assert refused.headers["x-content-type-options"] == "nosniff"

    # Another visitor is not affected.
    assert TestClient(app, client=("203.0.113.2", 50000)).get(HEALTH).status_code == 200

    # The next minute starts at zero.
    monkeypatch.setattr(limits.time, "time", lambda: 6060.0)
    assert visitor.get(HEALTH).status_code == 200


def test_openf1_has_a_lower_limit(visitor, monkeypatch):
    monkeypatch.setattr(limits.time, "time", lambda: 6000.0)
    assert statuses(visitor, SESSIONS, 21) == [200] * 20 + [429]

    # Data from our own database still works.
    assert visitor.get(HEALTH).status_code == 200


def test_the_number_of_remembered_visitors_starts_again(visitor, monkeypatch):
    for number in range(3):
        monkeypatch.setattr(limits.time, "time", lambda: 6000.0 + number * 60)
        TestClient(app, client=(f"203.0.113.{number}", 50000)).get(HEALTH)

    assert len(limits.request_limit.requests) == 1
