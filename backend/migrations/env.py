from logging.config import fileConfig

from alembic import context

from app.core.config import settings
from app.core.database import Base, database_engine

# Import models so SQLAlchemy registers their tables.
import app.models  # noqa: F401


config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name, disable_existing_loggers=False)

target_metadata = Base.metadata


def run_migrations_offline():
    context.configure(
        url=settings.DATABASE_URL,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
        compare_type=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_on(connection):
    context.configure(
        connection=connection,
        target_metadata=target_metadata,
        compare_type=True,
    )

    with context.begin_transaction():
        context.run_migrations()


def run_migrations_online():
    # The tests pass in their own connection, so that they migrate the test
    # database and never touch the development one.
    test_connection = config.attributes.get("connection")

    if test_connection is not None:
        run_migrations_on(test_connection)
        return

    with database_engine.connect() as connection:
        run_migrations_on(connection)


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
