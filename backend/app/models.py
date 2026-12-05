from sqlalchemy import Column, Integer, Float, DateTime
from datetime import datetime, timezone

from app.database import Base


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