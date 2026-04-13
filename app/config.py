"""
Application configuration — loads settings from .env file.
"""

import os
from dotenv import load_dotenv

load_dotenv()


class Settings:
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "")
    SUPABASE_ANON_KEY: str = os.getenv("SUPABASE_ANON_KEY", "")
    FACE_TOLERANCE: float = float(os.getenv("FACE_TOLERANCE", "0.45"))
    MAX_ATTENDANCE_WINDOW_MINUTES: int = int(os.getenv("MAX_ATTENDANCE_WINDOW_MINUTES", "5"))
    TIMEZONE: str = os.getenv("TIMEZONE", "Asia/Kolkata")
    FACE_IMAGES_DIR: str = os.path.join(os.path.dirname(os.path.dirname(__file__)), "face_images")

    def __init__(self):
        if not self.SUPABASE_URL or not self.SUPABASE_ANON_KEY:
            raise ValueError("SUPABASE_URL and SUPABASE_ANON_KEY must be set in .env")
        os.makedirs(self.FACE_IMAGES_DIR, exist_ok=True)


settings = Settings()
