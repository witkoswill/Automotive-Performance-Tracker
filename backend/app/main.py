
from fastapi import FastAPI
from app.routes import telemetry

app = FastAPI(
    title="BoostLab APT",
    description="Automotive Performance Tracker",
    version="1.0.0"
)

app.include_router(telemetry.router)

@app.get("/")
def home():
    return {
        "application": "BoostLab",
        "status": "online"
    }

@app.get("/health")
def health():
    return {
        "status": "healthy"
    }
