from datetime import date

import httpx


class OpenF1Client:
    """Fetch Formula 1 meeting and session data from OpenF1."""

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
            response.raise_for_status()
            return response.json()

    async def get_meetings(self, year: int | None = None) -> list[dict]:
        """Return Grand Prix weekends for a year."""

        selected_year = year or date.today().year
        return await self._get("/meetings", {"year": selected_year})

    async def get_sessions(self, year: int | None = None) -> list[dict]:
        """Return practice, qualifying, sprint and race sessions for a year."""

        selected_year = year or date.today().year
        return await self._get("/sessions", {"year": selected_year})

    async def get_latest_session(self) -> list[dict]:
        """Return the latest session information available from OpenF1."""

        return await self._get("/sessions", {"session_key": "latest"})

    async def get_drivers(self, session_key: str = "latest") -> list[dict]:
        """Return the drivers participating in a session."""

        return await self._get("/drivers", {"session_key": session_key})

    async def get_race_control(self, session_key: str = "latest") -> list[dict]:
        """Return flags, safety car and race-control messages."""

        return await self._get("/race_control", {"session_key": session_key})
