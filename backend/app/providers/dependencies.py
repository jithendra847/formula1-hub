from app.providers.jolpica import JolpicaClient


def get_jolpica_client() -> JolpicaClient:
    """Provide a Jolpica client to API routes."""

    return JolpicaClient()
