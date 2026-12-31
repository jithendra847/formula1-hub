import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.exc import ProgrammingError
from sqlalchemy.orm import Session

from app.core.session import get_database_session
from app.main import app

HEALTH_URL = "/api/v1/health/database"


@pytest.fixture
def client():
    yield TestClient(app)
    app.dependency_overrides.clear()


def test_reports_connected_database(client, database_session):
    app.dependency_overrides[get_database_session] = lambda: database_session

    response = client.get(HEALTH_URL)

    assert response.status_code == 200
    assert response.json() == {"status": "healthy", "database": "connected"}


def test_unreachable_database_returns_503(client):
    # Nothing listens on port 1, so this is a genuine connection failure.
    engine = create_engine(
        "postgresql+psycopg://someone:secret@127.0.0.1:1/missing",
        connect_args={"connect_timeout": 2},
    )

    def unreachable_session():
        with Session(engine) as session:
            yield session

    app.dependency_overrides[get_database_session] = unreachable_session

    response = client.get(HEALTH_URL)

    assert response.status_code == 503
    assert response.json() == {
        "detail": "The database is temporarily unavailable."
    }


def test_other_database_errors_hide_the_details(client):
    class BrokenSession:
        def execute(self, statement):
            raise ProgrammingError("SELECT secret_column", {}, Exception("boom"))

    app.dependency_overrides[get_database_session] = BrokenSession

    response = client.get(HEALTH_URL)

    assert response.status_code == 500
    assert "secret_column" not in response.text
