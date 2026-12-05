from sqlalchemy import Column, Integer, Float, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from datetime import datetime, timezone

from app.database import Base


class DrivingSession(Base):
    __tablename__ = "driving_sessions"

    id = Column(Integer, primary_key=True, index=True)
    start_time = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    end_time = Column(DateTime, nullable=True)
    is_active = Column(Boolean, default=True)

    telemetry_records = relationship(
        "Telemetry",
        back_populates="session"
    )


class Telemetry(Base):
    __tablename__ = "telemetry"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    rpm = Column(Integer)
    speed = Column(Float)
    gear = Column(Integer)
    boost_psi = Column(Float)
    coolant_temp = Column(Float)
    intake_temp = Column(Float)
    throttle_position = Column(Float)

    session_id = Column(Integer, ForeignKey("driving_sessions.id"))

    session = relationship(
        "DrivingSession",
        back_populates="telemetry_records"
    )