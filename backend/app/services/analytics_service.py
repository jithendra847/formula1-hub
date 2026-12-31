"""Calculate the numbers behind the charts of one season."""

from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Race, RaceResult, Season, SprintResult
from app.services import standing_service
from app.services.career_service import count_results


def get_season_analytics(
    database_session: Session, year: int, championship: str
) -> dict:
    """Return the season of every driver or constructor, in championship order."""

    if championship == "drivers":
        standings = standing_service.get_driver_standings(database_session, str(year))
        id_name = "driver_id"
    else:
        standings = standing_service.get_constructor_standings(
            database_session, str(year)
        )
        id_name = "constructor_id"

    races = database_session.scalars(
        select(Race).join(Race.season).where(Season.year == year).order_by(Race.round)
    ).all()
    results = load_results(database_session, RaceResult, year)
    sprints = load_results(database_session, SprintResult, year)

    entries = []
    for standing in standings:
        entry_id = getattr(standing, id_name)
        own_results = [x for x in results if getattr(x, id_name) == entry_id]
        own_sprints = [x for x in sprints if getattr(x, id_name) == entry_id]

        # A car that started from the pit lane has 0 as its place on the grid.
        finished = [
            x for x in own_results if x.position_text.isdigit() and x.grid_position
        ]

        entries.append({
            "position": standing.position,
            "official_points": standing.points,
            "wins": standing.wins,
            "driver": standing.driver if championship == "drivers" else None,
            "constructor": standing.constructor,
            "points_by_round": add_up_points(races, own_results + own_sprints),
            "podiums": count_results(own_results, championship)["podiums"],
            "average_start": average([x.grid_position for x in finished]),
            "average_finish": average([x.finishing_position for x in finished]),
        })

    return {"races": [race.name for race in races], "entries": entries}


def load_results(database_session: Session, model, year: int) -> list:
    """Return all race results or all sprint results of one season."""

    return list(database_session.scalars(
        select(model).join(model.race).join(Race.season).where(Season.year == year)
    ))


def add_up_points(races: list[Race], results: list) -> list[Decimal]:
    """Return the total number of points after each race."""

    total = Decimal(0)
    totals = []
    for race in races:
        total += sum(x.points for x in results if x.race_id == race.id)
        totals.append(total)
    return totals


def average(positions: list[int]) -> float | None:
    if not positions:
        return None
    return round(sum(positions) / len(positions), 1)
