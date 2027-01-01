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
from app.services.career_service import count_results
from app.services.history_service import get_best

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
                       position_text=str(position), points=Decimal(points),
                       # Everyone started where they finished.
                       grid_position=position,
                       fastest_lap_rank=1 if driver == "hamilton" else 2)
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


@pytest.mark.parametrize("search", ["perez", "Pérez", "PEREZ", "sergio pe"])
def test_search_ignores_accents(api_client, database_session, search):
    database_session.add(Driver(driver_ref="perez", forename="Sergio", surname="Pérez"))
    database_session.flush()
    assert values(get(api_client, "/drivers", search=search), "driver_ref") == ["perez"]


def test_driver_filter_and_sort(api_client):
    british = get(api_client, "/drivers", nationality="british",
                  sort_by="date_of_birth", order="desc")
    assert values(british, "driver_ref") == ["russell", "hamilton"]


def test_drivers_of_one_nationality_are_sorted_by_name(api_client):
    body = get(api_client, "/drivers", sort_by="nationality")
    assert values(body, "surname") == [
        "Hamilton", "Russell", "Verstappen", "Bottas", "Farina",
    ]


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
    assert values(get(api_client, "/constructors", sort_by="nationality"), "nationality") == [
        "Austrian", "British", "German",
    ]
    assert get(api_client, "/constructors/williams")["data"]["name"] == "Williams"


def test_circuits(api_client):
    assert values(get(api_client, "/circuits", search="abu dhabi"), "circuit_ref") == ["yas_marina"]
    assert values(get(api_client, "/circuits", search="belgium"), "circuit_ref") == ["spa"]
    assert values(get(api_client, "/circuits", country="belgium"), "circuit_ref") == ["spa"]
    assert values(get(api_client, "/circuits", order="desc"), "circuit_ref") == ["yas_marina", "spa"]
    by_country = get(api_client, "/circuits", sort_by="country", order="desc")
    assert values(by_country, "country") == ["UAE", "Belgium"]
    assert get(api_client, "/circuits/spa")["data"]["country"] == "Belgium"


def test_filters_have_each_value_once(api_client, database_session):
    database_session.add(Driver(driver_ref="unknown", forename="A", surname="B"))
    database_session.flush()

    assert get(api_client, "/filters")["data"] == {
        "driver_nationalities": ["British", "Dutch", "Finnish", "Italian"],
        "constructor_nationalities": ["Austrian", "British", "German"],
        "circuit_countries": ["Belgium", "UAE"],
    }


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

    at_yas_marina = get(api_client, "/results", circuit="yas_marina", position=1)
    assert [r["race"]["year"] for r in at_yas_marina["data"]] == [2021, 2020]

    # The filters also work together.
    both = get(api_client, "/results", circuit="yas_marina", driver="hamilton", year=2021)
    assert values(both, "points") == [18.0]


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


def test_driver_career(api_client, season_2021):
    career = get(api_client, "/drivers/max_verstappen/career")["data"]

    assert (career["races"], career["wins"], career["podiums"]) == (3, 3, 3)
    assert (career["poles"], career["fastest_laps"], career["points"]) == (3, 0, 395.5)
    assert career["championship_years"] == [2021]
    [season] = career["seasons"]
    assert (season["year"], season["constructor"]["name"]) == (2021, "Red Bull")
    assert (season["position"], season["points"]) == (1, 395.5)


def test_constructor_career(api_client, season_2021):
    career = get(api_client, "/constructors/mercedes/career")["data"]

    # Bottas and Hamilton were both on the podium in Abu Dhabi in 2020.
    assert (career["races"], career["wins"], career["podiums"]) == (3, 0, 4)
    assert (career["poles"], career["fastest_laps"], career["points"]) == (0, 3, 613.5)
    assert career["championship_years"] == [2021]
    [season] = career["seasons"]
    assert (season["year"], season["position"], season["points"]) == (2021, 1, 613.5)


def test_a_shared_car_is_one_podium_for_the_team(api_client, database_session):
    race = database_session.query(Race).filter_by(round=12).one()
    russell = database_session.query(RaceResult).filter_by(
        race_id=race.id, finishing_position=2
    ).one()
    farina = database_session.query(Driver).filter_by(driver_ref="farina").one()
    database_session.add(RaceResult(
        race=race, driver=farina, constructor=russell.constructor, car_number=63,
        finishing_position=2, position_text="2", laps_completed=3,
    ))
    database_session.flush()

    career = get(api_client, "/constructors/williams/career")["data"]
    assert (career["races"], career["podiums"]) == (1, 1)


