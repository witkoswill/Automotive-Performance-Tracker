
from fastapi import APIRouter
from pydantic import BaseModel
from app.simulator import engine

router = APIRouter(
    prefix="/telemetry",
    tags=["Telemetry"]
)

class DriverControls(BaseModel):
    throttle: float
    brake: float

@router.get("/")
def get_telemetry():
    return engine.update()

@router.post("/controls")
def set_controls(controls: DriverControls):
    engine.set_controls(
        controls.throttle,
        controls.brake
    )

    return {
        "message": "Driver controls updated",
        "throttle": engine.throttle_position,
        "brake": engine.brake_position
    }