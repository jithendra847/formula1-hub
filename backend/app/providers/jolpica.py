import httpx


class JolpicaClient:
    """Fetch Formula 1 calendar and championship data from Jolpica."""

    BASE_URL = "https://api.jolpi.ca/ergast/f1"

    def __init__(self, transport: httpx.AsyncBaseTransport | None = None):
        self.transport = transport

    async def _get(self, endpoint: str) -> dict:
        async with httpx.AsyncClient(
            base_url=self.BASE_URL,
            timeout=10.0,
            transport=self.transport,
        ) as client:
            response = await client.get(endpoint, params={"limit": 100})
            response.raise_for_status()
            return response.json()

    async def get_race_calendar(self, season: str = "current") -> list[dict]:
        """Return the races scheduled for a season."""

        data = await self._get(f"/{season}/races.json")

        return (
            data.get("MRData", {})
            .get("RaceTable", {})
            .get("Races", [])
        )

    async def get_driver_standings(self, season: str = "current") -> list[dict]:
        """Return the driver championship standings."""

        data = await self._get(f"/{season}/driverStandings.json")

        return self._get_standings(data, "DriverStandings")

    async def get_constructor_standings(
        self,
        season: str = "current",
    ) -> list[dict]:
        """Return the constructor championship standings."""

        data = await self._get(f"/{season}/constructorStandings.json")

        return self._get_standings(data, "ConstructorStandings")

    @staticmethod
    def _get_standings(data: dict, standings_key: str) -> list[dict]:
        """Extract standings from the Jolpica response."""

        standings_lists = (
            data.get("MRData", {})
            .get("StandingsTable", {})
            .get("StandingsLists", [])
        )

        if not standings_lists:
            return []

        return standings_lists[0].get(standings_key, [])
