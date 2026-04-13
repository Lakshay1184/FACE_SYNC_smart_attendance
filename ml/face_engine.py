"""
Face Recognition Engine — core ML pipeline.

Uses the `face_recognition` library (built on dlib) for:
- Face detection (HOG-based for speed, CNN option for accuracy)
- 128-dimensional face encoding generation
- Face comparison with configurable tolerance

Achieves ~99.38% accuracy on LFW benchmark.
"""

import face_recognition
import numpy as np
from typing import Optional
from app.config import settings


class FaceEngine:
    """Core face recognition engine."""

    def __init__(self, tolerance: float = None, model: str = "hog"):
        """
        Args:
            tolerance: Distance threshold for face matching. Lower = stricter.
                       Default 0.45 (stricter than library default of 0.6).
            model: Detection model — 'hog' (fast, CPU) or 'cnn' (accurate, GPU).
        """
        self.tolerance = tolerance or settings.FACE_TOLERANCE
        self.model = model

    def detect_faces(self, image_path: str) -> list:
        """
        Detect all faces in an image.

        Args:
            image_path: Path to the image file.

        Returns:
            List of face location tuples (top, right, bottom, left).
        """
        image = face_recognition.load_image_file(image_path)
        face_locations = face_recognition.face_locations(image, model=self.model)
        return face_locations

    def detect_faces_from_bytes(self, image_bytes: bytes) -> list:
        """Detect faces from raw image bytes."""
        import io
        from PIL import Image

        img = Image.open(io.BytesIO(image_bytes))
        # Convert to RGB if needed (e.g., RGBA PNGs)
        if img.mode != "RGB":
            img = img.convert("RGB")
        image_array = np.array(img)
        face_locations = face_recognition.face_locations(image_array, model=self.model)
        return face_locations

    def generate_encoding(self, image_path: str) -> Optional[np.ndarray]:
        """
        Generate a 128-dimensional face encoding from an image.

        Args:
            image_path: Path to the image file.

        Returns:
            128-d numpy array encoding, or None if no face detected.
        """
        image = face_recognition.load_image_file(image_path)
        face_locations = face_recognition.face_locations(image, model=self.model)

        if not face_locations:
            return None

        # Use the first (largest) face detected
        encodings = face_recognition.face_encodings(image, known_face_locations=face_locations)
        if not encodings:
            return None

        return encodings[0]

    def generate_encoding_from_bytes(self, image_bytes: bytes) -> Optional[np.ndarray]:
        """Generate face encoding from raw image bytes."""
        import io
        from PIL import Image

        img = Image.open(io.BytesIO(image_bytes))
        if img.mode != "RGB":
            img = img.convert("RGB")
        image_array = np.array(img)

        face_locations = face_recognition.face_locations(image_array, model=self.model)
        if not face_locations:
            return None

        encodings = face_recognition.face_encodings(image_array, known_face_locations=face_locations)
        if not encodings:
            return None

        return encodings[0]

    def compare_faces(
        self,
        known_encodings: list[np.ndarray],
        unknown_encoding: np.ndarray,
    ) -> tuple[Optional[int], float]:
        """
        Compare an unknown face against a list of known encodings.

        Args:
            known_encodings: List of known 128-d face encodings.
            unknown_encoding: The unknown face encoding to match.

        Returns:
            Tuple of (best_match_index, confidence_score).
            Returns (None, 0.0) if no match found within tolerance.
            Confidence is calculated as (1 - distance), so higher = better match.
        """
        if not known_encodings:
            return None, 0.0

        # Calculate face distances (Euclidean)
        distances = face_recognition.face_distance(known_encodings, unknown_encoding)

        # Find the best match (smallest distance)
        best_match_idx = int(np.argmin(distances))
        best_distance = distances[best_match_idx]

        if best_distance <= self.tolerance:
            confidence = round(1.0 - best_distance, 4)
            return best_match_idx, confidence

        return None, 0.0

    def recognize_face(
        self,
        image_bytes: bytes,
        known_encodings: list[np.ndarray],
        student_ids: list[str],
    ) -> tuple[Optional[str], float]:
        """
        Recognize a face from image bytes against known student encodings.

        Args:
            image_bytes: Raw image bytes.
            known_encodings: List of known face encodings.
            student_ids: Corresponding student IDs for each encoding.

        Returns:
            Tuple of (student_id, confidence). (None, 0.0) if not recognized.
        """
        unknown_encoding = self.generate_encoding_from_bytes(image_bytes)
        if unknown_encoding is None:
            return None, 0.0

        match_idx, confidence = self.compare_faces(known_encodings, unknown_encoding)
        if match_idx is not None:
            return student_ids[match_idx], confidence

        return None, 0.0


# Singleton engine instance
face_engine = FaceEngine()
