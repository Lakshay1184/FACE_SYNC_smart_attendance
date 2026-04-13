"""
Students Router — API endpoints for student management and face registration.
"""

from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import Optional
from pydantic import BaseModel

from app.database import supabase
from app.services.face_service import face_service
from app.services.attendance_service import attendance_service

router = APIRouter(prefix="/students", tags=["Students"])


class StudentLogin(BaseModel):
    email: str
    roll_number: str

@router.post("/login")
async def login_student(data: StudentLogin):
    """Login a student using email and roll_number."""
    result = supabase.table("students").select("*").eq("email", data.email).eq("roll_number", data.roll_number).execute()
    if not result.data:
        raise HTTPException(status_code=401, detail="Invalid email or roll number.")
    return {"student": result.data[0], "message": "Login successful"}


@router.post("/register")
async def register_student(
    name: str = Form(...),
    email: str = Form(...),
    roll_number: str = Form(...),
    semester: int = Form(...),
    section: str = Form(...),
    images: list[UploadFile] = File(..., description="1-5 face images for registration"),
):
    """
    Register a new student with face images.
    - Creates student record in Supabase
    - Processes and stores face encodings (128-d vectors)
    - Supports 1-5 images for better accuracy (multiple angles recommended)
    """
    # Check if student already exists
    existing = (
        supabase.table("students")
        .select("id, name, email, roll_number, semester, section")
        .or_(f"email.eq.{email},roll_number.eq.{roll_number}")
        .execute()
    )
    
    if existing.data:
        student = existing.data[0]
        student_id = student["id"]
        
        # Read new images
        image_bytes_list = []
        for img in images:
            content = await img.read()
            image_bytes_list.append(content)

        # Update face encodings to improve recognition
        face_result = face_service.register_multiple_faces(student_id, image_bytes_list)

        return {
            "student": student,
            "face_registration": face_result,
            "message": "Logged in to existing account and added extra face data.",
        }

    # Create new student
    student_data = {
        "name": name,
        "email": email,
        "roll_number": roll_number,
        "semester": semester,
        "section": section,
    }
    result = supabase.table("students").insert(student_data).execute()

    if not result.data:
        raise HTTPException(status_code=500, detail="Failed to create student record.")

    student = result.data[0]
    student_id = student["id"]

    # Register face images
    image_bytes_list = []
    for img in images:
        content = await img.read()
        image_bytes_list.append(content)

    face_result = face_service.register_multiple_faces(student_id, image_bytes_list)

    # Auto-enroll student in ALL subjects for attendance tracking
    all_subjects = supabase.table("subjects").select("id").execute()
    if all_subjects.data:
        for subj in all_subjects.data:
            supabase.table("student_subjects").insert({
                "student_id": student_id,
                "subject_id": subj["id"]
            }).execute()

    return {
        "student": student,
        "face_registration": face_result,
    }


@router.get("/{student_id}")
async def get_student(student_id: str):
    """Get student information by ID."""
    result = supabase.table("students").select("*").eq("id", student_id).execute()

    if not result.data:
        raise HTTPException(status_code=404, detail="Student not found.")

    return result.data[0]


@router.get("/")
async def list_students():
    """List all registered students."""
    result = supabase.table("students").select("*").order("name").execute()
    return {"students": result.data or []}


@router.post("/{student_id}/add-face")
async def add_face_images(
    student_id: str,
    images: list[UploadFile] = File(...),
):
    """Add additional face images for an existing student to improve recognition accuracy."""
    # Verify student exists
    student = supabase.table("students").select("id").eq("id", student_id).execute()
    if not student.data:
        raise HTTPException(status_code=404, detail="Student not found.")

    image_bytes_list = [await img.read() for img in images]
    face_result = face_service.register_multiple_faces(student_id, image_bytes_list)

    return face_result


