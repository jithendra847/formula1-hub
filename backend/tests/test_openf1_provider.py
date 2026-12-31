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


@pytest.mark.parametrize("busy_answers, works", [(1, True), (2, False)])
def test_tries_once_more_when_openf1_is_busy(monkeypatch, busy_answers, works):
    monkeypatch.setattr("app.providers.openf1.RETRY_DELAY", 0)
    answers = [httpx.Response(429)] * busy_answers + [httpx.Response(200, json=[])]
    transport = httpx.MockTransport(lambda request: answers.pop(0))
    client = OpenF1Client(transport=transport)

    if works:
        assert asyncio.run(client.get_results("9999")) == []
    else:
        with pytest.raises(httpx.HTTPStatusError):
            asyncio.run(client.get_results("9999"))


def counting_client(body="[]"):
    """A client with a list of the questions that really reached OpenF1."""

    questions = []

    def handle_request(request):
        questions.append(str(request.url))
        return httpx.Response(200, text=body)

    return OpenF1Client(httpx.MockTransport(handle_request)), questions


def test_an_answer_is_remembered(monkeypatch):
    client, questions = counting_client('[{"lap_number": 1}]')

    for _ in range(3):
        assert asyncio.run(client.get_laps("9999")) == [{"lap_number": 1}]
    assert len(questions) == 1

    # Another driver is another question.
    asyncio.run(client.get_laps("9999", 44))
    assert len(questions) == 2

    monkeypatch.setattr("app.providers.openf1.KEEP_SECONDS", 0)
    asyncio.run(client.get_laps("9999"))
    assert len(questions) == 3


def test_only_a_limited_number_of_answers_is_kept(monkeypatch):
    monkeypatch.setattr("app.providers.openf1.MOST_ANSWERS", 2)
    client, questions = counting_client()

    for session_key in ("1", "2", "3", "3", "1"):
        asyncio.run(client.get_laps(session_key))
    # The answer for session 1 was the oldest, so it was asked again.
    assert [url[-1] for url in questions] == ["1", "2", "3", "1"]


def test_very_large_answers_and_errors_are_not_kept(monkeypatch):
    monkeypatch.setattr("app.providers.openf1.LARGEST_ANSWER", 1)
    client, questions = counting_client()
    asyncio.run(client.get_laps("1"))
    asyncio.run(client.get_laps("1"))
    assert len(questions) == 2

    failing = OpenF1Client(httpx.MockTransport(lambda request: httpx.Response(500)))
    with pytest.raises(httpx.HTTPStatusError):
        asyncio.run(failing.get_laps("1"))
    assert failing.answers == {}
