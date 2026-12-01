import asyncio

import httpx
import pytest

from app.providers.openf1 import OpenF1Client


def create_client(response_data):
    def handle_request(request):
        return httpx.Response(200, json=response_data)

    transport = httpx.MockTransport(handle_request)
    return OpenF1Client(transport=transport)


def test_get_positions():
    client = create_client([
        {"driver_number": 1, "position": 1}
    ])

    positions = asyncio.run(client.get_positions("9999"))

    assert positions[0]["position"] == 1


def test_get_intervals():
    client = create_client([
        {"driver_number": 1, "gap_to_leader": None}
    ])

    intervals = asyncio.run(client.get_intervals("9999"))

    assert intervals[0]["gap_to_leader"] is None


def test_get_laps_for_driver():
    client = create_client([
        {"driver_number": 1, "lap_number": 10, "lap_duration": 91.5}
    ])

    laps = asyncio.run(client.get_laps("9999", driver_number=1))

    assert laps[0]["lap_number"] == 10


def test_get_car_data():
    client = create_client([
        {
            "driver_number": 1,
            "speed": 315,
            "throttle": 99,
            "brake": 0,
            "rpm": 11000,
            "n_gear": 8,
        }
    ])

    car_data = asyncio.run(client.get_car_data("9999", driver_number=1))

    assert car_data[0]["speed"] == 315
    assert car_data[0]["throttle"] == 99


def test_get_pit_stops():
    client = create_client([
        {"driver_number": 1, "lap_number": 20, "stop_duration": 2.4}
    ])

    pit_stops = asyncio.run(client.get_pit_stops("9999"))

    assert pit_stops[0]["stop_duration"] == 2.4


def test_get_stints():
    client = create_client([
        {"driver_number": 1, "compound": "SOFT", "stint_number": 1}
    ])

    stints = asyncio.run(client.get_stints("9999"))

    assert stints[0]["compound"] == "SOFT"


def test_empty_telemetry_returns_empty_list():
    client = create_client([])

    car_data = asyncio.run(client.get_car_data("9999"))

    assert car_data == []


def test_provider_error_is_not_silently_ignored():
    def handle_request(request):
        return httpx.Response(503)

    client = OpenF1Client(transport=httpx.MockTransport(handle_request))

    with pytest.raises(httpx.HTTPStatusError):
        asyncio.run(client.get_positions("9999"))
