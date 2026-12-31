"""One function per kind of data. Each saves one season and returns its row count.

Every function first fetches the data, then turns it into rows, then saves them.
"""

from datetime import UTC, datetime

from sqlalchemy import delete, select

from app.importer import normalise
from app.importer.saving import SuspiciousDataError, replace_rows, upsert
from app.models import (
    Circuit,
    Constructor,
    ConstructorStanding,
    Driver,
    DriverStanding,
    PitStop,
    QualifyingResult,
    Race,
    RaceResult,
    Season,
    SprintResult,
)


async def import_reference_data(database_session, client):
    """Save the seasons, circuits, constructors and drivers that races refer to."""

    seasons = [normalise.season_values(x) for x in await client.get_seasons()]
    circuits = [normalise.circuit_values(x) for x in await client.get_circuits()]
    teams = [normalise.constructor_values(x) for x in await client.get_constructors()]
    drivers = [normalise.driver_values(x) for x in await client.get_drivers()]

    upsert(database_session, Season, seasons, ["year"])
    upsert(database_session, Circuit, circuits, ["circuit_ref"])
    upsert(database_session, Constructor, teams, ["constructor_ref"])
    upsert(database_session, Driver, drivers, ["driver_ref"])
    database_session.commit()


def get_ids(database_session):
    """Link the provider's names to the ids in our database."""

    circuits = database_session.scalars(select(Circuit))
    constructors = database_session.scalars(select(Constructor))
    drivers = database_session.scalars(select(Driver))

    return normalise.Ids(
        circuits={x.circuit_ref: x.id for x in circuits},
        constructors={x.constructor_ref: x.id for x in constructors},
        drivers={x.driver_ref: x.id for x in drivers},
    )


def get_season(database_session, year):
    season = database_session.scalar(select(Season).where(Season.year == year))
    if season is None:
        raise ValueError(f"Jolpica has no season {year}.")
    return season


def get_race_ids(database_session, year):
    """Return the race id for every round of a season."""

    season = get_season(database_session, year)
    races = database_session.scalars(select(Race).where(Race.season_id == season.id))
    race_ids = {race.round: race.id for race in races}
    if not race_ids:
        raise ValueError(f"Import the results of {year} before its other data.")
    return race_ids


def get_last_teams(database_session, season_id):
    """Return the team each driver raced for most recently in a season."""

    results = database_session.scalars(
        select(RaceResult)
        .join(RaceResult.race)
        .where(Race.season_id == season_id)
        .order_by(Race.round)
    )
    last_teams = {}
    for result in results:
        # A later race replaces the team of an earlier one.
        last_teams[result.driver_id] = result.constructor_id
    return last_teams


async def import_results(database_session, client, year):
    """Save the races of a season and their results."""

    races = await client.get_race_calendar(year)
    results = await client.get_race_results(year)
    if not races:
        raise SuspiciousDataError(f"Jolpica sent no races for {year}.")

    ids = get_ids(database_session)
    season = get_season(database_session, year)
    season.last_imported_at = datetime.now(UTC)

    race_rows = [normalise.race_values(race, season.id, ids) for race in races]
    saved_ids = upsert(database_session, Race, race_rows, ["season_id", "round"])
    # Removing a cancelled race also removes everything that belongs to it.
    database_session.execute(
        delete(Race).where(Race.season_id == season.id, Race.id.not_in(saved_ids))
    )

    race_ids = get_race_ids(database_session, year)
    rows = []
    for round_number, result in results:
        rows.append(normalise.result_values(result, race_ids[round_number], ids))

    in_season = RaceResult.race_id.in_(race_ids.values())
    return replace_rows(database_session, RaceResult, in_season, rows)


async def import_sprints(database_session, client, year):
    sprints = await client.get_sprint_results(year)
    ids = get_ids(database_session)
    race_ids = get_race_ids(database_session, year)

    rows = []
    for round_number, result in sprints:
        rows.append(normalise.result_values(result, race_ids[round_number], ids))

    in_season = SprintResult.race_id.in_(race_ids.values())
    return replace_rows(database_session, SprintResult, in_season, rows)


async def import_qualifying(database_session, client, year):
    qualifying = await client.get_qualifying_results(year)
    ids = get_ids(database_session)
    race_ids = get_race_ids(database_session, year)

    rows = []
    for round_number, result in qualifying:
        rows.append(normalise.qualifying_values(result, race_ids[round_number], ids))

    in_season = QualifyingResult.race_id.in_(race_ids.values())
    return replace_rows(database_session, QualifyingResult, in_season, rows)


async def import_standings(database_session, client, year):
    drivers = await client.get_driver_standings(year)
    constructors = await client.get_constructor_standings(year)
    ids = get_ids(database_session)
    season_id = get_season(database_session, year).id
    last_teams = get_last_teams(database_session, season_id)

    driver_rows = []
    for round_number, standing in drivers:
        row = normalise.driver_standing_values(standing, season_id, round_number, ids)
        row["constructor_id"] = last_teams.get(row["driver_id"])
        driver_rows.append(row)

    constructor_rows = []
    for round_number, standing in constructors:
        constructor_rows.append(
            normalise.constructor_standing_values(standing, season_id, round_number, ids)
        )

    in_season = DriverStanding.season_id == season_id
    replace_rows(database_session, DriverStanding, in_season, driver_rows)
    in_season = ConstructorStanding.season_id == season_id
    replace_rows(database_session, ConstructorStanding, in_season, constructor_rows)
    return len(driver_rows) + len(constructor_rows)


async def import_pit_stops(database_session, client, year):
    """Save the pit stops of finished races that have none saved yet.

    Jolpica needs one request per race here, so complete races are skipped.
    """

    ids = get_ids(database_session)
    race_ids = get_race_ids(database_session, year)
    finished = set(database_session.scalars(select(RaceResult.race_id).distinct()))
    complete = set(database_session.scalars(select(PitStop.race_id).distinct()))

    rows = []
    for round_number, race_id in sorted(race_ids.items()):
        if race_id in finished and race_id not in complete:
            for stop in await client.get_pit_stops(year, round_number):
                rows.append(normalise.pit_stop_values(stop, race_id, ids))

    database_session.add_all([PitStop(**row) for row in rows])
    return len(rows)


# Results come first, because everything else refers to their seasons and races.
IMPORTERS = {
    "results": import_results,
    "sprints": import_sprints,
    "qualifying": import_qualifying,
    "standings": import_standings,
    "pit-stops": import_pit_stops,
}

# The first season for which Jolpica has each kind of data.
FIRST_YEARS = {
    "results": 1950,
    "sprints": 2021,
    "qualifying": 1994,
    "standings": 1950,
    "pit-stops": 2011,
}
