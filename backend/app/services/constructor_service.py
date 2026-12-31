from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.errors import NotFoundError
from app.models import Constructor
from app.services.pagination import Page, Pagination, paginate


def list_constructors(
    database_session: Session,
    pagination: Pagination,
    search: str | None = None,
    nationality: str | None = None,
) -> Page:
    statement = select(Constructor)

    if search:
        statement = statement.where(
            Constructor.name.icontains(search.strip(), autoescape=True)
        )
    if nationality:
        statement = statement.where(
            func.lower(Constructor.nationality) == nationality.strip().lower()
        )

    statement = statement.order_by(Constructor.name, Constructor.id)
    return paginate(database_session, statement, pagination)


def get_constructor(
    database_session: Session,
    constructor_ref: str,
) -> Constructor:
    constructor = database_session.scalar(
        select(Constructor).where(Constructor.constructor_ref == constructor_ref)
    )
    if constructor is None:
        raise NotFoundError(f"Constructor '{constructor_ref}' was not found.")
    return constructor
