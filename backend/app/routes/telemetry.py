
from fastapi import APIRouter
from app.simulator import engine

router = APIRouter(
    prefix="/telemetry",
    tags=["Telemetry"]
)


@router.get("/")
def get_telemetry():
    return engine.update()
