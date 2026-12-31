from typing import Annotated

from fastapi import Depends

from app.providers.openf1 import OpenF1Client

# One client for all requests, because it remembers the answers of OpenF1.
openf1_client = OpenF1Client()


def get_openf1_client() -> OpenF1Client:
    """Provide the OpenF1 client to API routes."""

    return openf1_client


OpenF1 = Annotated[OpenF1Client, Depends(get_openf1_client)]
