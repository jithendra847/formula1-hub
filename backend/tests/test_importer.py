"""Test the import with a fake Jolpica server and the real test database."""

import asyncio
from datetime import date, time
from decimal import Decimal

import httpx
import pytest
from sqlalchemy import func, select

from app.importer.datasets import IMPORTERS
from app.importer.normalise import seconds
from app.importer.saving import SuspiciousDataError
from app.importer.service import import_seasons
from app.models import (
    ConstructorStanding,
    Driver,
    DriverStanding,
    ImportRun,
    PitStop,
    QualifyingResult,
    Race,
    RaceResult,
    Season,
    SprintResult,
)
from app.providers.jolpica import JolpicaClient


def result(driver, car, position, points, team="ferrari", **extra):
    return {
        "number": str(car), "position": str(position), "positionText": str(position),
        "points": points, "grid": "1", "laps": "96", "status": "Finished",
        "Driver": {"driverId": driver}, "Constructor": {"constructorId": team},
        **extra,
    }


def race(year, round_number, name, day, circuit="galvez", **extra):
    return {
        "season": str(year), "round": str(round_number), "raceName": name,
        "date": day, "Circuit": {"circuitId": circuit}, **extra,
    }


def standing(position, points, wins="0", **who):
    """A standings row. Without a position the entry is not ranked."""

    row = {"positionText": str(position), "points": points, "wins": wins, **who}
    return row if position == "D" else {"position": str(position), **row}


class FakeJolpica:
    """Answers like Jolpica, including pages that end in the middle of a race."""

    def __init__(self):
        self.page_size = 2
        self.requests = []
        self.failures = []  # responses to send before answering normally
        self.drivers = [
            {"driverId": "farina", "givenName": "Nino", "familyName": "Farina",
             "dateOfBirth": "1906-10-30", "nationality": "Italian"},
            {"driverId": "trintignant", "givenName": "Maurice",
             "familyName": "Trintignant"},
            {"driverId": "fangio", "givenName": "Juan", "familyName": "Fangio"},
        ]
        self.races = {
            1955: [race(1955, 1, "Argentine Grand Prix", "1955-01-16"),
                   race(1955, 2, "Monaco Grand Prix", "1955-05-22", "monaco")],
            1956: [race(1956, 1, "Argentine Grand Prix", "1956-01-22",
                        time="13:00:00Z")],
        }
        self.results = {
            1955: [(1, result("fangio", 2, 1, "9", team="mercedes")),
                   (1, result("farina", 12, 2, "2")),
                   (1, result("farina", 10, 3, "1.33")),
                   (2, result("trintignant", 44, 1, "8"))],
            1956: [(1, result("fangio", 34, 1, "5", FastestLap={
                "rank": "1", "lap": "42", "Time": {"time": "1:45.3"},
                "AverageSpeed": {"units": "kph", "speed": "133.736"}}))],
        }

        # (round, row), as for the results
        self.sprint = {}
        self.qualifying = {}
        self.driverStandings = {1955: [], 1956: []}
        self.constructorStandings = {1955: [], 1956: []}
        self.pitstops = {}  # (year, round) to rows

    def add_modern_season(self):
        """2021 has every kind of data. The second race is still to come."""

        self.races[2021] = [race(2021, 1, "Bahrain Grand Prix", "2021-03-28"),
                            race(2021, 2, "Monaco Grand Prix", "2021-05-23", "monaco")]
        self.results[2021] = [(1, result("fangio", 5, 1, "25", team="mercedes")),
                              (1, result("farina", 33, 2, "18"))]
        self.sprint[2021] = [(1, result("farina", 33, 1, "3"))]
        self.qualifying[2021] = [
            (1, {"number": "5", "position": "1", "Driver": {"driverId": "fangio"},
                 "Constructor": {"constructorId": "mercedes"},
                 "Q1": "1:31.2", "Q2": "1:30.4", "Q3": "1:28.9"}),
            (1, {"number": "33", "position": "16", "Driver": {"driverId": "farina"},
                 "Constructor": {"constructorId": "ferrari"}, "Q1": "1:32.0", "Q2": ""}),
        ]
        self.driverStandings[2021] = [
            (1, standing(1, "25", "1", Driver={"driverId": "fangio"})),
            (1, standing("D", "21", Driver={"driverId": "farina"})),
        ]
        self.constructorStandings[2021] = [
            (1, standing(1, "25", "1", Constructor={"constructorId": "mercedes"})),
        ]
        self.pitstops[2021, 1] = [
            {"driverId": "fangio", "stop": "1", "lap": "14", "time": "18:22:05",
             "duration": "22.987"},
            {"driverId": "fangio", "stop": "2", "lap": "30", "time": "18:49:11",
             "duration": "21:34.567"},
            {"driverId": "farina", "stop": "1", "lap": "15"},
        ]

    def rows(self, path):
        circuits = [{"circuitId": "galvez", "circuitName": "Autodromo Galvez",
                     "Location": {"locality": "Buenos Aires", "country": "Argentina",
                                  "lat": "-34.6943", "long": "-58.4593"}},
                    {"circuitId": "monaco", "circuitName": "Circuit de Monaco",
                     "Location": {}}]
        teams = [{"constructorId": "ferrari", "name": "Ferrari"},
                 {"constructorId": "mercedes", "name": "Mercedes"}]
        lists = {
            "seasons": [{"season": str(year)} for year in self.races],
            "circuits": circuits, "constructors": teams, "drivers": self.drivers,
        }
        name = path.removeprefix("/ergast/f1/").removesuffix(".json")
        if name in lists:
            return name, lists[name]
        year, *middle, kind = name.split("/")
        if kind == "pitstops":
            return kind, self.pitstops[int(year), int(middle[0])]
        return kind, getattr(self, kind).get(int(year), [])

    def __call__(self, request):
        self.requests.append(request)
        if self.failures:
            return self.failures.pop(0)

        kind, rows = self.rows(request.url.path)
        offset = int(request.url.params["offset"])
        # The calendar is always read in one request, as with the real server.
        size = 100 if kind == "races" else self.page_size
        page = rows[offset:offset + size]

        rows_key = {
            "results": "Results", "sprint": "SprintResults",
            "qualifying": "QualifyingResults", "pitstops": "PitStops",
            "driverStandings": "DriverStandings",
            "constructorStandings": "ConstructorStandings",
        }.get(kind)
        if kind == "pitstops":
            page = [{"round": "1", rows_key: page}] if page else []
        elif rows_key:
            grouped = {}
            for round_number, item in page:
                grouped.setdefault(round_number, []).append(item)
            page = [{"round": str(n), rows_key: items} for n, items in grouped.items()]

        table = {
            "seasons": {"SeasonTable": {"Seasons": page}},
            "circuits": {"CircuitTable": {"Circuits": page}},
            "constructors": {"ConstructorTable": {"Constructors": page}},
            "drivers": {"DriverTable": {"Drivers": page}},
            "driverStandings": {"StandingsTable": {"StandingsLists": page}},
            "constructorStandings": {"StandingsTable": {"StandingsLists": page}},
        }.get(kind, {"RaceTable": {"Races": page}})
        return httpx.Response(200, json={"MRData": {
            "total": str(len(rows)), "limit": str(size), **table}})


