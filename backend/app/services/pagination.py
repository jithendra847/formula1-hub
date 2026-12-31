from dataclasses import dataclass

from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session


@dataclass
class Pagination:
    """Which part of a long list the client asked for."""

    page: int
    page_size: int


@dataclass
class Page:
    """One page of records, plus the number of records on all pages."""

    items: list
    total_items: int


def paginate(
    database_session: Session,
    statement: Select,
    pagination: Pagination,
) -> Page:
    """Count all matching records, then load only the requested page."""

    matching_records = statement.order_by(None).subquery()
    total_items = database_session.scalar(
        select(func.count()).select_from(matching_records)
    )
    items = database_session.scalars(
        statement
        .offset((pagination.page - 1) * pagination.page_size)
        .limit(pagination.page_size)
    )
    return Page(items=list(items), total_items=total_items or 0)
