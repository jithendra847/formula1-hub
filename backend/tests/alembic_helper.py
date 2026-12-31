from pathlib import Path

from alembic.config import Config
from sqlalchemy import Engine

ALEMBIC_INI = Path(__file__).resolve().parents[1] / "alembic.ini"


def run_alembic(engine: Engine, action, *arguments) -> None:
    """Run an Alembic command on the given database."""

    config = Config(ALEMBIC_INI)

    with engine.begin() as connection:
        config.attributes["connection"] = connection
        action(config, *arguments)
