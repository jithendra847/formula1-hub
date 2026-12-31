from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.errors import NotFoundError
from app.models import Driver
from app.services.pagination import Page, Pagination, paginate

SORT_COLUMNS = {
    "surname": Driver.surname,
    "nationality": Driver.nationality,
    "date_of_birth": Driver.date_of_birth,
}


def list_drivers(
    database_session: Session,
    pagination: Pagination,
    search: str | None = None,
    nationality: str | None = None,
    sort_by: str = "surname",
    order: str = "asc",
) -> Page:
    statement = select(Driver)

    if search:
        full_name = Driver.forename + " " + Driver.surname
        statement = statement.where(
            full_name.icontains(search.strip(), autoescape=True)
        )
    if nationality:
        statement = statement.where(
            func.lower(Driver.nationality) == nationality.strip().lower()
        )

    column = SORT_COLUMNS[sort_by]
    direction = column.desc() if order == "desc" else column.asc()
    # The id decides ties, so a driver never appears on two pages.
    statement = statement.order_by(direction.nulls_last(), Driver.id)

    return paginate(database_session, statement, pagination)


def get_driver(database_session: Session, driver_ref: str) -> Driver:
    driver = database_session.scalar(
        select(Driver).where(Driver.driver_ref == driver_ref)
    )
    if driver is None:
        raise NotFoundError(f"Driver '{driver_ref}' was not found.")
    return driver
