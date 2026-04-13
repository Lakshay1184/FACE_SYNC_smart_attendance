"""
Face Recognition Attendance System — FastAPI Application

Main entry point for the backend server.
Mounts all routers and starts the background scheduler for
automatic attendance window management.
"""

import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI

from fastapi.middleware.cors import CORSMiddleware

from app.routers import students, teachers, attendance
from app.scheduler import start_scheduler

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(name)-20s | %(levelname)-7s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)
logger = logging.getLogger("main")


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan — starts scheduler on startup, shuts down on exit."""
    logger.info("Starting Face Recognition Attendance System...")
    scheduler = start_scheduler()
    logger.info("Server is ready.")
    yield
    scheduler.shutdown(wait=False)
    logger.info("Scheduler shut down. Goodbye!")


app = FastAPI(
    title="Face Recognition Attendance System",
    description=(
        "Backend API for face-recognition-based student attendance management. "
        "Supports face registration, real-time recognition, schedule-based "
        "attendance windows (5-min), auto-absent marking, and per-subject "
        "attendance percentage tracking."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development; refine for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers
app.include_router(students.router)
app.include_router(teachers.router)
app.include_router(attendance.router)


@app.get("/", tags=["Health"])
async def root():
    """Health check endpoint."""
    return {
        "status": "running",
        "service": "Face Recognition Attendance System",
        "version": "1.0.0",
    }


@app.get("/health", tags=["Health"])
async def health_check():
    """Detailed health check."""
    from app.database import supabase as db_client

    # Test Supabase connection
    try:
        db_client.table("students").select("id").limit(1).execute()
        db_status = "connected"
    except Exception as e:
        db_status = f"error: {str(e)}"

    # Test face service
    try:
        from app.services.face_service import face_service as fs
        ml_status = "available" if fs else "not loaded"
    except ImportError:
        ml_status = "not installed"

    return {
        "status": "healthy",
        "database": db_status,
        "ml_engine": ml_status,
    }
