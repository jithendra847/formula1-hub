"""Check that PostgreSQL accepts real F1 history and rejects bad data."""

from datetime import date
from decimal import Decimal

import pytest
from sqlalchemy.exc import IntegrityError

from app.models import Circuit, Constructor, Driver, Race, RaceResult, Season


@pytest.fixture
def argentina_1955(database_session):
    """A real race in which drivers swapped cars."""

    race = Race(
        season=Season(year=1955),
        circuit=Circuit(circuit_ref="galvez", name="Autodromo Juan y Oscar Galvez"),
        round=1,
        name="Argentine Grand Prix",
        race_date=date(1955, 1, 16),
    )
    database_session.add(race)
    database_session.flush()
    return race


@pytest.fixture
def farina():
    return Driver(
        driver_ref="farina",
        forename="Nino",
        surname="Farina",
        date_of_birth=date(1906, 10, 30),
    )


@pytest.fixture
def ferrari():
    return Constructor(constructor_ref="ferrari", name="Ferrari")


def test_two_drivers_can_share_a_code(database_session):
    database_session.add_all([
        Driver(driver_ref="vergne", code="VER", forename="Jean-Eric", surname="Vergne"),
        Driver(driver_ref="max_verstappen", code="VER", forename="Max", surname="Verstappen"),
    ])

    database_session.flush()


def test_driver_can_have_results_in_two_cars(
    database_session, argentina_1955, farina, ferrari
):
    database_session.add_all([
        RaceResult(race=argentina_1955, driver=farina, constructor=ferrari,
                   car_number=12, finishing_position=2, points=Decimal("2")),
        RaceResult(race=argentina_1955, driver=farina, constructor=ferrari,
                   car_number=10, finishing_position=3, points=Decimal("1.33")),
    ])
    database_session.flush()
    database_session.expire_all()

    points = {result.points for result in argentina_1955.results}
    assert points == {Decimal("2.00"), Decimal("1.33")}
    assert len(farina.race_results) == 2
    assert argentina_1955.season.year == 1955


@pytest.mark.parametrize("car_number", [12, None])
def test_same_result_cannot_be_saved_twice(
    database_session, argentina_1955, farina, ferrari, car_number
):
    for _ in range(2):
        database_session.add(
            RaceResult(race=argentina_1955, driver=farina,
                       constructor=ferrari, car_number=car_number)
        )

    with pytest.raises(IntegrityError, match="uq_race_driver_car_result"):
        database_session.flush()


def test_season_cannot_have_two_races_in_one_round(database_session, argentina_1955):
    database_session.add(
        Race(season=argentina_1955.season, circuit=argentina_1955.circuit,
             round=1, name="Duplicate", race_date=date(1955, 1, 17))
    )

    with pytest.raises(IntegrityError, match="uq_season_race_round"):
        database_session.flush()


def test_result_needs_an_existing_driver(database_session, argentina_1955, ferrari):
    database_session.add(ferrari)
    database_session.flush()
    database_session.add(
        RaceResult(race_id=argentina_1955.id, driver_id=999_999,
                   constructor_id=ferrari.id)
    )

    with pytest.raises(IntegrityError, match="driver_id"):
        database_session.flush()
