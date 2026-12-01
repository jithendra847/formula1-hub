from collections.abc import Generator

from app.core.database import DatabaseSessionFactory


def get_database_session() -> Generator:
    """Provide one database session per API request."""

    database_session = DatabaseSessionFactory()

    try:
        yield database_session
    finally:
        database_session.close()
