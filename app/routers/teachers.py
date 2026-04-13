"""
Teachers Router — API endpoints for teacher management and schedule/timetable setup.
"""

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional

from app.database import supabase


router = APIRouter(prefix="/teachers", tags=["Teachers"])


class TeacherCreate(BaseModel):
    name: str
    email: str


class ScheduleCreate(BaseModel):
    subject_id: str
    teacher_id: str
    day_of_week: int  # 0=Monday, 6=Sunday
    start_time: str  # HH:MM format
    end_time: str  # HH:MM format


class SubjectCreate(BaseModel):
    name: str
    code: str

class TeacherLogin(BaseModel):
    email: str

@router.post("/login")
async def login_teacher(data: TeacherLogin):
    """Login a teacher using email."""
    result = supabase.table("teachers").select("*").eq("email", data.email).execute()
    if not result.data:
        raise HTTPException(status_code=401, detail="Teacher not found.")
    return {"teacher": result.data[0], "message": "Login successful"}


@router.post("/")
async def create_teacher(data: TeacherCreate):
    """Create a new teacher. If they exist, returns the existing record."""
    # Check if teacher already exists
    existing = supabase.table("teachers").select("*").eq("email", data.email).execute()
    if existing.data:
        return {
            "teacher": existing.data[0],
            "message": "Teacher already exists, logged in instead."
        }

    result = supabase.table("teachers").insert(data.model_dump()).execute()

    if not result.data:
        raise HTTPException(status_code=500, detail="Failed to create teacher.")

    return result.data[0]


@router.get("/")
async def list_teachers():
    """List all teachers."""
    result = supabase.table("teachers").select("*").order("name").execute()
    return {"teachers": result.data or []}


@router.get("/{teacher_id}")
async def get_teacher(teacher_id: str):
    """Get teacher information by ID."""
    result = supabase.table("teachers").select("*").eq("id", teacher_id).execute()
    if not result.data:
        raise HTTPException(status_code=404, detail="Teacher not found.")
    return result.data[0]


# ──────────────────────────────────────────────
# Subjects
# ──────────────────────────────────────────────

@router.post("/subjects")
async def create_subject(data: SubjectCreate):
    """Create a new subject."""
    existing = supabase.table("subjects").select("id").eq("code", data.code).execute()
    if existing.data:
        raise HTTPException(status_code=400, detail="Subject with this code already exists.")

    result = supabase.table("subjects").insert(data.model_dump()).execute()

    if not result.data:
        raise HTTPException(status_code=500, detail="Failed to create subject.")

    return result.data[0]


@router.get("/subjects/all")
async def list_subjects():
    """List all subjects."""
    result = supabase.table("subjects").select("*").order("name").execute()
    return {"subjects": result.data or []}


# ──────────────────────────────────────────────
# Schedules (Timetable)
# ──────────────────────────────────────────────

@router.post("/schedule")
async def create_schedule(data: ScheduleCreate):
    """
    Create a new schedule entry (timetable slot).
    - day_of_week: 0=Monday, 1=Tuesday, ..., 6=Sunday
    - start_time/end_time: HH:MM format (e.g., "09:00")
    """
    if data.day_of_week < 0 or data.day_of_week > 6:
        raise HTTPException(status_code=400, detail="day_of_week must be between 0 (Monday) and 6 (Sunday).")

    # Verify teacher exists
    teacher = supabase.table("teachers").select("id").eq("id", data.teacher_id).execute()
    if not teacher.data:
        raise HTTPException(status_code=404, detail="Teacher not found.")

    # Verify subject exists
    subject = supabase.table("subjects").select("id").eq("id", data.subject_id).execute()
    if not subject.data:
        raise HTTPException(status_code=404, detail="Subject not found.")

    schedule_data = {
        "subject_id": data.subject_id,
        "teacher_id": data.teacher_id,
        "day_of_week": data.day_of_week,
        "start_time": data.start_time,
        "end_time": data.end_time,
    }

    result = supabase.table("schedules").insert(schedule_data).execute()

    if not result.data:
        raise HTTPException(status_code=500, detail="Failed to create schedule.")

    return result.data[0]


@router.get("/schedules/all")
async def list_schedules(day_of_week: Optional[int] = None, teacher_id: Optional[str] = None):
    """
    List schedules. Optionally filter by day_of_week or teacher_id.
    """
    query = supabase.table("schedules").select(
        "*, subjects(name, code), teachers(name, email)"
    )

    if day_of_week is not None:
        query = query.eq("day_of_week", day_of_week)
    if teacher_id:
        query = query.eq("teacher_id", teacher_id)

    result = query.order("day_of_week").order("start_time").execute()
    return {"schedules": result.data or []}


@router.delete("/schedule/{schedule_id}")
async def delete_schedule(schedule_id: str):
    """Delete a schedule entry."""
    existing = supabase.table("schedules").select("id").eq("id", schedule_id).execute()
    if not existing.data:
        raise HTTPException(status_code=404, detail="Schedule not found.")

    supabase.table("schedules").delete().eq("id", schedule_id).execute()
    return {"success": True, "message": "Schedule deleted."}
