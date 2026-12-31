"""The website's PostgreSQL user can read everything and change nothing."""

from pathlib import Path

import pytest
from sqlalchemy import inspect, text
from sqlalchemy.exc import ProgrammingError

SCRIPT = Path(__file__).resolve().parents[1] / "migrations" / "read_only_user.sql"


@pytest.fixture
def reader_session(database_session):
    """A session of the new user. The user disappears after the test."""

    # Users belong to the whole server, so the test needs a name of its own.
    script = SCRIPT.read_text("utf-8").replace("f1_hub_reader", "f1_hub_test_reader")
    database_session.execute(text(script))
    database_session.execute(text("CREATE TABLE added_later (id integer)"))
    database_session.execute(text("SET LOCAL ROLE f1_hub_test_reader"))
    return database_session


def test_the_user_can_only_read(reader_session):
    tables = inspect(reader_session.connection()).get_table_names()
    assert "races" in tables and "added_later" in tables

    for table in tables:
        can_read, can_change = reader_session.execute(
            text(
                "SELECT has_table_privilege(:table, 'SELECT'),"
                " has_table_privilege(:table, 'INSERT, UPDATE, DELETE, TRUNCATE')"
            ),
            {"table": table},
        ).one()
        assert can_read, table
        assert not can_change, table


@pytest.mark.parametrize("statement", [
    "INSERT INTO seasons (year) VALUES (2030)",
    "UPDATE seasons SET year = 2030",
    "DELETE FROM seasons",
    "DROP TABLE seasons",
    "CREATE TABLE extra (id integer)",
])
def test_postgresql_refuses_changes(reader_session, statement):
    with pytest.raises(ProgrammingError, match="permission denied|must be owner"):
        reader_session.execute(text(statement))


@pytest.mark.parametrize("address", [
    "/health/database",
    "/seasons",
    "/races",
    "/results",
    "/drivers?search=perez",
    "/constructors",
    "/circuits",
    "/filters",
    "/schedule/next-race",
    "/history/champions",
    "/history/records/drivers",
])
def test_the_api_works_with_this_user(reader_session, api_client, address):
    assert api_client.get(f"/api/v1{address}").status_code == 200