def test_leading_an_unfinished_season_is_not_a_title(
    api_client, database_session, season_2021
):
    race = database_session.query(Race).filter_by(round=22).one()
    race.round = 23  # the standings are from round 22
    database_session.flush()

    career = get(api_client, "/drivers/max_verstappen/career")["data"]
    assert career["championship_years"] == []


def test_career_counts_each_race_once(api_client, database_session):
    """Shared cars gave a driver two results. A withdrawal is not a race."""

    race = database_session.query(Race).filter_by(round=17).one()
    other_race = database_session.query(Race).filter_by(round=12).one()
    farina = database_session.query(Driver).filter_by(driver_ref="farina").one()
    team = database_session.query(Constructor).filter_by(name="Williams").one()
    for result_race, car_number, position, position_text, laps in (
        (race, 1, 2, "2", 50),
        (race, 2, 3, "3", 50),
        (other_race, 1, 4, "W", 0),
    ):
        database_session.add(RaceResult(
            race=result_race, driver=farina, constructor=team, car_number=car_number,
            finishing_position=position, position_text=position_text,
            laps_completed=laps,
        ))
    database_session.flush()

    career = get(api_client, "/drivers/farina/career")["data"]
    assert (career["races"], career["wins"], career["podiums"]) == (1, 0, 1)
    assert career["seasons"] == []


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


# Analytics

def test_driver_analytics(api_client, database_session, season_2021):
    grid = {"max_verstappen": 3, "hamilton": 0}  # 0 is a start from the pit lane
    for result in database_session.query(RaceResult):
        result.grid_position = grid.get(result.driver.driver_ref)
    database_session.flush()

    data = get(api_client, "/analytics/2021/drivers")["data"]
    verstappen, hamilton, farina = data["entries"]

    assert data["races"] == ["Belgian Grand Prix", "Abu Dhabi Grand Prix"]
    # 12.5 in the race and 3 in the sprint, then 26 in the last race.
    assert verstappen["points_by_round"] == [15.5, 41.5]
    assert verstappen["official_points"] == 395.5
    assert (verstappen["wins"], verstappen["podiums"]) == (10, 2)
    assert (verstappen["average_start"], verstappen["average_finish"]) == (3.0, 1.0)
    assert (hamilton["average_start"], hamilton["average_finish"]) == (None, None)
    assert farina["points_by_round"] == [0, 0]


def test_constructor_analytics(api_client, season_2021):
    [mercedes] = get(api_client, "/analytics/2021/constructors")["data"]["entries"]

    assert mercedes["driver"] is None
    assert mercedes["constructor"]["name"] == "Mercedes"
    assert mercedes["points_by_round"] == [7.5, 25.5]

    # There are no constructor standings in this season.
    assert get(api_client, "/analytics/2020/constructors")["data"]["entries"] == []


def test_podiums_of_one_race():
    # Two cars of a team, or one driver who shared two cars in the 1950s.
    results = [RaceResult(race_id=1, position_text=text) for text in ("2", "3", "R")]

    assert count_results(results, "constructors")["podiums"] == 2
    assert count_results(results, "drivers")["podiums"] == 1


# History

def test_champions(api_client, database_session, season_2021):
    assert get(api_client, "/history/champions")["data"] == [{
        "year": 2021,
        "driver": {"driver_ref": "max_verstappen", "code": "VER",
                   "forename": "Max", "surname": "Verstappen"},
        "driver_team": {"constructor_ref": "red_bull", "name": "Red Bull"},
        "constructor": {"constructor_ref": "mercedes", "name": "Mercedes"},
    }]

    # With one more race to go there is a leader, but no champion.
    season = database_session.query(Season).filter_by(year=2021).one()
    circuit = database_session.query(Circuit).first()
    database_session.add(Race(season=season, circuit=circuit, round=23,
                              name="Extra", race_date=date(2021, 12, 19)))
    database_session.flush()
    assert get(api_client, "/history/champions")["data"] == []
    assert get(api_client, "/history/records/drivers")["data"]["titles"] == []


