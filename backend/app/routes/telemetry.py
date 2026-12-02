
from fastapi import APIRouter
import random

router = APIRouter(
    prefix="/telemetry",
    tags=["Telemetry"]
)

@router.get("/")
def get_telemetry():
    return {
        "rpm": random.randint(800, 6500),
        "speed": random.randint(0, 120),
        "boost_psi": round(random.uniform(0, 20), 2),
        "coolant_temp": random.randint(85, 105),
        "intake_temp": random.randint(20, 60),
        "throttle_position": random.randint(0, 100)
    }
