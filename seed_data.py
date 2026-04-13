"""
Seed script — Populates the database with real timetable data from
the user's 6 CSE - AI & ML (Section G) schedule.

Usage: python seed_data.py
"""
import os, sys
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import supabase

def get_or_create(table, match_col, match_val, data):
    """Insert if not exists, return row."""
    res = supabase.table(table).select("*").eq(match_col, match_val).execute()
    if res.data:
        return res.data[0]
    res = supabase.table(table).insert(data).execute()
    return res.data[0]

def seed():
    print("🔄 Seeding real timetable data...")

    # ── Teachers ──
    teachers = {}
    teacher_list = [
        ("Dr. Sonali Goyal", "sonali.goyal@uni.edu"),
        ("Dr. Kamal Malik", "kamal.malik@uni.edu"),
        ("Er. Praveen Kumar", "praveen.kumar@uni.edu"),
        ("Mr. Arun Sareen", "arun.sareen@uni.edu"),
        ("Mr. Shubham", "shubham@uni.edu"),
        ("Mr. Parshant", "parshant@uni.edu"),
        ("Dr. Aayush Srivastava", "aayush.srivastava@uni.edu"),
        ("Dr. Monika Gulati", "monika.gulati@uni.edu"),
        ("Dr. Rupesh Kumar", "rupesh.kumar@uni.edu"),
        ("Ms. Kajal Jain", "kajal.jain@uni.edu"),
        ("Dr. Ritu Aggarwal", "ritu.aggarwal@uni.edu"),
        ("Dr. Prachi Garg", "prachi.garg@uni.edu"),
        ("Dr. Satyaveer Singh", "satyaveer.singh@uni.edu"),
    ]
    for name, email in teacher_list:
        t = get_or_create("teachers", "email", email, {"name": name, "email": email})
        teachers[name] = t["id"]
        print(f"  ✅ Teacher: {name}")

    # ── Subjects ──
    subjects = {}
    subject_list = [
        ("BCSE-803L", "Machine Learning Lab"),
        ("BCSE-803", "Machine Learning"),
        ("BCSE-515", "Computer Networks"),
        ("BCIV-180", "Environmental Science"),
        ("BPD-II", "Personality Development II"),
        ("CSE-821", "Deep Learning"),
        ("CSE-821L", "Deep Learning Lab"),
        ("BHUM-005", "Indian Constitution"),
        ("BHUM-116", "Professional Ethics"),
        ("BCSE-602", "Compiler Design"),
        ("BCSE-602L", "Compiler Design Lab"),
        ("BCSE-622", "Software Engineering"),
        ("BCSE-622L", "Software Engineering Lab"),
        ("BCSE-654", "Cloud Computing"),
        ("BCSE-673", "IoT"),
        ("BCSE-673L", "IoT Lab"),
        ("PR-IV", "Project IV"),
    ]
    for code, name in subject_list:
        s = get_or_create("subjects", "code", code, {"code": code, "name": name})
        subjects[code] = s["id"]
        print(f"  ✅ Subject: {code} — {name}")

    # ── Schedules (6 CSE - AI & ML G section) ──
    # day_of_week: 0=Monday ... 4=Friday
    # Clearing old schedules first
    supabase.table("schedules").delete().neq("id", "00000000-0000-0000-0000-000000000000").execute()
    print("\n  🗑️  Cleared old schedules")

    schedule_entries = [
        # MONDAY (0)
        (0, "08:40", "09:40", "BCSE-803L", "Dr. Sonali Goyal"),
        (0, "09:40", "10:40", "BCSE-803L", "Dr. Sonali Goyal"),
        (0, "10:40", "11:40", "BCSE-515", "Dr. Kamal Malik"),
        (0, "12:40", "13:40", "BCIV-180", "Er. Praveen Kumar"),
        (0, "13:40", "14:40", "BPD-II", "Mr. Arun Sareen"),

        # TUESDAY (1)
        (1, "09:40", "10:40", "BCSE-515", "Dr. Kamal Malik"),
        (1, "12:40", "13:40", "BPD-II", "Mr. Shubham"),
        (1, "13:40", "14:40", "BPD-II", "Mr. Parshant"),
        (1, "14:40", "15:40", "BCSE-515", "Dr. Kamal Malik"),

        # WEDNESDAY (2)
        (2, "08:40", "09:40", "CSE-821L", "Dr. Aayush Srivastava"),
        (2, "09:40", "10:40", "CSE-821L", "Dr. Aayush Srivastava"),

        # THURSDAY (3)
        (3, "13:40", "14:40", "BHUM-005", "Dr. Monika Gulati"),
        (3, "14:40", "15:40", "BHUM-116", "Dr. Rupesh Kumar"),

        # FRIDAY (4)
        (4, "08:40", "09:40", "CSE-821", "Dr. Aayush Srivastava"),
        (4, "09:40", "10:40", "BCSE-803", "Dr. Sonali Goyal"),
        (4, "10:40", "11:40", "BCSE-515", "Dr. Kamal Malik"),
        (4, "12:40", "13:40", "BHUM-005", "Dr. Monika Gulati"),
        (4, "13:40", "14:40", "CSE-821", "Dr. Aayush Srivastava"),
        (4, "14:40", "15:40", "BCSE-803", "Dr. Sonali Goyal"),
    ]

    for day, start, end, subj_code, teacher_name in schedule_entries:
        data = {
            "day_of_week": day,
            "start_time": start,
            "end_time": end,
            "subject_id": subjects[subj_code],
            "teacher_id": teachers[teacher_name],
        }
        supabase.table("schedules").insert(data).execute()

    day_names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]
    print(f"\n  📅 Inserted {len(schedule_entries)} schedule entries across Mon-Fri")

    # Print summary
    for day_idx, day_name in enumerate(day_names):
        day_entries = [e for e in schedule_entries if e[0] == day_idx]
        print(f"    {day_name}: {len(day_entries)} classes")

    print("\n✅ Seed complete! Your real timetable is now in the database.")
    print("   The attendance popup will trigger at exact class start times.")

if __name__ == "__main__":
    seed()
