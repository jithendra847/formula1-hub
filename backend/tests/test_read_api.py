"""Test the endpoints that read F1 data from PostgreSQL."""

from datetime import date, time
from decimal import Decimal

import pytest
from sqlalchemy import event

from app.models import (
    Circuit,
    Constructor,
    ConstructorStanding,
    Driver,
    DriverStanding,
    PitStop,
    QualifyingResult,
    Race,
    RaceResult,
    Season,
    SprintResult,
)

API = "/api/v1"


@pytest.fixture(autouse=True)
def f1_data(database_session):
    """Real podiums from three races in 2020 and 2021."""

    seasons = {year: Season(year=year) for year in (2020, 2021)}
    yas_marina = Circuit(circuit_ref="yas_marina", name="Yas Marina Circuit",
                         location="Abu Dhabi", country="UAE")
    spa = Circuit(circuit_ref="spa", name="Circuit de Spa-Francorchamps",
                  location="Spa", country="Belgium")
    teams = {
        ref: Constructor(constructor_ref=ref, name=name, nationality=nationality)
        for ref, name, nationality in (
            ("mercedes", "Mercedes", "German"),
            ("red_bull", "Red Bull", "Austrian"),
            ("williams", "Williams", "British"),
        )
    }
    drivers = {
        ref: Driver(driver_ref=ref, code=code, forename=forename, surname=surname,
                    nationality=nationality, date_of_birth=born)
        for ref, code, forename, surname, nationality, born in (
            ("hamilton", "HAM", "Lewis", "Hamilton", "British", date(1985, 1, 7)),
            ("max_verstappen", "VER", "Max", "Verstappen", "Dutch", date(1997, 9, 30)),
            ("bottas", "BOT", "Valtteri", "Bottas", "Finnish", date(1989, 8, 28)),
            ("russell", "RUS", "George", "Russell", "British", date(1998, 2, 15)),
            ("farina", None, "Nino", "Farina", "Italian", None),
        )
    }
    races = (
        (2020, 17, "Abu Dhabi Grand Prix", yas_marina, date(2020, 12, 13), (
            ("max_verstappen", "red_bull", 33, "25"),
            ("bottas", "mercedes", 77, "18"),
            ("hamilton", "mercedes", 44, "15"))),
        # Half points: the race was stopped after a few laps in heavy rain.
        (2021, 12, "Belgian Grand Prix", spa, date(2021, 8, 29), (
            ("max_verstappen", "red_bull", 33, "12.5"),
            ("russell", "williams", 63, "9"),
            ("hamilton", "mercedes", 44, "7.5"))),
        (2021, 22, "Abu Dhabi Grand Prix", yas_marina, date(2021, 12, 12), (
            ("max_verstappen", "red_bull", 33, "26"),
            ("hamilton", "mercedes", 44, "18"))),
    )
    for year, round_number, name, circuit, race_date, results in races:
        race = Race(season=seasons[year], circuit=circuit, round=round_number,
                    name=name, race_date=race_date)
        race.results = [
            RaceResult(driver=drivers[driver], constructor=teams[team],
                       car_number=number, finishing_position=position,
                       points=Decimal(points))
            for position, (driver, team, number, points) in enumerate(results, 1)
        ]
        database_session.add(race)

    database_session.add(drivers["farina"])
    database_session.flush()
    # Forget the objects above, so every test really reads from PostgreSQL.
    database_session.expunge_all()


def get(client, path, status=200, **parameters):
    response = client.get(API + path, params=parameters)
    assert response.status_code == status, response.text
    return response.json()


def values(body, key):
    return [item[key] for item in body["data"]]


def race_id(client, year, round_number):
    races = get(client, f"/seasons/{year}/races")["data"]
    return next(race["id"] for race in races if race["round"] == round_number)


# Drivers

def test_drivers_are_sorted_by_surname(api_client):
    body = get(api_client, "/drivers")

    assert values(body, "surname") == [
        "Bottas", "Farina", "Hamilton", "Russell", "Verstappen",
    ]
    assert body["pagination"] == {
        "page": 1, "page_size": 20, "total_items": 5, "total_pages": 1,
    }


@pytest.mark.parametrize("search, expected", [
    ("hamil", ["hamilton"]),
    ("LEWIS HAMILTON", ["hamilton"]),
    ("nobody", []),
    ("%", []),  # a wildcard in SQL, but ordinary text to a user
])
def test_driver_search(api_client, search, expected):
    assert values(get(api_client, "/drivers", search=search), "driver_ref") == expected


def test_driver_filter_and_sort(api_client):
    british = get(api_client, "/drivers", nationality="british",
                  sort_by="date_of_birth", order="desc")
    assert values(british, "driver_ref") == ["russell", "hamilton"]


