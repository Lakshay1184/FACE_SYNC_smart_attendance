import io
import base64
from PIL import Image
from app.database import supabase

class RealFaceService:
    """
    Real face recognition service powered by dlib and the face_recognition library.
    Handles image decoding, face detection, and 128D facial encoding extraction.
    """
    
    def __init__(self):
        # We define a low tolerance to prevent false matches. 
        # face_recognition docs recommend 0.6. We use 0.5 for students.
        self.TOLERANCE = 0.5 

    def _decode_image(self, file_content: bytes) -> np.ndarray:
        """Decode a raw image stream into an RGB numpy array for face_recognition."""
        image = Image.open(io.BytesIO(file_content))
        if image.mode != "RGB":
            image = image.convert("RGB")
        return np.array(image)

    def get_face_encoding(self, file_content: bytes) -> list[float] | None:
        """
        Detects exactly one face in the image and returns its 128D encoding.
        Returns None if no face or multiple faces are found.
        """
        try:
            import numpy as np
            import face_recognition
            image_array = self._decode_image(file_content)
            
            # Find all face bounding boxes in the image
            face_locations = face_recognition.face_locations(image_array)
            
            if len(face_locations) == 0:
                print("No faces detected in image.")
                return None
                
            if len(face_locations) > 1:
                print(f"Multiple faces ({len(face_locations)}) detected. Registration requires exactly one.")
                return None
                
            # Compute face encodings for the single face found
            face_encodings = face_recognition.face_encodings(image_array, face_locations)
            
            if not face_encodings:
                return None
                
            # face_encodings[0] is a numpy array of 128 floats. 
            # Convert to standard Python float list for Supabase JSONB storage.
            return [float(x) for x in face_encodings[0]]
            
        except Exception as e:
            print(f"Error during face encoding: {str(e)}")
            return None

    def register_multiple_faces(self, student_id: str, image_bytes_list: list[bytes]) -> dict:
        """
        Processes multiple face images, extracts 128D encodings, and saves them
        to the face_encodings table. Returns a status summary.
        """
        encodings = []
        for i, img_bytes in enumerate(image_bytes_list):
            encoding = self.get_face_encoding(img_bytes)
            if encoding:
                encodings.append({
                    "student_id": student_id,
                    "encoding": encoding
                })
        
        if not encodings:
            return {
                "success": False,
                "message": "No valid faces detected in any of the provided images. Please try again with clear, well-lit photos."
            }
            
        # Save to database
        result = supabase.table("face_encodings").insert(encodings).execute()
        
        return {
            "success": True,
            "count": len(encodings),
            "message": f"Successfully registered {len(encodings)} face samples."
        }

    def recognize_face(self, image_data: bytes, subject_id: str) -> dict:
        """
        Main function used by attendance router.
        1. Fetches all students enrolled in the subject.
        2. Retrieves their registered encodings.
        3. Compares the input image against these encodings using dlib.
        """
        try:
            import numpy as np
            import face_recognition
        except ImportError:
            return {
                "success": False,
                "message": "Face recognition engine is not installed on this server. Please contact admin."
            }

        unknown_encoding = self.get_face_encoding(image_data)
        if unknown_encoding is None:
            return {
                "success": False,
                "message": "No face detected in the capture. Please look directly into the camera."
            }

        # 1. Get enrolled students
        enrolled = supabase.table("student_subjects").select("student_id").eq("subject_id", subject_id).execute()
        if not enrolled.data:
            return {"success": False, "message": "No students enrolled in this subject."}
            
        student_ids = [row["student_id"] for row in enrolled.data]
        
        # 2. Get encodings for these students
        encodings_result = (
            supabase.table("face_encodings")
            .select("student_id, encoding")
            .in_("student_id", student_ids)
            .execute()
        )
        
        if not encodings_result.data:
            return {"success": False, "message": "No registered face data found for enrolled students."}
            
        # 3. Batch comparison
        known_encodings = [np.array(row["encoding"]) for row in encodings_result.data]
        unknown_encoding_np = np.array(unknown_encoding)
        
        distances = face_recognition.face_distance(known_encodings, unknown_encoding_np)
        
        # Find the best match (minimum distance)
        if len(distances) == 0:
            return {"success": False, "message": "Face matching failed."}
            
        best_match_index = np.argmin(distances)
        min_distance = distances[best_match_index]
        
        if min_distance <= self.TOLERANCE:
            matched_student_id = encodings_result.data[best_match_index]["student_id"]
            # Confidence calculation (heuristic)
            confidence = round(float(1.0 - min_distance), 2)
            
            return {
                "success": True,
                "student_id": matched_student_id,
                "confidence": confidence,
                "message": "Face recognized successfully."
            }
            
        return {
            "success": False,
            "message": "Face not recognized. Please ensure you are registered correctly."
        }

# Singleton instance exported for use
face_service = RealFaceService()
