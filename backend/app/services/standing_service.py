from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.core.errors import NotFoundError
from app.models import ConstructorStanding, DriverStanding, Season


def find_season_id(database_session: Session, season: str) -> int:
    """Find a season by year, or the newest one with standings for "current"."""

    if season == "current":
        year = database_session.scalar(
            select(func.max(Season.year)).join(
                DriverStanding, DriverStanding.season_id == Season.id
            )
        )
    else:
        year = int(season)

    season_id = database_session.scalar(select(Season.id).where(Season.year == year))
    if season_id is None:
        raise NotFoundError(f"Season {season} was not found.")
    return season_id


def get_driver_standings(
    database_session: Session,
    season: str,
) -> list[DriverStanding]:
    """Return the drivers' championship. Unranked drivers come last."""

    season_id = find_season_id(database_session, season)
    standings = database_session.scalars(
        select(DriverStanding)
        .options(
            joinedload(DriverStanding.driver),
            joinedload(DriverStanding.constructor),
        )
        .where(DriverStanding.season_id == season_id)
        .order_by(
            DriverStanding.position.nulls_last(),
            DriverStanding.points.desc(),
            DriverStanding.id,
        )
    )
    return list(standings)


def get_constructor_standings(
    database_session: Session,
    season: str,
) -> list[ConstructorStanding]:
    """Return the constructors' championship. It is empty before 1958."""

    season_id = find_season_id(database_session, season)
    standings = database_session.scalars(
        select(ConstructorStanding)
        .options(joinedload(ConstructorStanding.constructor))
        .where(ConstructorStanding.season_id == season_id)
        .order_by(
            ConstructorStanding.position.nulls_last(),
            ConstructorStanding.points.desc(),
            ConstructorStanding.id,
        )
    )
    return list(standings)
