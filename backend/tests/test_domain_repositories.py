from app.models.circuit import Circuit
from app.models.race import Race
from app.models.result import RaceResult
from app.models.season import Season
from app.models.team import Constructor
from app.repositories import (
    CircuitRepository,
    ConstructorRepository,
    RaceRepository,
    RaceResultRepository,
    SeasonRepository,
)


def test_constructor_repository():
    repository = ConstructorRepository(database_session=None)
    assert repository.model is Constructor
    assert callable(repository.get_by_reference)


def test_season_repository():
    repository = SeasonRepository(database_session=None)
    assert repository.model is Season
    assert callable(repository.get_by_year)


def test_circuit_repository():
    repository = CircuitRepository(database_session=None)
    assert repository.model is Circuit
    assert callable(repository.get_by_reference)
    assert callable(repository.get_by_country)


def test_race_repository():
    repository = RaceRepository(database_session=None)
    assert repository.model is Race
    assert callable(repository.get_by_season)


def test_race_result_repository():
    repository = RaceResultRepository(database_session=None)
    assert repository.model is RaceResult
    assert callable(repository.get_by_race)