@pytest.fixture
def jolpica():
    return FakeJolpica()


@pytest.fixture
def run_import(database_session, jolpica):
    def run(first=1955, last=1956, only=None, **client_options):
        client = JolpicaClient(httpx.MockTransport(jolpica), **client_options)
        asyncio.run(import_seasons(
            database_session, client, first, last, only or list(IMPORTERS)))
        database_session.expire_all()

    return run


def count(session, model):
    return session.scalar(select(func.count()).select_from(model))


def last_run(session, dataset="results"):
    return session.scalars(
        select(ImportRun)
        .where(ImportRun.dataset == dataset)
        .order_by(ImportRun.id.desc())
    ).first()


def test_import_saves_seasons_races_and_results(database_session, run_import):
    run_import()

    assert count(database_session, Race) == 3
    assert count(database_session, RaceResult) == 5

    argentina = database_session.scalar(select(Race).where(Race.race_date == date(1956, 1, 22)))
    assert argentina.race_time == time(13, 0)
    assert argentina.circuit.latitude == -34.6943
    assert argentina.results[0].fastest_lap_speed == Decimal("133.736")
    assert argentina.season.last_imported_at is not None

    farina = database_session.scalar(select(Driver).where(Driver.driver_ref == "farina"))
    assert farina.date_of_birth == date(1906, 10, 30)
    assert {r.points for r in farina.race_results} == {Decimal("2"), Decimal("1.33")}

    run = last_run(database_session)
    assert (run.status, run.rows_saved) == ("succeeded", 5)
    assert (run.first_year, run.last_year) == (1955, 1956)
    assert run.finished_at is not None


