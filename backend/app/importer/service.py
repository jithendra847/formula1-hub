"""Run an import season by season, and record how it went."""

import logging
from datetime import UTC, datetime

from sqlalchemy import func, select

from app.importer.datasets import FIRST_YEARS, IMPORTERS, import_reference_data
from app.models import ImportRun, Season

logger = logging.getLogger(__name__)


async def import_seasons(database_session, client, first_year, last_year, datasets):
    """Import the chosen kinds of data. Without years: only the newest season."""

    await import_reference_data(database_session, client)

    newest_year = database_session.scalar(select(func.max(Season.year)))
    last_year = last_year or newest_year
    first_year = first_year or last_year

    for dataset in IMPORTERS:
        start = max(first_year, FIRST_YEARS[dataset])
        if dataset in datasets and start <= last_year:
            await import_dataset(database_session, client, dataset, start, last_year)


async def import_dataset(database_session, client, dataset, first_year, last_year):
    """Import one kind of data and log it in the `import_runs` table.

    Each season is committed on its own: if one fails, it is undone completely
    and the seasons before it stay saved.
    """

    run = ImportRun(
        dataset=dataset, first_year=first_year, last_year=last_year, status="running"
    )
    database_session.add(run)
    database_session.commit()

    try:
        for year in range(first_year, last_year + 1):
            rows = await IMPORTERS[dataset](database_session, client, year)
            run.rows_saved += rows
            database_session.commit()
            logger.info("%s %s: %s rows", dataset, year, rows)
        run.status = "succeeded"
    # BaseException also covers Ctrl+C, so a stopped run is recorded too.
    except BaseException as error:
        database_session.rollback()
        run.status = "failed"
        run.error = f"{type(error).__name__}: {error}"[:1000]
        raise
    finally:
        run.finished_at = datetime.now(UTC)
        database_session.commit()
