"""
Attendance Router — API endpoints for face-based attendance marking and statistics.
"""

from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from typing import Optional

from app.services.face_service import face_service
from app.services.attendance_service import attendance_service
from app.database import supabase

router = APIRouter(prefix="/attendance", tags=["Attendance"])


@router.post("/mark")
async def mark_attendance(
    image: UploadFile = File(..., description="Face image for recognition"),
    subject_code: str = Form(..., description="Subject code, e.g. MATH101"),
):
    """
    Mark attendance via face recognition.

    Flow:
    1. Look up subject by code
    2. Check if an attendance window is active for that subject
    3. Recognize the face against enrolled students
    4. If recognized, mark the student as present
    5. If not recognized or no window active, return error

    The attendance window must be open (within the 5-minute window after
    the scheduled class start time).
    """
    # Resolve subject
    subject_result = (
        supabase.table("subjects")
        .select("id, name, code")
        .eq("code", subject_code)
        .execute()
    )
    if not subject_result.data:
        raise HTTPException(status_code=404, detail=f"Subject with code '{subject_code}' not found.")

    subject = subject_result.data[0]
    subject_id = subject["id"]

    # Check active window
    window = attendance_service.get_active_window(subject_id)
    if not window:
        raise HTTPException(
            status_code=400,
            detail="No active attendance window for this subject. Attendance can only be marked during the 5-minute window.",
        )

    # Recognize face
    image_bytes = await image.read()
    recognition = face_service.recognize_face(image_bytes, subject_id=subject_id)

    if not recognition["success"]:
        raise HTTPException(
            status_code=400,
            detail=f"Face recognition failed: {recognition['message']}",
        )

    student_id = recognition["student_id"]
    confidence = recognition["confidence"]

    # Get student info
    student_info = supabase.table("students").select("name, roll_number").eq("id", student_id).execute()
    student_name = student_info.data[0]["name"] if student_info.data else "Unknown"
    student_roll = student_info.data[0]["roll_number"] if student_info.data else "Unknown"

    # Mark present
    mark_result = attendance_service.mark_present(student_id, subject_id)

    return {
        "recognition": {
            "student_id": student_id,
            "student_name": student_name,
            "roll_number": student_roll,
            "confidence": confidence,
        },
        "attendance": mark_result,
        "subject": subject,
    }


@router.post("/window/open")
async def open_window(
    schedule_id: str = Form(...),
    subject_id: str = Form(...),
):
    """
    Manually open an attendance window for a scheduled class.
    The window will automatically close after 5 minutes.

    Typically this is triggered by the background scheduler, but
    teachers can also trigger it manually.
    """
    result = attendance_service.open_attendance_window(schedule_id, subject_id)

    if not result["success"]:
        raise HTTPException(status_code=500, detail=result["message"])

    return result


@router.post("/window/{window_id}/close")
async def close_window(window_id: str):
    """
    Manually close an attendance window.
    All students who haven't marked attendance will be marked absent.
    """
    result = attendance_service.close_attendance_window(window_id)

    if not result["success"]:
        raise HTTPException(status_code=500, detail=result["message"])

    return result


@router.get("/window/active/{subject_code}")
async def get_active_window(subject_code: str):
    """Check if there's an active attendance window for a subject."""
    subject_result = (
        supabase.table("subjects")
        .select("id")
        .eq("code", subject_code)
        .execute()
    )
    if not subject_result.data:
        raise HTTPException(status_code=404, detail="Subject not found.")

    window = attendance_service.get_active_window(subject_result.data[0]["id"])

    return {
        "has_active_window": window is not None,
        "window": window,
    }


@router.get("/subject/{subject_code}/summary")
async def get_subject_summary(subject_code: str, date: Optional[str] = None):
    """Get attendance summary for a subject on a specific date (default today)."""
    subject_result = (
        supabase.table("subjects")
        .select("id, name")
        .eq("code", subject_code)
        .execute()
    )
    if not subject_result.data:
        raise HTTPException(status_code=404, detail="Subject not found.")

    subject = subject_result.data[0]
    summary = attendance_service.get_subject_attendance_summary(subject["id"], date)
    summary["subject_name"] = subject["name"]

    return summary


@router.get("/student/{student_id}/all")
async def get_student_all_attendance(student_id: str):
    """
    Get attendance percentage for a student across ALL enrolled subjects.
    Returns total % for each subject the student is enrolled in.
    """
    all_stats = attendance_service.get_all_subject_attendance(student_id)

    if not all_stats:
        return {
            "student_id": student_id,
            "message": "No enrollment or attendance data found.",
            "subjects": [],
        }

    # Calculate overall percentage across all subjects
    total_classes = sum(s["total_classes"] for s in all_stats)
    total_present = sum(s["present_count"] for s in all_stats)
    overall_pct = round((total_present / total_classes) * 100, 2) if total_classes > 0 else 0.0

    return {
        "student_id": student_id,
        "overall_percentage": overall_pct,
        "total_classes": total_classes,
        "total_present": total_present,
        "subjects": all_stats,
    }
