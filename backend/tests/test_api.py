from fastapi.testclient import TestClient

from app.core.config import settings
from app.main import app


client = TestClient(app)


def test_root_endpoint():
    """The root endpoint should confirm that the API is running."""

    response = client.get("/")

    assert response.status_code == 200
    assert response.json() == {
        "message": "Welcome to F1 Hub API",
        "status": "running",
    }


def test_health_endpoint():
    """The versioned health endpoint should return service information."""

    response = client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.json() == {
        "status": "healthy",
        "service": "f1-hub-api",
        "version": "1.0.0",
    }


def test_openapi_documentation():
    """The API should expose its OpenAPI specification."""

    response = client.get("/openapi.json")

    assert response.status_code == 200
    assert "/api/v1/health" in response.json()["paths"]


def test_large_answers_are_compressed():
    response = client.get("/openapi.json", headers={"Accept-Encoding": "gzip"})
    assert response.headers["content-encoding"] == "gzip"


def test_other_websites_can_only_read():
    origin = settings.CORS_ORIGINS[0]
    allowed = client.get("/", headers={"Origin": origin})
    assert allowed.headers["access-control-allow-origin"] == origin
    assert "access-control-allow-credentials" not in allowed.headers

    unknown = client.get("/", headers={"Origin": "https://example.com"})
    assert "access-control-allow-origin" not in unknown.headers
