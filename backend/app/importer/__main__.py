import argparse
import asyncio
import logging
import sys
from datetime import date

from app.core.database import DatabaseSessionFactory
from app.importer.datasets import IMPORTERS
from app.importer.schedule import import_schedule
from app.importer.service import import_seasons
from app.providers.jolpica import JolpicaClient
from app.providers.openf1 import OpenF1Client

KINDS = [*IMPORTERS, "schedule"]


async def run(options):
    client = JolpicaClient(
        request_interval=1, retry_delays=(10, 30, 60, 120, 300, 600)
    )
    with DatabaseSessionFactory() as database_session:
        if options.only != ["schedule"]:
            await import_seasons(
                database_session, client, options.first, options.last, options.only
            )
        if "schedule" in options.only:
            rows = await import_schedule(
                database_session, OpenF1Client(), date.today().year
            )
            logging.info("schedule: %s sessions", rows)


def main():
    parser = argparse.ArgumentParser(
        prog="python -m app.importer",
        description="Import F1 data. Without options: everything for the newest season.",
    )
    parser.add_argument("--from", dest="first", type=int, metavar="YEAR")
    parser.add_argument("--to", dest="last", type=int, metavar="YEAR")
    parser.add_argument(
        "--only", nargs="+", choices=KINDS, default=KINDS
    )
    options = parser.parse_args()

    logging.basicConfig(
        level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s"
    )
    logging.getLogger("httpx").setLevel(logging.WARNING)

    try:
        asyncio.run(run(options))
    except Exception:
        logging.exception(
            "Import failed. Finished seasons are saved. "
            "Continue with --only and --from, from the season that failed."
        )
        sys.exit(1)

    print("Import finished.")


if __name__ == "__main__":
    main()
