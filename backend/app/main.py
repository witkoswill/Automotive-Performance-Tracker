from fastapi import FastAPI
from app.routes import telemetry
from app.database import Base, engine
from app import models
from fastapi.middleware.cors import CORSMiddleware

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="APT API",
    description="Automotive Performance Tracker",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(telemetry.router)

@app.get("/")
def home():
    return {
        "application": "APT",
        "status": "online"
    }

@app.get("/health")
def health():
    return {"status": "healthy"}