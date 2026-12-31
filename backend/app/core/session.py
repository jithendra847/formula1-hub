from collections.abc import Generator
from typing import Annotated

from fastapi import Depends
from sqlalchemy.orm import Session

from app.core.database import DatabaseSessionFactory


def get_database_session() -> Generator[Session, None, None]:
    """Provide one database session per API request.

    Closing the session also rolls back anything that was not committed,
    so a failed request never leaves half-saved data behind.
    """

    with DatabaseSessionFactory() as database_session:
        yield database_session


# Routes declare `database_session: DatabaseSession` to receive a session.
DatabaseSession = Annotated[Session, Depends(get_database_session)]