@pytest.mark.parametrize("order", ["asc", "desc"])
def test_missing_dates_are_sorted_last(api_client, order):
    body = get(api_client, "/drivers", sort_by="date_of_birth", order=order)
    assert values(body, "driver_ref")[-1] == "farina"


def test_pages_cover_every_driver_once(api_client):
    pages = [get(api_client, "/drivers", page=n, page_size=2) for n in (1, 2, 3, 4)]
    drivers = [ref for page in pages for ref in values(page, "driver_ref")]

    assert [len(page["data"]) for page in pages] == [2, 2, 1, 0]
    assert len(set(drivers)) == len(drivers) == 5
    assert pages[0]["pagination"]["total_pages"] == 3


def test_get_driver(api_client):
    driver = get(api_client, "/drivers/hamilton")["data"]
    assert driver["surname"] == "Hamilton"
    assert driver["date_of_birth"] == "1985-01-07"


# Constructors and circuits

def test_constructors(api_client):
    assert values(get(api_client, "/constructors"), "name") == [
        "Mercedes", "Red Bull", "Williams",
    ]
    assert values(get(api_client, "/constructors", search="bull"), "name") == ["Red Bull"]
    assert values(get(api_client, "/constructors", nationality="German"), "name") == ["Mercedes"]
    assert get(api_client, "/constructors/williams")["data"]["name"] == "Williams"


def test_circuits(api_client):
    assert values(get(api_client, "/circuits", search="abu dhabi"), "circuit_ref") == ["yas_marina"]
    assert values(get(api_client, "/circuits", country="belgium"), "circuit_ref") == ["spa"]
    assert get(api_client, "/circuits/spa")["data"]["country"] == "Belgium"


# Seasons and races

def test_seasons(api_client):
    assert values(get(api_client, "/seasons"), "year") == [2021, 2020]
    assert values(get(api_client, "/seasons", order="asc"), "year") == [2020, 2021]
    assert get(api_client, "/seasons/2021")["data"]["year"] == 2021


def test_season_races_are_in_calendar_order(api_client):
    body = get(api_client, "/seasons/2021/races")

    assert values(body, "round") == [12, 22]
    assert body["data"][0]["circuit"]["country"] == "Belgium"
    assert body["data"][0]["year"] == 2021


def test_race_filters(api_client):
    at_yas_marina = get(api_client, "/races", circuit="yas_marina")
    assert values(at_yas_marina, "year") == [2021, 2020]

    in_2020 = get(api_client, "/races", circuit="yas_marina", year=2020)
    assert values(in_2020, "round") == [17]


def test_race_and_its_results(api_client):
    belgium = race_id(api_client, 2021, 12)
    assert get(api_client, f"/races/{belgium}")["data"]["name"] == "Belgian Grand Prix"

    results = get(api_client, f"/races/{belgium}/results")["data"]
    assert [
        (r["finishing_position"], r["driver"]["code"], r["constructor"]["name"], r["points"])
        for r in results
    ] == [
        (1, "VER", "Red Bull", 12.5),
        (2, "RUS", "Williams", 9.0),
        (3, "HAM", "Mercedes", 7.5),
    ]


# Results

def test_results_filters(api_client):
    hamilton = get(api_client, "/results", driver="hamilton")
    assert values(hamilton, "finishing_position") == [2, 3, 3]
    assert hamilton["data"][0]["race"]["race_date"] == "2021-12-12"

    in_2021 = get(api_client, "/results", driver="hamilton", year=2021)
    assert values(in_2021, "points") == [18.0, 7.5]

    mercedes_2020 = get(api_client, "/results", constructor="mercedes", year=2020)
    assert [r["driver"]["code"] for r in mercedes_2020["data"]] == ["BOT", "HAM"]

    winners = get(api_client, "/results", year=2021, position=1)["data"]
    assert [(r["race"]["round"], r["driver"]["code"]) for r in winners] == [
        (22, "VER"), (12, "VER"),
    ]


def test_result_list_does_not_query_once_per_row(api_client, database_session):
    queries = []
    connection = database_session.connection()

    def record(conn, cursor, statement, *rest):
        if statement.startswith("SELECT"):
            queries.append(statement)

    event.listen(connection, "before_cursor_execute", record)
    body = get(api_client, "/results")
    event.remove(connection, "before_cursor_execute", record)

    assert len(body["data"]) == 8
    assert len(queries) == 2  # one to count, one to load the page


# Standings, qualifying, sprints and pit stops

