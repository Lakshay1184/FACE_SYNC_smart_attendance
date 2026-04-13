"""
Attendance Service — business logic for attendance management.

Handles:
- Opening/closing attendance windows
- Marking attendance (present/absent)
- Auto-absent marking when window expires
- Attendance percentage calculation per subject per student
"""

from datetime import datetime, timedelta, date
from typing import Optional
import pytz

from app.database import supabase
from app.config import settings


class AttendanceService:
    """Core attendance business logic."""

    def __init__(self):
        self.tz = pytz.timezone(settings.TIMEZONE)
        self.window_minutes = settings.MAX_ATTENDANCE_WINDOW_MINUTES

    def _now(self) -> datetime:
        """Get current time in configured timezone."""
        return datetime.now(self.tz)

    # ──────────────────────────────────────────────
    # Attendance Window Management
    # ──────────────────────────────────────────────

    def open_attendance_window(self, schedule_id: str, subject_id: str) -> dict:
        """
        Open a new attendance window for a scheduled class.
        Window auto-closes after MAX_ATTENDANCE_WINDOW_MINUTES.

        Returns:
            Created window data dict.
        """
        now = self._now()
        closes_at = now + timedelta(minutes=self.window_minutes)

        window_data = {
            "schedule_id": schedule_id,
            "subject_id": subject_id,
            "opened_at": now.isoformat(),
            "closes_at": closes_at.isoformat(),
            "is_active": True,
            "date": now.date().isoformat(),
        }

        result = supabase.table("attendance_windows").insert(window_data).execute()

        if result.data:
            return {
                "success": True,
                "window": result.data[0],
                "message": f"Attendance window opened. Closes at {closes_at.strftime('%H:%M:%S')}",
            }

        return {"success": False, "window": None, "message": "Failed to open attendance window."}

    def close_attendance_window(self, window_id: str) -> dict:
        """Close an attendance window and mark absent students."""
        # Mark window as inactive
        supabase.table("attendance_windows").update(
            {"is_active": False}
        ).eq("id", window_id).execute()

        # Get window details
        window_result = (
            supabase.table("attendance_windows")
            .select("*")
            .eq("id", window_id)
            .execute()
        )

        if not window_result.data:
            return {"success": False, "message": "Window not found."}

        window = window_result.data[0]
        subject_id = window["subject_id"]
        schedule_id = window["schedule_id"]
        window_date = window["date"]

        # Mark absent: find enrolled students who haven't marked attendance
        self._mark_absentees(window_id, subject_id, schedule_id, window_date)

        return {"success": True, "message": "Attendance window closed. Absentees marked."}

    def _mark_absentees(
        self,
        window_id: str,
        subject_id: str,
        schedule_id: str,
        window_date: str,
    ):
        """Mark all enrolled students who didn't mark attendance as absent."""
        # Get all enrolled students for this subject
        enrolled = (
            supabase.table("student_subjects")
            .select("student_id")
            .eq("subject_id", subject_id)
            .execute()
        )

        if not enrolled.data:
            return

        enrolled_ids = {row["student_id"] for row in enrolled.data}

        # Get students who already marked attendance for this window
        marked = (
            supabase.table("attendance")
            .select("student_id")
            .eq("window_id", window_id)
            .execute()
        )

        marked_ids = {row["student_id"] for row in marked.data} if marked.data else set()

        # Mark absent for those who didn't attend
        absent_ids = enrolled_ids - marked_ids

        if absent_ids:
            absent_records = [
                {
                    "student_id": sid,
                    "subject_id": subject_id,
                    "schedule_id": schedule_id,
                    "window_id": window_id,
                    "status": "absent",
                    "marked_at": None,
                    "date": window_date,
                }
                for sid in absent_ids
            ]
            supabase.table("attendance").insert(absent_records).execute()

    def get_active_window(self, subject_id: str) -> Optional[dict]:
        """Get the currently active attendance window for a subject."""
        now = self._now()

        result = (
            supabase.table("attendance_windows")
            .select("*")
            .eq("subject_id", subject_id)
            .eq("is_active", True)
            .gte("closes_at", now.isoformat())
            .execute()
        )

        if result.data:
            return result.data[0]
        return None

    def get_expired_windows(self) -> list:
        """Get all attendance windows that have expired but are still active."""
        now = self._now()

        result = (
            supabase.table("attendance_windows")
            .select("*")
            .eq("is_active", True)
            .lt("closes_at", now.isoformat())
            .execute()
        )

        return result.data if result.data else []

    # ──────────────────────────────────────────────
    # Mark Attendance
    # ──────────────────────────────────────────────

    def mark_present(self, student_id: str, subject_id: str) -> dict:
        """
        Mark a student as present.
        - Checks if attendance window is open
        - Checks if student is enrolled in subject
        - Checks if already marked for this window
        - Creates attendance record with status='present'
        """
        # Check active window
        window = self.get_active_window(subject_id)
        if not window:
            return {
                "success": False,
                "message": "No active attendance window. Attendance can only be marked during the 5-minute window.",
            }

        now = self._now()
        closes_at = datetime.fromisoformat(window["closes_at"])
        if now > closes_at:
            return {
                "success": False,
                "message": "Attendance window has expired.",
            }

        # Check enrollment
        enrollment = (
            supabase.table("student_subjects")
            .select("id")
            .eq("student_id", student_id)
            .eq("subject_id", subject_id)
            .execute()
        )

        if not enrollment.data:
            return {
                "success": False,
                "message": "Student is not enrolled in this subject.",
            }

        # Check if already marked
        existing = (
            supabase.table("attendance")
            .select("id, status")
            .eq("student_id", student_id)
            .eq("window_id", window["id"])
            .execute()
        )

        if existing.data:
            return {
                "success": False,
                "message": f"Attendance already marked as '{existing.data[0]['status']}' for this window.",
            }

        # Mark present
        attendance_data = {
            "student_id": student_id,
            "subject_id": subject_id,
            "schedule_id": window["schedule_id"],
            "window_id": window["id"],
            "status": "present",
            "marked_at": now.isoformat(),
            "date": window["date"],
        }

        result = supabase.table("attendance").insert(attendance_data).execute()

        if result.data:
            return {
                "success": True,
                "message": "Attendance marked as present.",
                "attendance": result.data[0],
            }

        return {"success": False, "message": "Failed to mark attendance."}

    # ──────────────────────────────────────────────
    # Attendance Statistics
    # ──────────────────────────────────────────────

    def get_attendance_percentage(self, student_id: str, subject_id: str) -> dict:
        """
        Calculate attendance percentage for a student in a subject.

        Returns:
            Dict with total_classes, present_count, absent_count, percentage.
        """
        result = (
            supabase.table("attendance")
            .select("status")
            .eq("student_id", student_id)
            .eq("subject_id", subject_id)
            .execute()
        )

        if not result.data:
            return {
                "student_id": student_id,
                "subject_id": subject_id,
                "total_classes": 0,
                "present_count": 0,
                "absent_count": 0,
                "percentage": 0.0,
            }

        total = len(result.data)
        present = sum(1 for r in result.data if r["status"] == "present")
        absent = total - present
        percentage = round((present / total) * 100, 2) if total > 0 else 0.0

        return {
            "student_id": student_id,
            "subject_id": subject_id,
            "total_classes": total,
            "present_count": present,
            "absent_count": absent,
            "percentage": percentage,
        }

    def get_all_subject_attendance(self, student_id: str) -> list[dict]:
        """
        Get attendance percentage for a student across ALL enrolled subjects.

        Returns:
            List of dicts with subject info and attendance percentage.
        """
        # Get all enrolled subjects
        enrollments = (
            supabase.table("student_subjects")
            .select("subject_id, subjects(id, name, code)")
            .eq("student_id", student_id)
            .execute()
        )

        if not enrollments.data:
            return []

        results = []
        for enrollment in enrollments.data:
            subject = enrollment.get("subjects", {})
            subject_id = enrollment["subject_id"]

            stats = self.get_attendance_percentage(student_id, subject_id)
            stats["subject_name"] = subject.get("name", "Unknown")
            stats["subject_code"] = subject.get("code", "Unknown")
            results.append(stats)

        return results

    def get_subject_attendance_summary(self, subject_id: str, target_date: str = None) -> dict:
        """
        Get attendance summary for a subject on a specific date (or today).

        Returns:
            Dict with total students, present, absent counts.
        """
        if target_date is None:
            target_date = self._now().date().isoformat()

        result = (
            supabase.table("attendance")
            .select("student_id, status")
            .eq("subject_id", subject_id)
            .eq("date", target_date)
            .execute()
        )

        if not result.data:
            return {
                "subject_id": subject_id,
                "date": target_date,
                "total_students": 0,
                "present": 0,
                "absent": 0,
            }

        total = len(result.data)
        present = sum(1 for r in result.data if r["status"] == "present")
        absent = total - present

        return {
            "subject_id": subject_id,
            "date": target_date,
            "total_students": total,
            "present": present,
            "absent": absent,
        }


# Singleton
attendance_service = AttendanceService()