@router.post("/{student_id}/enroll")
async def enroll_in_subject(
    student_id: str,
    subject_id: str = Form(...),
):
    """Enroll a student in a subject."""
    # Verify student exists
    student = supabase.table("students").select("id").eq("id", student_id).execute()
    if not student.data:
        raise HTTPException(status_code=404, detail="Student not found.")

    # Verify subject exists
    subject = supabase.table("subjects").select("id").eq("id", subject_id).execute()
    if not subject.data:
        raise HTTPException(status_code=404, detail="Subject not found.")

    # Check if already enrolled
    existing = (
        supabase.table("student_subjects")
        .select("id")
        .eq("student_id", student_id)
        .eq("subject_id", subject_id)
        .execute()
    )
    if existing.data:
        raise HTTPException(status_code=400, detail="Student already enrolled in this subject.")

    result = (
        supabase.table("student_subjects")
        .insert({"student_id": student_id, "subject_id": subject_id})
        .execute()
    )

    return {"success": True, "enrollment": result.data[0] if result.data else None}


@router.get("/{student_id}/attendance")
async def get_student_attendance(student_id: str, subject_id: Optional[str] = None):
    """
    Get attendance statistics for a student.
    - If subject_id is provided, returns attendance for that specific subject.
    - Otherwise, returns attendance percentage across ALL enrolled subjects.
    """
    # Verify student exists
    student = supabase.table("students").select("*").eq("id", student_id).execute()
    if not student.data:
        raise HTTPException(status_code=404, detail="Student not found.")

    if subject_id:
        stats = attendance_service.get_attendance_percentage(student_id, subject_id)
        return {"student": student.data[0], "attendance": stats}
    else:
        all_stats = attendance_service.get_all_subject_attendance(student_id)
        return {"student": student.data[0], "attendance_by_subject": all_stats}


@router.get("/{student_id}/punch-records")
async def get_punch_records(student_id: str, date: Optional[str] = None):
    """Get daily punch records for a student on a specific date."""
    from datetime import datetime
    if date is None:
        date = datetime.now().strftime("%Y-%m-%d")

    # Get attendance records for this student on this date
    result = (
        supabase.table("attendance")
        .select("id, subject_id, status, date, marked_at, subjects(name, code)")
        .eq("student_id", student_id)
        .eq("date", date)
        .order("marked_at")
        .execute()
    )

    records = []
    for row in (result.data or []):
        subj = row.get("subjects", {}) or {}
        records.append({
            "id": row["id"],
            "subject_id": row["subject_id"],
            "status": row["status"],
            "date": row["date"],
            "marked_at": row.get("marked_at"),
            "subject_name": subj.get("name", "Unknown"),
            "subject_code": subj.get("code", "—"),
        })

    return {"student_id": student_id, "date": date, "records": records}


@router.get("/{student_id}/weekly-activity")
async def get_weekly_activity(student_id: str):
    """Get attendance activity counts for the last 7 days to power the Time Spending chart."""
    from datetime import datetime, timedelta
    
    today = datetime.now()
    dates = [(today - timedelta(days=i)).strftime("%Y-%m-%d") for i in range(6, -1, -1)]
    
    # Get all attendance records for the last 7 days
    result = (
        supabase.table("attendance")
        .select("date, status")
        .eq("student_id", student_id)
        .in_("date", dates)
        .eq("status", "present")
        .execute()
    )

    # Count presents per day
    counts = {d: 0 for d in dates}
    for row in (result.data or []):
        counts[row["date"]] += 1
        
    activity = []
    day_names = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
    for d in dates:
        dt = datetime.strptime(d, "%Y-%m-%d")
        activity.append({
            "name": day_names[dt.isoweekday() % 7],
            "value": counts[d],
            "date": d
        })
        
    return {"activity": activity}


@router.delete("/{student_id}")
async def delete_student(student_id: str):
    """Delete a student and all their data (face encodings, attendance records)."""
    # Verify student exists
    student = supabase.table("students").select("id").eq("id", student_id).execute()
    if not student.data:
        raise HTTPException(status_code=404, detail="Student not found.")

    # Delete student (CASCADE will handle related records)
    supabase.table("students").delete().eq("id", student_id).execute()

    return {"success": True, "message": "Student and all related data deleted."}
