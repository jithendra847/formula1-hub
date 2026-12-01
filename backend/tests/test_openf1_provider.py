import asyncio

import httpx
import pytest

from app.providers.openf1 import OpenF1Client


def create_client(response_data):
    def handle_request(request):
        return httpx.Response(200, json=response_data)

    transport = httpx.MockTransport(handle_request)
    return OpenF1Client(transport=transport)


def test_get_meetings():
    client = create_client([
        {"meeting_name": "Australian Grand Prix", "year": 2026}
    ])

    meetings = asyncio.run(client.get_meetings(2026))

    assert len(meetings) == 1
    assert meetings[0]["meeting_name"] == "Australian Grand Prix"


def test_get_sessions():
    client = create_client([
        {"session_name": "Practice 1", "year": 2026},
        {"session_name": "Qualifying", "year": 2026},
    ])

    sessions = asyncio.run(client.get_sessions(2026))

    assert len(sessions) == 2
    assert sessions[0]["session_name"] == "Practice 1"


def test_get_latest_session():
    client = create_client([
        {"session_name": "Race", "session_key": 9999}
    ])

    sessions = asyncio.run(client.get_latest_session())

    assert sessions[0]["session_key"] == 9999


def test_get_drivers():
    client = create_client([
        {"full_name": "Example Driver", "driver_number": 1}
    ])

    drivers = asyncio.run(client.get_drivers("9999"))

    assert drivers[0]["driver_number"] == 1


def test_get_race_control():
    client = create_client([
        {"category": "Flag", "flag": "YELLOW"}
    ])

    messages = asyncio.run(client.get_race_control("9999"))

    assert messages[0]["flag"] == "YELLOW"


def test_provider_error_is_not_silently_ignored():
    def handle_request(request):
        return httpx.Response(503)

    client = OpenF1Client(transport=httpx.MockTransport(handle_request))

    with pytest.raises(httpx.HTTPStatusError):
        asyncio.run(client.get_sessions(2026))
