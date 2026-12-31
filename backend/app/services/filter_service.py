from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Circuit, Constructor, Driver


def get_filters(database_session: Session) -> dict:
    """Return every value that the driver, constructor and circuit lists can filter by."""

    return {
        "driver_nationalities": list_values(database_session, Driver.nationality),
        "constructor_nationalities": list_values(
            database_session, Constructor.nationality
        ),
        "circuit_countries": list_values(database_session, Circuit.country),
    }


def list_values(database_session: Session, column) -> list[str]:
    """Return each value of a column once, in alphabetical order."""

    values = database_session.scalars(
        select(column).where(column.is_not(None)).distinct().order_by(column)
    )
    return list(values)
