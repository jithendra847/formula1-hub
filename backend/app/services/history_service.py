"""Find the champions and the all-time records since 1950."""

from collections import defaultdict

from sqlalchemy import select
from sqlalchemy.orm import Session, joinedload

from app.models import (
    Constructor,
    ConstructorStanding,
    Driver,
    DriverStanding,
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
