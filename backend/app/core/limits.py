"""Limit how many requests one visitor can send in a minute."""

import time
from collections import Counter

from fastapi import HTTPException, Request


class RequestLimit:
    """Counts the requests of every visitor, and starts again each minute."""

    def __init__(self, requests_per_minute: int):
        self.requests_per_minute = requests_per_minute
        self.minute = 0
        self.requests = Counter()  # visitor's address: number of requests

    async def check(self, request: Request) -> None:
        """Count this request. Refuse it when the visitor has sent too many."""

        now = time.time()
        if now // 60 != self.minute:
            self.minute = now // 60
            self.requests.clear()

        visitor = request.client.host
        self.requests[visitor] += 1
        if self.requests[visitor] > self.requests_per_minute:
            raise HTTPException(
                status_code=429,
                detail="Too many requests. Please try again in a minute.",
                headers={"Retry-After": "60"},
            )


# Opening a page takes up to 7 requests, so this is 17 new pages a minute.
request_limit = RequestLimit(120)

# OpenF1 answers 30 requests a minute for all visitors together. One visitor
# cannot use all of them.
openf1_limit = RequestLimit(20)
