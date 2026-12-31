"""Validated request parameters shared by several routes."""

from typing import Annotated, Literal

from fastapi import Depends, Path, Query

from app.services.pagination import Pagination

LARGEST_DATABASE_ID = 2_147_483_647


def pagination_parameters(
    page: Annotated[int, Query(ge=1, le=100_000)] = 1,
    page_size: Annotated[int, Query(ge=1, le=100)] = 20,
) -> Pagination:
    return Pagination(page=page, page_size=page_size)


PaginationParameters = Annotated[Pagination, Depends(pagination_parameters)]

SortOrder = Literal["asc", "desc"]

# The provider's stable name for a record, such as "max_verstappen".
ReferencePath = Annotated[str, Path(pattern=r"^[\w-]+$", max_length=100)]
ReferenceFilter = Annotated[str | None, Query(pattern=r"^[\w-]+$", max_length=100)]
TextFilter = Annotated[
    str | None, Query(min_length=1, max_length=100, pattern=r"^[^\x00]+$")
]

RecordId = Annotated[int, Path(ge=1, le=LARGEST_DATABASE_ID)]

# The world championship started in 1950.
YearPath = Annotated[int, Path(ge=1950, le=2100)]
YearFilter = Annotated[int | None, Query(ge=1950, le=2100)]
PositionFilter = Annotated[int | None, Query(ge=1, le=100)]
SeasonPath = Annotated[
    str,
    Path(
        pattern=r"^(current|19[5-9]\d|20\d{2})$",
        description="A year from 1950, or `current`.",
    ),
]

CarNumberFilter = Annotated[int | None, Query(ge=1, le=99)]

# OpenF1 has no data before 2023.
OpenF1YearPath = Annotated[int, Path(ge=2023, le=2100)]
SessionKeyPath = Annotated[
    str,
    Path(pattern=r"^(latest|\d{1,9})$", description="An OpenF1 key, or `latest`."),
]
