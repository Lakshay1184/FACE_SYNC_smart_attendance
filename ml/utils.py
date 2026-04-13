"""
ML utilities — image preprocessing and encoding serialization.
"""

import numpy as np
from PIL import Image
import io


def preprocess_image(image_bytes: bytes, max_size: int = 1024) -> bytes:
    """
    Preprocess an image for face recognition.
    - Convert to RGB
    - Resize if larger than max_size while maintaining aspect ratio
    - Returns processed image as bytes

    Args:
        image_bytes: Raw image bytes.
        max_size: Maximum dimension (width or height) in pixels.

    Returns:
        Processed image as JPEG bytes.
    """
    img = Image.open(io.BytesIO(image_bytes))

    # Convert to RGB
    if img.mode != "RGB":
        img = img.convert("RGB")

    # Resize if too large (maintains aspect ratio)
    if max(img.size) > max_size:
        ratio = max_size / max(img.size)
        new_size = (int(img.size[0] * ratio), int(img.size[1] * ratio))
        img = img.resize(new_size, Image.LANCZOS)

    # Save to bytes
    buffer = io.BytesIO()
    img.save(buffer, format="JPEG", quality=95)
    buffer.seek(0)
    return buffer.read()


def encoding_to_json(encoding: np.ndarray) -> list:
    """Convert a numpy face encoding to a JSON-serializable list."""
    return encoding.tolist()


def json_to_encoding(encoding_list: list) -> np.ndarray:
    """Convert a JSON list back to a numpy face encoding."""
    return np.array(encoding_list, dtype=np.float64)


def validate_face_image(image_bytes: bytes) -> dict:
    """
    Validate that an image is suitable for face recognition.

    Returns:
        Dict with 'valid' (bool), 'message' (str), and 'details' (dict).
    """
    try:
        img = Image.open(io.BytesIO(image_bytes))
    except Exception:
        return {
            "valid": False,
            "message": "Invalid image file",
            "details": {}
        }

    width, height = img.size
    details = {
        "width": width,
        "height": height,
        "format": img.format,
        "mode": img.mode,
    }

    if width < 80 or height < 80:
        return {
            "valid": False,
            "message": "Image too small. Minimum 80x80 pixels required.",
            "details": details,
        }

    if width > 4096 or height > 4096:
        return {
            "valid": False,
            "message": "Image too large. Maximum 4096x4096 pixels.",
            "details": details,
        }

    return {
        "valid": True,
        "message": "Image is valid",
        "details": details,
    }
