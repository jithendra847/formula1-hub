from fastapi.testclient import TestClient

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
