from sqlalchemy import func, select
from sqlalchemy.orm import Session, joinedload

from app.models import ConstructorStanding, DriverStanding, Race, RaceResult, Season
from app.services import constructor_service, driver_service


def get_driver_career(database_session: Session, driver_ref: str) -> dict:
    """Return a driver's totals and their place in every season, newest first."""

    driver = driver_service.get_driver(database_session, driver_ref)
    results = database_session.scalars(
        select(RaceResult).where(RaceResult.driver_id == driver.id)
    )

    seasons = database_session.scalars(
        select(DriverStanding)
        .join(DriverStanding.season)
        .options(
            joinedload(DriverStanding.season),
            joinedload(DriverStanding.constructor),
        )
        .where(DriverStanding.driver_id == driver.id)
        .order_by(Season.year.desc())
    ).all()

    career = count_results(results, "drivers")
    career["points"] = sum(season.points for season in seasons)
    career["championship_years"] = get_championship_years(database_session, seasons)
    career["seasons"] = seasons
    return career


def get_constructor_career(database_session: Session, constructor_ref: str) -> dict:
    """Return a constructor's totals and its place in every season, newest first."""

    constructor = constructor_service.get_constructor(
        database_session, constructor_ref
    )
    results = database_session.scalars(
        select(RaceResult).where(RaceResult.constructor_id == constructor.id)
    )

    seasons = database_session.scalars(
        select(ConstructorStanding)
        .join(ConstructorStanding.season)
        .options(
            joinedload(ConstructorStanding.season),
            joinedload(ConstructorStanding.constructor),
        )
        .where(ConstructorStanding.constructor_id == constructor.id)
        .order_by(Season.year.desc())
    ).all()

    career = count_results(results, "constructors")
    career["points"] = sum(season.points for season in seasons)
    career["championship_years"] = get_championship_years(database_session, seasons)
    career["seasons"] = seasons
    return career


def count_results(results, championship: str) -> dict[str, int]:
    """Count the races, wins, podiums and more of one driver or constructor."""

    # Sets, because in the 1950s a driver could have two results in one race,
    # and a car could have two drivers.
    races = set()
    wins = set()
    podiums = set()
    poles = set()
    fastest_laps = set()
    for result in results:
        # A car that was withdrawn without completing a lap did not take part.
        if result.position_text != "W" or result.laps_completed > 0:
            races.add(result.race_id)
        if result.position_text == "1":
            wins.add(result.race_id)
        if result.position_text in ("1", "2", "3"):
            if championship == "drivers":
                podiums.add(result.race_id)
            else:
                # Two cars of one team can both be on the podium.
                podiums.add((result.race_id, result.position_text))
        if result.grid_position == 1:
            poles.add(result.race_id)
        if result.fastest_lap_rank == 1:  # known since 2004
            fastest_laps.add(result.race_id)

    return {
        "races": len(races),
        "wins": len(wins),
        "podiums": len(podiums),
        "poles": len(poles),
        "fastest_laps": len(fastest_laps),
    }


def get_last_rounds(database_session: Session) -> dict[int, int]:
    """Return the last planned round of every season, by season id."""

    rows = database_session.execute(
        select(Race.season_id, func.max(Race.round)).group_by(Race.season_id)
    )
    return {season_id: last_round for season_id, last_round in rows}


def get_championship_years(database_session: Session, seasons: list) -> list[int]:
    """Return the years that were won. Leading an unfinished season is no title."""

    last_rounds = get_last_rounds(database_session)
    years = []
    for standing in seasons:
        is_finished = standing.round == last_rounds[standing.season_id]
        if standing.position == 1 and is_finished:
            years.append(standing.year)
    return years
