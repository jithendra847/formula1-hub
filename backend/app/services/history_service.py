"""Find the champions, the all-time records and the trends since 1950."""

from collections import defaultdict

from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session, joinedload

from app.models import (
    Constructor,
    ConstructorStanding,
    Driver,
    DriverStanding,
    Race,
    RaceResult,
    Season,
)
from app.services.career_service import count_results, get_last_rounds


def get_champions(database_session: Session) -> list[dict]:
    """Return the champions of every finished season, newest first."""

    last_rounds = get_last_rounds(database_session)
    best_drivers = database_session.scalars(
        select(DriverStanding)
        .join(DriverStanding.season)
        .options(
            joinedload(DriverStanding.season),
            joinedload(DriverStanding.driver),
            joinedload(DriverStanding.constructor),
        )
        .where(DriverStanding.position == 1)
        .order_by(Season.year.desc())
    )
    best_constructors = database_session.scalars(
        select(ConstructorStanding)
        .options(joinedload(ConstructorStanding.constructor))
        .where(ConstructorStanding.position == 1)
    )
    constructors = {x.season_id: x.constructor for x in best_constructors}

    champions = []
    for standing in best_drivers:
        # Until the last race is over there is a leader, but no champion.
        if standing.round == last_rounds[standing.season_id]:
            champions.append({
                "year": standing.year,
                "driver": standing.driver,
                "driver_team": standing.constructor,
                "constructor": constructors.get(standing.season_id),
            })
    return champions


def get_records(database_session: Session, championship: str) -> dict:
    """Return who has the most titles, wins, podiums and races."""

    # In order of their names, for those who end up with the same number.
    if championship == "drivers":
        kind = "driver"
        statement = select(Driver).order_by(Driver.surname, Driver.id)
    else:
        kind = "constructor"
        statement = select(Constructor).order_by(Constructor.name)

    champions = [x[kind] for x in get_champions(database_session)]
    own_results = defaultdict(list)
    for result in load_results(database_session):
        own_results[getattr(result, f"{kind}_id")].append(result)

    # Everyone with their numbers, for example (Fangio, {"wins": 24, ...}).
    everyone = []
    for record in database_session.scalars(statement):
        counts = count_results(own_results[record.id], championship)
        counts["titles"] = champions.count(record)
        everyone.append((record, counts))

    return {
        "titles": get_best(kind, everyone, "titles"),
        "wins": get_best(kind, everyone, "wins"),
        "podiums": get_best(kind, everyone, "podiums"),
        "races": get_best(kind, everyone, "races"),
    }


def load_results(database_session: Session) -> list:
    """Return all race results, with only the columns that are needed."""

    return database_session.execute(
        select(
            RaceResult.race_id,
            RaceResult.driver_id,
            RaceResult.constructor_id,
            RaceResult.position_text,
            RaceResult.laps_completed,
            RaceResult.grid_position,
            RaceResult.fastest_lap_rank,
        )
    ).all()


def get_best(kind: str, everyone: list, name: str) -> list[dict]:
    """Return the best ten of one number, such as "wins". Highest first."""

    ranking = [
        {kind: record, "count": counts[name]}
        for record, counts in everyone
        if counts[name] > 0
    ]
    ranking.sort(key=lambda entry: entry["count"], reverse=True)
    if len(ranking) <= 10:
        return ranking

    # Everyone who is level with tenth place is included too.
    tenth_count = ranking[9]["count"]
    return [entry for entry in ranking if entry["count"] >= tenth_count]


def get_season_trends(database_session: Session) -> list:
    """Return how many races, winners, starts and finishes every season had."""

    has_won = RaceResult.position_text == "1"
    has_finished = RaceResult.position_text.regexp_match("^[0-9]+$")
    # A car that was withdrawn without completing a lap did not start.
    has_started = or_(RaceResult.position_text != "W", RaceResult.laps_completed > 0)

    rows = database_session.execute(
        select(
            Season.year,
            func.count(RaceResult.race_id.distinct()).label("races"),
            func.count(RaceResult.driver_id.distinct())
            .filter(has_won)
            .label("winners"),
            func.count().label("starts"),
            func.count().filter(has_finished).label("finishes"),
        )
        .join(RaceResult.race)
        .join(Race.season)
        .where(has_started)
        .group_by(Season.year)
        .order_by(Season.year)
    )
    return list(rows)
