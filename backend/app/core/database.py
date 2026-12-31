from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.core.config import settings


class Base(DeclarativeBase):
    """Base class inherited by all SQLAlchemy database models."""


database_engine = create_engine(
    settings.DATABASE_URL,
    # Test a pooled connection before using it, so a PostgreSQL restart
    # does not break the next request.
    pool_pre_ping=True,
    # Give up after 5 seconds instead of hanging when PostgreSQL is down.
    connect_args={"connect_timeout": 5},
)

DatabaseSessionFactory = sessionmaker(
    bind=database_engine,
    autoflush=False,
    autocommit=False,
)
