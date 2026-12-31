"""Shared fixtures. Database tests use a temporary PostgreSQL database."""

from collections.abc import Generator

import pytest
from alembic import command
from fastapi.testclient import TestClient
from sqlalchemy import Engine, create_engine, make_url, text
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.limits import openf1_limit, request_limit
from app.core.session import get_database_session
from app.main import app
from tests.alembic_helper import run_alembic

TEST_DATABASE = "f1_hub_test"


@pytest.fixture(autouse=True)
def new_minute():
    """All tests send requests from the same address, so each one starts at zero."""

    request_limit.requests.clear()
    openf1_limit.requests.clear()


@pytest.fixture(scope="session")
def test_engine() -> Generator[Engine, None, None]:
    """Create an empty test database, migrate it, and drop it at the end.

    The development database is only used to send CREATE and DROP DATABASE.
    """

    server = create_engine(settings.DATABASE_URL, isolation_level="AUTOCOMMIT")
    drop_database = text(f"DROP DATABASE IF EXISTS {TEST_DATABASE} WITH (FORCE)")

    with server.connect() as connection:
        connection.execute(drop_database)
        connection.execute(text(f"CREATE DATABASE {TEST_DATABASE}"))

    engine = create_engine(
        make_url(settings.DATABASE_URL).set(database=TEST_DATABASE)
    )

    try:
        run_alembic(engine, command.upgrade, "head")
        yield engine
    finally:
        engine.dispose()
        with server.connect() as connection:
            connection.execute(drop_database)
        server.dispose()


@pytest.fixture
def database_session(test_engine: Engine) -> Generator[Session, None, None]:
    """Provide a session whose changes are undone after each test."""

    with test_engine.connect() as connection:
        transaction = connection.begin()

        with Session(
            bind=connection,
            join_transaction_mode="create_savepoint",
        ) as session:
            yield session

        transaction.rollback()


@pytest.fixture
def api_client(database_session: Session) -> Generator[TestClient, None, None]:
    """Provide an API client whose routes read from the test database."""

    app.dependency_overrides[get_database_session] = lambda: database_session
    yield TestClient(app)
    app.dependency_overrides.clear()
