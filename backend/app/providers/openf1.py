from datetime import date

import httpx


class OpenF1Client:
    """Fetch Formula 1 session, timing and telemetry data."""

    BASE_URL = "https://api.openf1.org/v1"

    def __init__(self, transport: httpx.AsyncBaseTransport | None = None):
        self.transport = transport

    async def _get(self, endpoint: str, params: dict | None = None) -> list[dict]:
        async with httpx.AsyncClient(
            base_url=self.BASE_URL,
            timeout=15.0,
            transport=self.transport,
        ) as client:
            response = await client.get(endpoint, params=params or {})

            # OpenF1 answers 404 when a valid request simply matches no data.
            if response.status_code == 404 and "No results found" in response.text:
                return []

            response.raise_for_status()
            return response.json()

    async def get_meetings(self, year: int | None = None) -> list[dict]:
        selected_year = year or date.today().year
        return await self._get("/meetings", {"year": selected_year})

    async def get_sessions(self, year: int | None = None) -> list[dict]:
        selected_year = year or date.today().year
        return await self._get("/sessions", {"year": selected_year})

    async def get_latest_session(self) -> list[dict]:
        return await self._get("/sessions", {"session_key": "latest"})

    async def get_drivers(self, session_key: str = "latest") -> list[dict]:
        return await self._get("/drivers", {"session_key": session_key})

    async def get_race_control(self, session_key: str = "latest") -> list[dict]:
        return await self._get("/race_control", {"session_key": session_key})

    async def get_positions(self, session_key: str = "latest") -> list[dict]:
        """Return driver position changes during a session."""

        return await self._get("/position", {"session_key": session_key})

    async def get_intervals(self, session_key: str = "latest") -> list[dict]:
        """Return gaps between drivers and the race leader."""

        return await self._get("/intervals", {"session_key": session_key})

    async def get_laps(
        self,
        session_key: str = "latest",
        driver_number: int | None = None,
    ) -> list[dict]:
        """Return lap times and sector information."""

        params = {"session_key": session_key}

        if driver_number is not None:
            params["driver_number"] = driver_number

        return await self._get("/laps", params)

    async def get_car_data(
        self,
        session_key: str = "latest",
        driver_number: int | None = None,
    ) -> list[dict]:
        """Return speed, throttle, brake, RPM and gear data."""

        params = {"session_key": session_key}

        if driver_number is not None:
            params["driver_number"] = driver_number

        return await self._get("/car_data", params)

    async def get_pit_stops(self, session_key: str = "latest") -> list[dict]:
        """Return pit-stop information."""

        return await self._get("/pit", {"session_key": session_key})

    async def get_stints(self, session_key: str = "latest") -> list[dict]:
        """Return tyre compounds and stint information."""

        return await self._get("/stints", {"session_key": session_key})