def test_importing_twice_changes_nothing(database_session, run_import):
    run_import()
    race_ids = set(database_session.scalars(select(Race.id)))
    run_import()

    assert set(database_session.scalars(select(Race.id))) == race_ids
    assert count(database_session, RaceResult) == 5
    assert count(database_session, Driver) == 3


def test_corrections_replace_old_data(database_session, run_import, jolpica):
    run_import()
    jolpica.drivers[1]["nationality"] = "French"
    jolpica.results[1955][1] = (1, result("farina", 12, 4, "0"))
    del jolpica.results[1955][2]      # a withdrawn result
    del jolpica.races[1955][1]        # a cancelled race...
    del jolpica.results[1955][-1]     # ...and its result
    run_import(1955, 1955)

    season_1955 = database_session.scalar(select(Season).where(Season.year == 1955))
    assert [r.name for r in season_1955.races] == ["Argentine Grand Prix"]
    positions = {r.driver.driver_ref: r.finishing_position
                 for r in season_1955.races[0].results}
    assert positions == {"fangio": 1, "farina": 4}
    trintignant = database_session.scalar(
        select(Driver).where(Driver.driver_ref == "trintignant"))
    assert trintignant.nationality == "French"
    # 1956 was not part of this import.
    assert count(database_session, RaceResult) == 3


def test_failed_season_is_undone_and_recorded(database_session, run_import, jolpica):
    jolpica.results[1956][0][1]["points"] = "not a number"

    with pytest.raises(ValueError):
        run_import()

    assert set(database_session.scalars(select(Race.race_date))) == {
        date(1955, 1, 16), date(1955, 5, 22),
    }
    assert count(database_session, RaceResult) == 4
    run = last_run(database_session)
    assert (run.status, run.rows_saved) == ("failed", 4)
    assert "points" in run.error


@pytest.mark.parametrize("missing", ["races", "results"])
def test_empty_answer_never_deletes_saved_data(
    database_session, run_import, jolpica, missing
):
    run_import()
    getattr(jolpica, missing)[1955] = []

    with pytest.raises(SuspiciousDataError):
        run_import(1955, 1955)

    assert count(database_session, RaceResult) == 5


def test_season_without_results_yet_is_accepted(database_session, run_import, jolpica):
    jolpica.results[1956] = []
    run_import()
    assert count(database_session, Race) == 3


def test_driver_without_a_car_number(database_session, run_import, jolpica):
    """Jolpica sends the text "None", as for Bordeu, who withdrew in 1961."""

    withdrawn = result("trintignant", None, 28, "0", status="Withdrew")
    jolpica.results[1956].append((1, withdrawn))
    run_import()
    run_import()  # the missing number must not create a second row

    saved = database_session.scalars(
        select(RaceResult).where(RaceResult.status == "Withdrew")).all()
    assert [r.car_number for r in saved] == [None]


def test_unknown_season_is_refused(run_import):
    with pytest.raises(SuspiciousDataError, match="no races for 1957"):
        run_import(1957, 1957)


def test_waits_and_retries_when_the_provider_is_busy(database_session, run_import, jolpica):
    jolpica.failures = [httpx.Response(429), httpx.Response(503)]
    run_import(retry_delays=(0, 0))

    assert last_run(database_session).status == "succeeded"
    assert all(r.headers["User-Agent"] == JolpicaClient.HEADERS["User-Agent"]
               for r in jolpica.requests)


def test_gives_up_after_the_last_retry(run_import, jolpica):
    jolpica.failures = [httpx.Response(429)] * 3

    with pytest.raises(httpx.HTTPStatusError):
        run_import(retry_delays=(0, 0))

    assert len(jolpica.requests) == 3


def test_permanent_errors_are_not_retried(run_import, jolpica):
    jolpica.failures = [httpx.Response(404)]

    with pytest.raises(httpx.HTTPStatusError):
        run_import(retry_delays=(0, 0))

    assert len(jolpica.requests) == 1


def test_api_shows_when_a_season_was_imported(api_client, run_import):
    run_import()
    season = api_client.get("/api/v1/seasons/1955").json()["data"]
    assert season["last_imported_at"] is not None


# Sprints, qualifying, standings and pit stops

