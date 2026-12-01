
from fastapi import FastAPI

app = FastAPI(
    title="F1 Hub API",
    description="Backend API for the F1 Hub platform.",
    version="1.0.0",
)


@app.get("/", tags=["Health"])
async def root():
    return {
        "message": "Welcome to F1 Hub API",
        "status": "running",
    }


@app.get("/health", tags=["Health"])
async def health_check():
    return {
        "status": "healthy",
        "service": "f1-hub-api",
    }
