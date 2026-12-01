from app.providers.openf1 import OpenF1Client


def get_openf1_client() -> OpenF1Client:
    """Provide an OpenF1 client to API routes."""

    return OpenF1Client()
