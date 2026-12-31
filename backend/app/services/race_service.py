from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.core.errors import NotFoundError
from app.models import (
    Circuit,
    Constructor,
    Driver,
    PitStop,
    QualifyingResult,
    Race,
    RaceResult,
    Season,
    SprintResult,
)
from app.services.pagination import Page, Pagination, paginate

# Load related records in the same query. Without this, a list of 20 races
# would send 40 more queries to fetch each season and circuit.
WITH_SEASON_AND_CIRCUIT = (joinedload(Race.season), joinedload(Race.circuit))
WITH_RACE_DRIVER_AND_CONSTRUCTOR = (
    joinedload(RaceResult.race).joinedload(Race.season),
    joinedload(RaceResult.driver),
    joinedload(RaceResult.constructor),
)


def list_races(
    database_session: Session,
    pagination: Pagination,
    year: int | None = None,
    circuit_ref: str | None = None,
    order: str = "asc",
) -> Page:
    statement = select(Race).options(*WITH_SEASON_AND_CIRCUIT)

    if year is not None:
        statement = statement.join(Race.season).where(Season.year == year)
    if circuit_ref:
        statement = statement.join(Race.circuit).where(
            Circuit.circuit_ref == circuit_ref
        )

    direction = Race.race_date.desc() if order == "desc" else Race.race_date.asc()
    statement = statement.order_by(direction, Race.id)
    return paginate(database_session, statement, pagination)


def get_race(database_session: Session, race_id: int) -> Race:
    race = database_session.scalar(
        select(Race).options(*WITH_SEASON_AND_CIRCUIT).where(Race.id == race_id)
    )
    if race is None:
        raise NotFoundError(f"Race {race_id} was not found.")
    return race


def get_race_results(database_session: Session, race_id: int) -> list[RaceResult]:
    """Return the full classification of one race, winner first."""

    get_race(database_session, race_id)

    results = database_session.scalars(
        select(RaceResult)
        .options(*WITH_RACE_DRIVER_AND_CONSTRUCTOR)
        .where(RaceResult.race_id == race_id)
        .order_by(RaceResult.finishing_position.nulls_last(), RaceResult.id)
    )
    return list(results)


def get_sprint_results(
    database_session: Session,
    race_id: int,
) -> list[SprintResult]:
    """Return the sprint classification. Most races have no sprint."""

    get_race(database_session, race_id)

    results = database_session.scalars(
        select(SprintResult)
        .options(
            joinedload(SprintResult.race).joinedload(Race.season),
            joinedload(SprintResult.driver),
            joinedload(SprintResult.constructor),
        )
        .where(SprintResult.race_id == race_id)
        .order_by(SprintResult.finishing_position.nulls_last(), SprintResult.id)
    )
    return list(results)


def get_qualifying_results(
    database_session: Session,
    race_id: int,
) -> list[QualifyingResult]:
    """Return the qualifying results, pole position first."""

    get_race(database_session, race_id)

    results = database_session.scalars(
        select(QualifyingResult)
        .options(
            joinedload(QualifyingResult.driver),
            joinedload(QualifyingResult.constructor),
        )
        .where(QualifyingResult.race_id == race_id)
        .order_by(QualifyingResult.position.nulls_last(), QualifyingResult.id)
    )
    return list(results)


def get_pit_stops(database_session: Session, race_id: int) -> list[PitStop]:
    """Return the pit stops of one race in the order they happened."""

    get_race(database_session, race_id)

    stops = database_session.scalars(
        select(PitStop)
        .options(joinedload(PitStop.driver))
        .where(PitStop.race_id == race_id)
        .order_by(PitStop.lap, PitStop.local_time, PitStop.id)
    )
    return list(stops)


def list_results(
    database_session: Session,
    pagination: Pagination,
    year: int | None = None,
    driver_ref: str | None = None,
    constructor_ref: str | None = None,
    position: int | None = None,
) -> Page:
    """Return results from many races, newest race first."""

    statement = (
        select(RaceResult)
        .join(RaceResult.race)
        .options(*WITH_RACE_DRIVER_AND_CONSTRUCTOR)
    )

    if year is not None:
        statement = statement.join(Race.season).where(Season.year == year)
    if driver_ref:
        statement = statement.join(RaceResult.driver).where(
            Driver.driver_ref == driver_ref
        )
    if constructor_ref:
        statement = statement.join(RaceResult.constructor).where(
            Constructor.constructor_ref == constructor_ref
        )
    if position is not None:
        statement = statement.where(RaceResult.finishing_position == position)

    statement = statement.order_by(
        Race.race_date.desc(),
        RaceResult.finishing_position.nulls_last(),
        RaceResult.id,
    )
    return paginate(database_session, statement, pagination)
