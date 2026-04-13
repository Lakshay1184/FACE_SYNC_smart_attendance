"""
Background Scheduler — automatically opens/closes attendance windows
based on the timetable stored in Supabase.

Runs every 60 seconds to:
1. Check if any scheduled classes match the current day/time
2. Open attendance windows at class start times
3. Close expired windows and mark absentees
"""

import logging
from datetime import datetime
from apscheduler.schedulers.background import BackgroundScheduler
from apscheduler.triggers.interval import IntervalTrigger
import pytz

from app.config import settings
from app.database import supabase
from app.services.attendance_service import attendance_service

logger = logging.getLogger("scheduler")


def check_and_open_windows():
    """
    Check the schedule and open attendance windows for classes starting now.
    Called every 60 seconds by the background scheduler.
    """
    try:
        tz = pytz.timezone(settings.TIMEZONE)
        now = datetime.now(tz)
        current_day = now.weekday()  # 0=Monday
        current_time = now.strftime("%H:%M")

        logger.info(f"Scheduler tick: {now.strftime('%Y-%m-%d %H:%M:%S')} (Day {current_day})")

        # Find schedules matching current day and time
        schedules = (
            supabase.table("schedules")
            .select("id, subject_id, start_time")
            .eq("day_of_week", current_day)
            .execute()
        )

        if not schedules.data:
            return

        for schedule in schedules.data:
            # Compare start time (HH:MM) — match within the current minute
            schedule_time = schedule["start_time"][:5]  # "HH:MM:SS" -> "HH:MM"

            if schedule_time == current_time:
                # Check if window already opened for this schedule today
                today = now.date().isoformat()
                existing_window = (
                    supabase.table("attendance_windows")
                    .select("id")
                    .eq("schedule_id", schedule["id"])
                    .eq("date", today)
                    .execute()
                )

                if existing_window.data:
                    logger.info(f"Window already exists for schedule {schedule['id']} on {today}")
                    continue

                # Open new attendance window
                result = attendance_service.open_attendance_window(
                    schedule_id=schedule["id"],
                    subject_id=schedule["subject_id"],
                )
                logger.info(
                    f"Opened attendance window for schedule {schedule['id']}: {result['message']}"
                )

    except Exception as e:
        logger.error(f"Scheduler error (open_windows): {e}", exc_info=True)


def close_expired_windows():
    """
    Close all attendance windows that have expired and mark absentees.
    Called every 60 seconds by the background scheduler.
    """
    try:
        expired = attendance_service.get_expired_windows()

        for window in expired:
            result = attendance_service.close_attendance_window(window["id"])
            logger.info(f"Closed expired window {window['id']}: {result['message']}")

    except Exception as e:
        logger.error(f"Scheduler error (close_windows): {e}", exc_info=True)


def start_scheduler() -> BackgroundScheduler:
    """Initialize and start the background scheduler."""
    scheduler = BackgroundScheduler(
        timezone=pytz.timezone(settings.TIMEZONE),
    )

    # Check for new windows every 60 seconds
    scheduler.add_job(
        check_and_open_windows,
        trigger=IntervalTrigger(seconds=60),
        id="check_open_windows",
        name="Check and open attendance windows",
        replace_existing=True,
    )

    # Close expired windows every 60 seconds
    scheduler.add_job(
        close_expired_windows,
        trigger=IntervalTrigger(seconds=60),
        id="close_expired_windows",
        name="Close expired attendance windows",
        replace_existing=True,
    )

    scheduler.start()
    logger.info("Background scheduler started.")
    return scheduler
