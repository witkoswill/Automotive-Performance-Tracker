from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from app.simulator import engine
from app.database import get_db
from app.models import Telemetry

router = APIRouter(
    prefix="/telemetry",
    tags=["Telemetry"]
)

class DriverControls(BaseModel):
    throttle: float
    brake: float

@router.get("/")
def get_telemetry(db: Session = Depends(get_db)):
    data = engine.update()

    record = Telemetry(**data)

    db.add(record)
    db.commit()
    db.refresh(record)

    return data

@router.get("/history")
def get_telemetry_history(db: Session = Depends(get_db)):
    records = (
        db.query(Telemetry)
        .order_by(Telemetry.timestamp.desc())
        .limit(100)
        .all()
    )

    return records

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