def test_modern_season_has_every_kind_of_data(database_session, run_import, jolpica):
    jolpica.add_modern_season()
    run_import(2021, 2021)

    sprint = database_session.scalars(select(SprintResult)).one()
    assert (sprint.driver.driver_ref, sprint.points) == ("farina", Decimal("3"))
    # A sprint win must never be counted as a Grand Prix win.
    assert count(database_session, RaceResult) == 2

    pole, slower = database_session.scalars(
        select(QualifyingResult).order_by(QualifyingResult.position)).all()
    assert (pole.driver.driver_ref, pole.q3_time) == ("fangio", "1:28.9")
    assert (slower.q1_time, slower.q2_time, slower.q3_time) == ("1:32.0", None, None)

    stops = database_session.scalars(
        select(PitStop).order_by(PitStop.driver_id, PitStop.stop_number)).all()
    durations = {(s.driver.driver_ref, s.stop_number): s.duration_seconds for s in stops}
    assert durations == {
        ("fangio", 1): Decimal("22.987"),
        ("fangio", 2): Decimal("1294.567"),  # a red flag, written as minutes
        ("farina", 1): None,
    }

    datasets = set(database_session.scalars(select(ImportRun.dataset)))
    assert datasets == {
        "results", "sprints", "qualifying", "standings", "pit-stops",
    }


def test_standings_keep_unranked_entries(database_session, run_import, jolpica):
    jolpica.add_modern_season()
    run_import(2021, 2021)

    standings = {s.driver.driver_ref: s
                 for s in database_session.scalars(select(DriverStanding))}
    champion, disqualified = standings["fangio"], standings["farina"]
    assert (champion.position, champion.points, champion.round) == (1, Decimal("25"), 1)
    assert champion.constructor.constructor_ref == "mercedes"
    assert (disqualified.position, disqualified.position_text) == (None, "D")
    assert database_session.scalars(select(ConstructorStanding)).one().wins == 1


def test_standings_show_the_team_of_the_last_race(database_session, run_import, jolpica):
    """Like Russell in 2020: one race for another team, then back again."""

    jolpica.add_modern_season()
    jolpica.races[2021].append(race(2021, 3, "Baku Grand Prix", "2021-06-06"))
    jolpica.results[2021] = [
        (1, result("fangio", 5, 1, "25", team="ferrari")),
        (2, result("fangio", 5, 1, "25", team="mercedes")),
        (3, result("fangio", 5, 1, "25", team="ferrari")),
    ]
    run_import(2021, 2021, only=["results", "standings"])

    champion = database_session.scalars(
        select(DriverStanding).where(DriverStanding.position == 1)).one()
    assert champion.constructor.constructor_ref == "ferrari"


def test_only_missing_pit_stops_are_requested(run_import, jolpica):
    jolpica.add_modern_season()
    run_import(2021, 2021)
    asked = [r.url.path for r in jolpica.requests if "pitstops" in r.url.path]
    assert set(asked) == {"/ergast/f1/2021/1/pitstops.json"}  # round 2 has no results

    jolpica.requests.clear()
    run_import(2021, 2021)
    assert not [r for r in jolpica.requests if "pitstops" in r.url.path]


def test_one_kind_of_data_can_be_imported_alone(database_session, run_import, jolpica):
    jolpica.add_modern_season()
    run_import(2021, 2021, only=["results"])
    assert count(database_session, QualifyingResult) == 0

    run_import(2021, 2021, only=["qualifying"])
    assert count(database_session, QualifyingResult) == 2
    assert count(database_session, DriverStanding) == 0


def test_other_data_needs_the_results_first(run_import, jolpica):
    jolpica.add_modern_season()
    with pytest.raises(ValueError, match="Import the results of 2021"):
        run_import(2021, 2021, only=["sprints"])


def test_cancelled_race_takes_its_data_with_it(database_session, run_import, jolpica):
    jolpica.add_modern_season()
    run_import(2021, 2021)
    # Round 1 disappears from the calendar; only round 2 is left, now raced.
    del jolpica.races[2021][0]
    jolpica.results[2021] = [(2, result("fangio", 5, 1, "25", team="mercedes"))]
    run_import(2021, 2021, only=["results"])

    assert count(database_session, Race) == 1
    for model in (SprintResult, QualifyingResult, PitStop):
        assert count(database_session, model) == 0


def test_without_years_the_newest_season_is_imported(database_session, run_import, jolpica):
    jolpica.add_modern_season()
    run_import(None, None)
    imported = select(Season.year).where(Season.last_imported_at.is_not(None))
    assert set(database_session.scalars(imported)) == {2021}


@pytest.mark.parametrize("text, expected", [
    ("23.425", Decimal("23.425")),
    ("1:02.5", Decimal("62.5")),
    ("1:00:01.5", Decimal("3601.5")),
    ("", None),
    (None, None),
])
def test_pit_stop_durations(text, expected):
    assert seconds(text) == expected
