import asyncio
import json
import time
from urllib.parse import urlencode

import httpx

RETRY_DELAY = 1  # second

# OpenF1 allows 30 requests a minute for all visitors together. Finished sessions
# do not change, so an answer is remembered and used again for ten minutes.
KEEP_SECONDS = 600
MOST_ANSWERS = 100
LARGEST_ANSWER = 1_000_000  # characters, so the memory can never fill up


class OpenF1Client:
    """Fetch Formula 1 session, timing and telemetry data."""

    BASE_URL = "https://api.openf1.org/v1"

    def __init__(self, transport: httpx.AsyncBaseTransport | None = None):
        self.transport = transport
        self.answers = {}  # question: (time of the answer, answer)

    async def _get(self, endpoint: str, params: dict) -> list[dict]:
        question = f"{endpoint}?{urlencode(params)}"
        if question in self.answers:
            answered_at, answer = self.answers[question]
            if time.monotonic() - answered_at < KEEP_SECONDS:
                return json.loads(answer)

        answer = await self._ask_openf1(endpoint, params)

        if len(answer) <= LARGEST_ANSWER:
            self.answers.pop(question, None)
            self.answers[question] = (time.monotonic(), answer)
        if len(self.answers) > MOST_ANSWERS:
            oldest = next(iter(self.answers))
            del self.answers[oldest]

        return json.loads(answer)

    async def _ask_openf1(self, endpoint: str, params: dict) -> str:
        async with httpx.AsyncClient(
            base_url=self.BASE_URL,
            timeout=15.0,
            transport=self.transport,
        ) as client:
            response = await client.get(endpoint, params=params)

            # OpenF1 allows 3 requests per second. One page can need more.
            if response.status_code == 429:
                await asyncio.sleep(RETRY_DELAY)
                response = await client.get(endpoint, params=params)

            # OpenF1 answers 404 when a valid request simply matches no data.
            if response.status_code == 404 and "No results found" in response.text:
                return "[]"

            response.raise_for_status()
            return response.text

    async def get_meetings(self, year: int) -> list[dict]:
        return await self._get("/meetings", {"year": year})

    async def get_sessions(self, year: int) -> list[dict]:
        return await self._get("/sessions", {"year": year})

    async def get_latest_session(self) -> list[dict]:
        return await self._get("/sessions", {"session_key": "latest"})

    async def get_drivers(self, session_key: str) -> list[dict]:
        return await self._get("/drivers", {"session_key": session_key})

    async def get_results(self, session_key: str) -> list[dict]:
        """Return the final order of a finished session."""

        return await self._get("/session_result", {"session_key": session_key})

    async def get_race_control(self, session_key: str) -> list[dict]:
        return await self._get("/race_control", {"session_key": session_key})

    async def get_positions(self, session_key: str) -> list[dict]:
        """Return driver position changes during a session."""

        return await self._get("/position", {"session_key": session_key})

    async def get_intervals(self, session_key: str) -> list[dict]:
        """Return gaps between drivers and the race leader."""

        return await self._get("/intervals", {"session_key": session_key})

    async def _get_for_driver(
        self, endpoint: str, session_key: str, driver_number: int | None
    ) -> list[dict]:
        """Ask for one driver, or for all drivers without a number."""

        params = {"session_key": session_key}
        if driver_number is not None:
            params["driver_number"] = driver_number
        return await self._get(endpoint, params)

    async def get_laps(
        self, session_key: str, driver_number: int | None = None
    ) -> list[dict]:
        """Return lap times and sector information."""

        return await self._get_for_driver("/laps", session_key, driver_number)

    async def get_car_data(
        self, session_key: str, driver_number: int | None = None
    ) -> list[dict]:
        """Return speed, throttle, brake, RPM and gear data."""

        return await self._get_for_driver("/car_data", session_key, driver_number)

    async def get_pit_stops(self, session_key: str) -> list[dict]:
        """Return pit-stop information."""

        return await self._get("/pit", {"session_key": session_key})

    async def get_stints(self, session_key: str) -> list[dict]:
        """Return tyre compounds and stint information."""

        return await self._get("/stints", {"session_key": session_key})
