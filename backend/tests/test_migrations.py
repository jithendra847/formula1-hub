from alembic import command
from sqlalchemy import inspect

from tests.alembic_helper import run_alembic

EXPECTED_TABLES = {
    "circuits",
    "constructor_standings",
    "constructors",
    "driver_standings",
    "drivers",
    "import_runs",
    "pit_stops",
    "qualifying_results",
    "race_results",
    "races",
    "seasons",
    "sprint_results",
}


def table_names(engine) -> set[str]:
    return set(inspect(engine).get_table_names())


def test_migrations_create_every_table(test_engine):
    assert EXPECTED_TABLES <= table_names(test_engine)


def test_migrations_match_the_models(test_engine):
    """Fails when a model changes but nobody created a migration for it."""

    run_alembic(test_engine, command.check)


def test_migrations_can_be_undone_and_reapplied(test_engine):
    run_alembic(test_engine, command.downgrade, "base")
    assert not EXPECTED_TABLES & table_names(test_engine)

    run_alembic(test_engine, command.upgrade, "head")
    assert EXPECTED_TABLES <= table_names(test_engine)
