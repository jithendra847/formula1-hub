import asyncio
import logging

import httpx

logger = logging.getLogger(__name__)


def is_temporary(error: httpx.HTTPError) -> bool:
    """Tell whether trying again later could help."""

    if isinstance(error, httpx.HTTPStatusError):
        status = error.response.status_code
        return status == 429 or status >= 500
    return isinstance(error, httpx.TransportError)


class JolpicaClient:
    """Fetch Formula 1 history, calendars and standings from Jolpica.

    API routes use the defaults, so a user never waits for retries. The
    importer passes `request_interval` and `retry_delays` (both in seconds) to
    respect the provider's limits: 4 requests per second and 500 per hour.
    """

    BASE_URL = "https://api.jolpi.ca/ergast/f1"
    # Jolpica asks every client to identify itself.
    HEADERS = {"User-Agent": "formula1-data-client/1.0"}

    def __init__(
        self,
        transport: httpx.AsyncBaseTransport | None = None,
        request_interval: float = 0,
        retry_delays: tuple[float, ...] = (),
    ):
        self.transport = transport
        self.request_interval = request_interval
        self.retry_delays = retry_delays

    # Requests

    async def _send(self, endpoint: str, offset: int) -> dict:
        """Send one request and return the useful part of the answer."""

        await asyncio.sleep(self.request_interval)

        async with httpx.AsyncClient(
            base_url=self.BASE_URL,
            headers=self.HEADERS,
            timeout=20.0,
            transport=self.transport,
        ) as client:
            # 100 rows is the most Jolpica sends at a time.
            params = {"limit": 100, "offset": offset}
            response = await client.get(endpoint, params=params)
            response.raise_for_status()
            return response.json()["MRData"]

    async def _get_page(self, endpoint: str, offset: int = 0) -> dict:
        """Send a request, and try again after a temporary problem."""

        for delay in self.retry_delays:
            try:
                return await self._send(endpoint, offset)
            except httpx.HTTPError as error:
                if not is_temporary(error):
                    raise
                logger.warning("%r. Trying again in %s seconds.", error, delay)
                await asyncio.sleep(delay)

        return await self._send(endpoint, offset)

    async def _get_all_pages(self, endpoint: str) -> list[dict]:
        pages = []
        offset = 0
        total = 1

        while offset < total:
            page = await self._get_page(endpoint, offset)
            pages.append(page)
            total = int(page["total"])
            offset += int(page["limit"])

        return pages

    # Data without a season

    async def get_seasons(self) -> list[dict]:
        seasons = []
        for page in await self._get_all_pages("/seasons.json"):
            seasons += page["SeasonTable"]["Seasons"]
        return seasons

    async def get_circuits(self) -> list[dict]:
        circuits = []
        for page in await self._get_all_pages("/circuits.json"):
            circuits += page["CircuitTable"]["Circuits"]
        return circuits

    async def get_constructors(self) -> list[dict]:
        constructors = []
        for page in await self._get_all_pages("/constructors.json"):
            constructors += page["ConstructorTable"]["Constructors"]
        return constructors

    async def get_drivers(self) -> list[dict]:
        drivers = []
        for page in await self._get_all_pages("/drivers.json"):
            drivers += page["DriverTable"]["Drivers"]
        return drivers

    # Data of one season

    async def get_race_calendar(self, season: str | int = "current") -> list[dict]:
        """Return the races scheduled for a season."""

        page = await self._get_page(f"/{season}/races.json")
        return page["RaceTable"]["Races"]

    async def _get_race_rows(
        self, endpoint: str, rows_name: str
    ) -> list[tuple[int, dict]]:
        """Return (round, row) for every row of every race.

        A page can end in the middle of a race, so the rows are not grouped.
        """

        rows = []
        for page in await self._get_all_pages(endpoint):
            for race in page["RaceTable"]["Races"]:
                for row in race[rows_name]:
                    rows.append((int(race["round"]), row))
        return rows

    async def get_race_results(self, year: int) -> list[tuple[int, dict]]:
        return await self._get_race_rows(f"/{year}/results.json", "Results")

    async def get_sprint_results(self, year: int) -> list[tuple[int, dict]]:
        return await self._get_race_rows(f"/{year}/sprint.json", "SprintResults")

    async def get_qualifying_results(self, year: int) -> list[tuple[int, dict]]:
        return await self._get_race_rows(
            f"/{year}/qualifying.json", "QualifyingResults"
        )

    async def get_pit_stops(self, year: int, round_number: int) -> list[dict]:
        """Return one race's pit stops. Jolpica has no list for a whole season."""

        rows = await self._get_race_rows(
            f"/{year}/{round_number}/pitstops.json", "PitStops"
        )
        return [stop for _, stop in rows]

    async def _get_standings(
        self, endpoint: str, rows_name: str
    ) -> list[tuple[int, dict]]:
        """Return (round, standing). The round says how recent they are."""

        rows = []
        for page in await self._get_all_pages(endpoint):
            for standings in page["StandingsTable"]["StandingsLists"]:
                for row in standings[rows_name]:
                    rows.append((int(standings["round"]), row))
        return rows

    async def get_driver_standings(self, year: int) -> list[tuple[int, dict]]:
        return await self._get_standings(
            f"/{year}/driverStandings.json", "DriverStandings"
        )

    async def get_constructor_standings(self, year: int) -> list[tuple[int, dict]]:
        return await self._get_standings(
            f"/{year}/constructorStandings.json", "ConstructorStandings"
        )
