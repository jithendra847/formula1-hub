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

    races = asyncio.run(client.get_race_calendar())

    assert len(races) == 2
    assert races[0]["raceName"] == "Australian Grand Prix"


def test_get_driver_standings():
    client = create_client({
        "MRData": {
            "StandingsTable": {
                "StandingsLists": [
                    {
                        "DriverStandings": [
                            {"position": "1", "points": "100"}
                        ]
                    }
                ]
            }
        }
    })

    standings = asyncio.run(client.get_driver_standings())

    assert len(standings) == 1
    assert standings[0]["position"] == "1"


def test_get_constructor_standings():
    client = create_client({
        "MRData": {
            "StandingsTable": {
                "StandingsLists": [
                    {
                        "ConstructorStandings": [
                            {"position": "1", "points": "200"}
                        ]
                    }
                ]
            }
        }
    })

    standings = asyncio.run(client.get_constructor_standings())

    assert len(standings) == 1
    assert standings[0]["points"] == "200"


def test_empty_standings_returns_empty_list():
    client = create_client({
        "MRData": {
            "StandingsTable": {
                "StandingsLists": []
            }
        }
    })

    standings = asyncio.run(client.get_driver_standings())

    assert standings == []


def test_api_error_is_not_silently_ignored():
    def handle_request(request):
        return httpx.Response(503, json={"error": "Service unavailable"})

    client = JolpicaClient(transport=httpx.MockTransport(handle_request))

    with pytest.raises(httpx.HTTPStatusError):
        asyncio.run(client.get_race_calendar())
