"""Write imported rows to PostgreSQL."""

from sqlalchemy import delete, select
from sqlalchemy.dialects.postgresql import insert


class SuspiciousDataError(Exception):
    """Raised instead of replacing good data with an empty answer."""


def upsert(database_session, model, rows, key):
    """Insert new rows and update existing ones. Returns the ids of all rows.

    Used for rows that others refer to, such as drivers: their id must not
    change. `key` lists the columns that identify a row.
    """

    statement = insert(model).values(rows)

    new_values = {}
    for column in rows[0]:
        if column not in key:
            new_values[column] = statement.excluded[column]

    statement = statement.on_conflict_do_update(index_elements=key, set_=new_values)
    return list(database_session.scalars(statement.returning(model.id)))


def replace_rows(database_session, model, condition, rows):
    """Delete the saved rows that match `condition`, then insert the new ones.

    Both steps are in one transaction, so nobody ever sees the gap between them.
    """

    already_saved = database_session.scalar(select(model.id).where(condition).limit(1))
    if already_saved and not rows:
        raise SuspiciousDataError(
            f"The provider sent no {model.__tablename__}, but some are saved already."
        )

    database_session.execute(delete(model).where(condition))
    database_session.add_all([model(**row) for row in rows])
    return len(rows)
