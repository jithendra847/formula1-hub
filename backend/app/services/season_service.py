from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.errors import NotFoundError
from app.models import Season
from app.services.pagination import Page, Pagination, paginate
from app.services.search import in_order


def list_seasons(
    database_session: Session,
    pagination: Pagination,
    order: str = "desc",
) -> Page:
    statement = select(Season).order_by(in_order(Season.year, order))
    return paginate(database_session, statement, pagination)


def get_season(database_session: Session, year: int) -> Season:
    season = database_session.scalar(select(Season).where(Season.year == year))
    if season is None:
        raise NotFoundError(f"Season {year} was not found.")
    return season
