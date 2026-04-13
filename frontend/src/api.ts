// API endpoints for Face Recognition Attendance System
// Routes through Vite proxy (/api) to avoid CORS

export const API_BASE = '/api';

export interface StudentStats {
  student_id: string;
  overall_percentage: number;
  total_classes: number;
  total_present: number;
  subjects: Array<{
    subject_id: string;
    subject_code: string;
    subject_name: string;
    total_classes: number;
    present_count: number;
    absent_count: number;
    percentage: number;
    attendance_percentage: number; // alias
  }>;
}

export interface TimetableEntry {
  id: string;
  subject_id: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  room: string;
  subjects?: {
    name: string;
    code: string;
  };
  teachers?: {
    name: string;
  };
}

export const faceApi = {
  getStudentStats: async (studentId: string): Promise<StudentStats> => {
    const res = await fetch(`${API_BASE}/attendance/student/${studentId}/all`);
    if (!res.ok) throw new Error('Failed to fetch student stats');
    const data = await res.json();
    // Normalize: backend returns 'percentage', frontend expects 'attendance_percentage'
    if (data.subjects) {
      data.subjects = data.subjects.map((s: any) => ({
        ...s,
        attendance_percentage: s.percentage ?? s.attendance_percentage ?? 0,
      }));
    }
    return data;
  },

  getSchedules: async (dayOfWeek?: number): Promise<TimetableEntry[]> => {
    const url = dayOfWeek !== undefined
      ? `${API_BASE}/teachers/schedules/all?day_of_week=${dayOfWeek}`
      : `${API_BASE}/teachers/schedules/all`;
    const res = await fetch(url);
    if (!res.ok) {
        console.warn('Failed to fetch schedules');
        return [];
    }
    const data = await res.json();
    return data.schedules || [];
  },

  checkActiveWindow: async (subjectCode: string) => {
    const res = await fetch(`${API_BASE}/attendance/window/active/${subjectCode}`);
    if (!res.ok) throw new Error('Failed to check active window');
    return res.json();
  },

  registerStudent: async (name: string, email: string, rollNumber: string, semester: string, section: string, images: File[]) => {
    const formData = new FormData();
    formData.append('name', name);
    formData.append('email', email);
    formData.append('roll_number', rollNumber);
    formData.append('semester', semester);
    formData.append('section', section);
    images.forEach(img => formData.append('images', img));

    const res = await fetch(`${API_BASE}/students/register`, {
      method: 'POST',
      body: formData,
    });
    
    if (!res.ok) {
        const error = await res.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(error.detail || 'Failed to register student');
    }
    return res.json();
  },

  markAttendance: async (imageBlob: Blob, subjectCode: string) => {
    const formData = new FormData();
    formData.append('image', imageBlob, 'capture.jpg');
    formData.append('subject_code', subjectCode);

    const res = await fetch(`${API_BASE}/attendance/mark`, {
      method: 'POST',
      body: formData,
    });

    if (!res.ok) {
        const error = await res.json().catch(() => ({ detail: 'Unknown error' }));
        throw new Error(error.detail || 'Failed to mark attendance');
    }
    return res.json();
  },

  loginStudent: async (email: string, rollNumber: string) => {
    const res = await fetch(`${API_BASE}/students/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, roll_number: rollNumber }),
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({ detail: 'Login failed' }));
      throw new Error(error.detail || 'Invalid email or roll number');
    }
    return res.json();
  },

  loginTeacher: async (email: string) => {
    const res = await fetch(`${API_BASE}/teachers/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });

    if (!res.ok) {
      const error = await res.json().catch(() => ({ detail: 'Login failed' }));
      throw new Error(error.detail || 'Teacher account not found');
    }
    return res.json();
  }
};
