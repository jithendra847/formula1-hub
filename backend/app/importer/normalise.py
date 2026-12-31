"""Turn Jolpica's JSON into checked values for our tables.

Jolpica sends every value as text and leaves out what it does not know. The
Pydantic schemas convert the text to numbers and dates, and reject bad values.
"""

from dataclasses import dataclass
from datetime import time
from decimal import Decimal

from app.schemas import (
    CircuitCreate,
    ConstructorCreate,
    ConstructorStandingCreate,
    DriverCreate,
    DriverStandingCreate,
    PitStopCreate,
    QualifyingResultCreate,
    RaceCreate,
    RaceResultCreate,
)


@dataclass
class Ids:
    """Links the provider's names to the ids in our database."""

    circuits: dict[str, int]
    constructors: dict[str, int]
    drivers: dict[str, int]


def known(value: str | None) -> str | None:
    """Jolpica sometimes sends "" or the text "None" for a missing value."""

    return None if value in ("", "None") else value


def seconds(duration: str | None) -> Decimal | None:
    """Convert "23.425" or "21:34.567" (minutes) to seconds."""

    if not known(duration):
        return None

    total = Decimal(0)
    for part in duration.split(":"):
        total = total * 60 + Decimal(part)
    return total


def season_values(item: dict) -> dict:
    return {"year": int(item["season"]), "season_url": item.get("url")}


def circuit_values(item: dict) -> dict:
    location = item.get("Location", {})
    return CircuitCreate(
        circuit_ref=item["circuitId"],
        name=item["circuitName"],
        location=location.get("locality"),
        country=location.get("country"),
        latitude=location.get("lat"),
        longitude=location.get("long"),
        circuit_url=item.get("url"),
    ).model_dump()


def constructor_values(item: dict) -> dict:
    return ConstructorCreate(
        constructor_ref=item["constructorId"],
        name=item["name"],
        nationality=item.get("nationality"),
        profile_url=item.get("url"),
    ).model_dump()


def driver_values(item: dict) -> dict:
    return DriverCreate(
        driver_ref=item["driverId"],
        permanent_number=item.get("permanentNumber"),
        code=item.get("code"),
        forename=item["givenName"],
        surname=item["familyName"],
        date_of_birth=item.get("dateOfBirth"),
        nationality=item.get("nationality"),
        profile_url=item.get("url"),
    ).model_dump()


def race_values(item: dict, season_id: int, ids: Ids) -> dict:
    start_time = item.get("time")
    return RaceCreate(
        season_id=season_id,
        circuit_id=ids.circuits[item["Circuit"]["circuitId"]],
        round=item["round"],
        name=item["raceName"],
        race_date=item["date"],
        # "13:00:00Z" means UTC. The column stores UTC without the marker.
        race_time=start_time.removesuffix("Z") if start_time else None,
        race_url=item.get("url"),
    ).model_dump()


def result_values(item: dict, race_id: int, ids: Ids) -> dict:
    """Used for Grand Prix results and for sprint results."""

    fastest_lap = item.get("FastestLap", {})
    return RaceResultCreate(
        race_id=race_id,
        driver_id=ids.drivers[item["Driver"]["driverId"]],
        constructor_id=ids.constructors[item["Constructor"]["constructorId"]],
        # Missing for drivers who withdrew before the race.
        car_number=known(item.get("number")),
        grid_position=item.get("grid"),
        finishing_position=item.get("position"),
        position_text=item.get("positionText"),
        points=item["points"],
        laps_completed=item["laps"],
        status=item.get("status"),
        race_time=item.get("Time", {}).get("time"),
        fastest_lap_rank=fastest_lap.get("rank"),
        fastest_lap_time=fastest_lap.get("Time", {}).get("time"),
        fastest_lap_speed=fastest_lap.get("AverageSpeed", {}).get("speed"),
    ).model_dump()


def qualifying_values(item: dict, race_id: int, ids: Ids) -> dict:
    return QualifyingResultCreate(
        race_id=race_id,
        driver_id=ids.drivers[item["Driver"]["driverId"]],
        constructor_id=ids.constructors[item["Constructor"]["constructorId"]],
        car_number=known(item.get("number")),
        position=item.get("position"),
        q1_time=known(item.get("Q1")),
        q2_time=known(item.get("Q2")),
        q3_time=known(item.get("Q3")),
    ).model_dump()


def pit_stop_values(item: dict, race_id: int, ids: Ids) -> dict:
    local_time = known(item.get("time"))
    return PitStopCreate(
        race_id=race_id,
        driver_id=ids.drivers[item["driverId"]],
        stop_number=item["stop"],
        lap=item["lap"],
        local_time=time.fromisoformat(local_time) if local_time else None,
        duration_seconds=seconds(item.get("duration")),
    ).model_dump()


def driver_standing_values(
    item: dict, season_id: int, round_number: int, ids: Ids
) -> dict:
    return DriverStandingCreate(
        season_id=season_id,
        driver_id=ids.drivers[item["Driver"]["driverId"]],
        round=round_number,
        position=item.get("position"),
        position_text=item["positionText"],
        points=item["points"],
        wins=item["wins"],
    ).model_dump()


def constructor_standing_values(
    item: dict, season_id: int, round_number: int, ids: Ids
) -> dict:
    return ConstructorStandingCreate(
        season_id=season_id,
        constructor_id=ids.constructors[item["Constructor"]["constructorId"]],
        round=round_number,
        position=item.get("position"),
        position_text=item["positionText"],
        points=item["points"],
        wins=item["wins"],
    ).model_dump()
