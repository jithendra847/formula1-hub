import asyncio

import httpx
import pytest

from app.providers.jolpica import JolpicaClient


def create_client(response_data):
    def handle_request(request):
        return httpx.Response(200, json=response_data)

    transport = httpx.MockTransport(handle_request)
    return JolpicaClient(transport=transport)


def test_get_race_calendar():
    client = create_client({
        "MRData": {
            "RaceTable": {
                "Races": [
                    {"raceName": "Australian Grand Prix"},
                    {"raceName": "Japanese Grand Prix"},
                ]
            }
        }
    })

    races = asyncio.run(client.get_race_calendar(2026))

    assert len(races) == 2
    assert races[0]["raceName"] == "Australian Grand Prix"


def standings_page(rows_key, *rows):
    return {
        "MRData": {
            "total": str(len(rows)),
            "limit": "100",
            "StandingsTable": {
                "StandingsLists": [{"round": "23", rows_key: list(rows)}]
            },
        }
    }


def test_get_driver_standings():
    client = create_client(
        standings_page("DriverStandings", {"position": "1", "points": "100"})
    )

    standings = asyncio.run(client.get_driver_standings(2026))

    assert standings == [(23, {"position": "1", "points": "100"})]


def test_get_constructor_standings():
    client = create_client(
        standings_page("ConstructorStandings", {"position": "1", "points": "200"})
    )

    standings = asyncio.run(client.get_constructor_standings(2026))

    assert standings == [(23, {"position": "1", "points": "200"})]


def test_season_without_standings_returns_empty_list():
    client = create_client({
        "MRData": {"total": "0", "limit": "100", "StandingsTable": {"StandingsLists": []}}
    })

    assert asyncio.run(client.get_constructor_standings(1957)) == []


def test_standings_longer_than_one_page_are_complete():
    """The 1953 season has 108 drivers, more than one page can hold."""

    def handle_request(request):
        offset = int(request.url.params["offset"])
        drivers = [{"position": str(n)} for n in range(1, 109)][offset:offset + 100]
        page = standings_page("DriverStandings", *drivers)
        page["MRData"]["total"] = "108"
        return httpx.Response(200, json=page)

    client = JolpicaClient(transport=httpx.MockTransport(handle_request))

    assert len(asyncio.run(client.get_driver_standings(1953))) == 108


def test_api_error_is_not_silently_ignored():
    def handle_request(request):
        return httpx.Response(503, json={"error": "Service unavailable"})

    client = JolpicaClient(transport=httpx.MockTransport(handle_request))

    with pytest.raises(httpx.HTTPStatusError):
        asyncio.run(client.get_race_calendar(2026))
