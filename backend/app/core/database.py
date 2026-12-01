from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.core.config import settings


class Base(DeclarativeBase):
    """Base class inherited by all SQLAlchemy database models."""


database_engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
)

DatabaseSessionFactory = sessionmaker(
    bind=database_engine,
    autoflush=False,
    autocommit=False,
)
