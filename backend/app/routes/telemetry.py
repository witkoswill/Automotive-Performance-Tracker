from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from datetime import datetime, timezone

from app.simulator import engine
from app.database import get_db
from app.models import Telemetry, DrivingSession

router = APIRouter(
    prefix="/telemetry",
    tags=["Telemetry"]
)

@router.get("/current")
def get_current_telemetry():
    return engine.update()

@router.get("/live")
def get_live_telemetry(db: Session = Depends(get_db)):
    data = engine.update()

    active_session = (
        db.query(DrivingSession)
        .filter(DrivingSession.is_active == True)
        .first()
    )

    if active_session:
        record = Telemetry(**data)
        record.session_id = active_session.id

        db.add(record)
        db.commit()

    return data

class DriverControls(BaseModel):
    throttle: float
    brake: float

@router.get("/")
def get_telemetry(db: Session = Depends(get_db)):
    data = engine.update()

    active_session = (
        db.query(DrivingSession)
        .filter(DrivingSession.is_active == True)
        .first()
    )

    record = Telemetry(**data)

    if active_session:
        record.session_id = active_session.id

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

@router.get("/sessions")
def get_sessions(db: Session = Depends(get_db)):
    sessions = (
        db.query(DrivingSession)
        .order_by(DrivingSession.start_time.desc())
        .all()
    )

    return [
        {
            "id": session.id,
            "start_time": session.start_time,
            "end_time": session.end_time,
            "is_active": session.is_active,
            "telemetry_count": len(session.telemetry_records)
        }
        for session in sessions
    ]

@router.get("/sessions/{session_id}/telemetry")
def get_session_telemetry(
    session_id: int,
    db: Session = Depends(get_db)
):
    session = db.query(DrivingSession).filter(
        DrivingSession.id == session_id
    ).first()

    if not session:
        raise HTTPException(
            status_code=404,
            detail="Driving session not found"
        )

    records = (
        db.query(Telemetry)
        .filter(Telemetry.session_id == session_id)
        .order_by(Telemetry.timestamp.desc())
        .all()
    )

    return records

@router.post("/sessions/start")
def start_session(db: Session = Depends(get_db)):
    active_session = (
        db.query(DrivingSession)
        .filter(DrivingSession.is_active == True)
        .first()
    )

    if active_session:
        return {
            "message": "A driving session is already active",
            "session_id": active_session.id
        }

    new_session = DrivingSession()

    db.add(new_session)
    db.commit()
    db.refresh(new_session)

    return {
        "message": "Driving session started",
        "session_id": new_session.id,
        "start_time": new_session.start_time
    }

@router.post("/sessions/stop")
def stop_session(db: Session = Depends(get_db)):
    active_session = (
        db.query(DrivingSession)
        .filter(DrivingSession.is_active == True)
        .first()
    )

    if not active_session:
        return {"message": "No active driving session"}

    active_session.is_active = False
    active_session.end_time = datetime.now(timezone.utc)

    db.commit()

    return {
        "message": "Driving session stopped",
        "session_id": active_session.id,
        "end_time": active_session.end_time
    }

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