def test_driver_records(api_client, season_2021):
    records = get(api_client, "/history/records/drivers")["data"]
    counts = {
        name: {x["driver"]["surname"]: x["count"] for x in rows}
        for name, rows in records.items()
    }

    everyone = {"Verstappen": 3, "Hamilton": 3, "Bottas": 1, "Russell": 1}
    assert counts == {
        "titles": {"Verstappen": 1},
        "wins": {"Verstappen": 3},
        "podiums": everyone,
        "races": everyone,
    }


def test_constructor_records(api_client, season_2021):
    records = get(api_client, "/history/records/constructors")["data"]
    counts = {
        name: {x["constructor"]["name"]: x["count"] for x in rows}
        for name, rows in records.items()
    }

    # In 2020 both Mercedes cars were on the podium.
    assert counts == {
        "titles": {"Mercedes": 1},
        "wins": {"Red Bull": 3},
        "podiums": {"Mercedes": 4, "Red Bull": 3, "Williams": 1},
        "races": {"Mercedes": 3, "Red Bull": 3, "Williams": 1},
    }


def test_season_trends(api_client, database_session):
    race = database_session.query(Race).filter_by(round=17).one()
    farina = database_session.query(Driver).filter_by(driver_ref="farina").one()
    team = database_session.query(Constructor).filter_by(name="Williams").one()
    # One car retired, and one was withdrawn before the race.
    for car_number, position_text in ((1, "R"), (2, "W")):
        database_session.add(RaceResult(
            race=race, driver=farina, constructor=team, car_number=car_number,
            position_text=position_text,
        ))
    database_session.flush()

    assert get(api_client, "/history/trends")["data"] == [
        {"year": 2020, "races": 1, "winners": 1, "starts": 4, "finishes": 3},
        {"year": 2021, "races": 2, "winners": 1, "starts": 5, "finishes": 5},
    ]


def test_records_include_everyone_level_with_tenth_place():
    # Driver 1 has three wins, drivers 2 to 12 have two, 13 has one and 14 none.
    everyone = [("driver 1", {"wins": 3})]
    for number in range(2, 13):
        everyone.append((f"driver {number}", {"wins": 2}))
    everyone.append(("driver 13", {"wins": 1}))
    everyone.append(("driver 14", {"wins": 0}))

    best = get_best("driver", everyone, "wins")

    assert best[0] == {"driver": "driver 1", "count": 3}
    assert len(best) == 12
    assert get_best("driver", everyone[-2:], "wins") == [
        {"driver": "driver 13", "count": 1}
    ]
    assert get_best("driver", [], "wins") == []


# Errors

@pytest.mark.parametrize("path", [
    "/drivers/nobody",
    "/constructors/nobody",
    "/circuits/nowhere",
    "/seasons/1999",
    "/seasons/1999/races",
    "/races/2147483647",
    "/drivers/nobody/career",
    "/constructors/nobody/career",
    "/races/2147483647/results",
    "/races/2147483647/qualifying",
    "/races/2147483647/sprint",
    "/races/2147483647/pit-stops",
    "/standings/1999/drivers",
    "/analytics/1999/drivers",
    "/standings/current/drivers",  # nothing imported yet
])
def test_missing_records_return_404(api_client, path):
    assert "was not found" in get(api_client, path, status=404)["detail"]


@pytest.mark.parametrize("path, parameters", [
    ("/drivers", {"page": 0}),
    ("/drivers", {"page_size": 101}),
    ("/drivers", {"page": 10**30}),
    ("/drivers", {"sort_by": "password"}),
    ("/constructors", {"sort_by": "id"}),
    ("/circuits", {"order": "up"}),
    ("/drivers", {"search": ""}),
    ("/drivers", {"search": "a\x00b"}),
    ("/drivers/a%00b", {}),
    ("/races/0", {}),
    ("/races/99999999999999999999", {}),
    ("/races", {"year": 1949}),
    ("/seasons/abcd", {}),
    ("/standings/next/drivers", {}),
    ("/analytics/2021/cars", {}),
    ("/results", {"position": 0}),
])
def test_invalid_requests_return_422(api_client, path, parameters):
    get(api_client, path, status=422, **parameters)