@pytest.fixture
def season_2021(database_session):
    """More data for the 2021 season. The race weekend is the Belgian one."""

    season = database_session.query(Season).filter_by(year=2021).one()
    race = database_session.query(Race).filter_by(round=12).one()
    drivers = {d.driver_ref: d for d in database_session.query(Driver)}
    teams = {t.constructor_ref: t for t in database_session.query(Constructor)}
    verstappen, hamilton = drivers["max_verstappen"], drivers["hamilton"]
    red_bull, mercedes = teams["red_bull"], teams["mercedes"]

    database_session.add_all([
        # Unranked on purpose, to test that such entries come last.
        DriverStanding(season_id=season.id, driver=drivers["farina"], round=22,
                       position=None, position_text="D", points=500, wins=0),
        DriverStanding(season_id=season.id, driver=hamilton, constructor=mercedes,
                       round=22, position=2, position_text="2",
                       points=Decimal("387.5"), wins=8),
        DriverStanding(season_id=season.id, driver=verstappen, constructor=red_bull,
                       round=22, position=1, position_text="1",
                       points=Decimal("395.5"), wins=10),
        ConstructorStanding(season_id=season.id, constructor=mercedes, round=22,
                            position=1, position_text="1",
                            points=Decimal("613.5"), wins=9),
        QualifyingResult(race=race, driver=hamilton, constructor=mercedes,
                         position=3, q1_time="2:01.552"),
        QualifyingResult(race=race, driver=verstappen, constructor=red_bull,
                         position=1, q1_time="1:58.717", q3_time="1:59.765"),
        SprintResult(race=race, driver=verstappen, constructor=red_bull,
                     finishing_position=1, points=Decimal("3")),
        PitStop(race_id=race.id, driver=hamilton, stop_number=1, lap=20,
                duration_seconds=Decimal("22.987")),
        PitStop(race_id=race.id, driver=verstappen, stop_number=1, lap=8,
                local_time=time(15, 20), duration_seconds=None),
    ])
    database_session.flush()
    database_session.expunge_all()


@pytest.mark.parametrize("season", ["2021", "current"])
def test_driver_standings(api_client, season_2021, season):
    standings = get(api_client, f"/standings/{season}/drivers")["data"]

    assert [(s["position"], s["driver"]["surname"], s["points"]) for s in standings] == [
        (1, "Verstappen", 395.5), (2, "Hamilton", 387.5), (None, "Farina", 500.0),
    ]
    assert standings[0]["constructor"]["name"] == "Red Bull"
    assert standings[0]["round"] == 22
    assert standings[2]["constructor"] is None


def test_constructor_standings(api_client, season_2021):
    [mercedes] = get(api_client, "/standings/2021/constructors")["data"]
    assert (mercedes["constructor"]["name"], mercedes["points"]) == ("Mercedes", 613.5)
    # A season without this championship is not an error.
    assert get(api_client, "/standings/2020/constructors")["data"] == []


def test_race_weekend_details(api_client, season_2021):
    race = f"/races/{race_id(api_client, 2021, 12)}"

    qualifying = get(api_client, f"{race}/qualifying")["data"]
    assert [(q["position"], q["driver"]["code"], q["q3_time"]) for q in qualifying] == [
        (1, "VER", "1:59.765"), (3, "HAM", None),
    ]
    [sprint] = get(api_client, f"{race}/sprint")["data"]
    assert (sprint["driver"]["code"], sprint["points"]) == ("VER", 3.0)

    stops = get(api_client, f"{race}/pit-stops")["data"]
    assert [(s["lap"], s["duration_seconds"]) for s in stops] == [(8, None), (20, 22.987)]


def test_race_without_these_details_returns_empty_lists(api_client):
    race = f"/races/{race_id(api_client, 2020, 17)}"
    for detail in ("qualifying", "sprint", "pit-stops"):
        assert get(api_client, f"{race}/{detail}")["data"] == []


# Errors

@pytest.mark.parametrize("path", [
    "/drivers/nobody",
    "/constructors/nobody",
    "/circuits/nowhere",
    "/seasons/1999",
    "/seasons/1999/races",
    "/races/2147483647",
    "/races/2147483647/results",
    "/races/2147483647/qualifying",
    "/races/2147483647/sprint",
    "/races/2147483647/pit-stops",
    "/standings/1999/drivers",
    "/standings/current/drivers",  # nothing imported yet
])
def test_missing_records_return_404(api_client, path):
    assert "was not found" in get(api_client, path, status=404)["detail"]


@pytest.mark.parametrize("path, parameters", [
    ("/drivers", {"page": 0}),
    ("/drivers", {"page_size": 101}),
    ("/drivers", {"page": 10**30}),
    ("/drivers", {"sort_by": "password"}),
    ("/drivers", {"search": ""}),
    ("/drivers", {"search": "a\x00b"}),
    ("/drivers/a%00b", {}),
    ("/races/0", {}),
    ("/races/99999999999999999999", {}),
    ("/races", {"year": 1949}),
    ("/seasons/abcd", {}),
    ("/standings/next/drivers", {}),
    ("/results", {"position": 0}),
])
def test_invalid_requests_return_422(api_client, path, parameters):
    get(api_client, path, status=422, **parameters)
