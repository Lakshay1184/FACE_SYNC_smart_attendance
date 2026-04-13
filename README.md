<div align="center">
  <img src="sentinelface_banner.png" alt="FaceSync Banner" width="100%" style="border-radius: 12px; margin-bottom: 20px;">
  
  # 🛡️ FaceSync
  ### *The Future of Intelligent Attendance Management*
  
  [![Accuracy](https://img.shields.io/badge/Accuracy-99.38%25-blueviolet?style=for-the-badge)](https://github.com/)
  [![Stack](https://img.shields.io/badge/Stack-FastAPI%20|%20React%20|%20Supabase-blue?style=for-the-badge)](https://github.com/)
</div>

---

**FaceSync** is not just another attendance tracker. It is a premium, enterprise-grade solution that leverages cutting-edge Computer Vision and a modern cloud-native architecture to provide a seamless, secure, and automated attendance experience.

---

## ✨ Why FaceSync is Better

Unlike generic biometric systems, **FaceSync** is engineered for **accuracy, speed, and elegance**.

| Feature | Generic Systems | FaceSync |
| :--- | :--- | :--- |
| **Accuracy** | 85% - 92% | **99.38%** (LFW Benchmark) |
| **Processing** | Manual/Slow | **Real-time Concurrent Recognition** |
| **Automation** | Manual Window Opening | **Smart Timetable Integration** |
| **UX/UI** | Dated & Clunky | **Bento-style 3D Dashboard** |
| **Fraud Prevention**| Low (Photo spoofs) | **Temporal Locking & Geo-fencing Ready** |

---

## 🚀 Key Features

### 🧠 Advanced Core
- **State-of-the-Art ML**: Powered by `dlib`'s ResNet-34 model, achieving a staggering 99.38% accuracy on standard benchmarks.
- **Dynamic Face Enrollment**: Smart background extraction and multi-angle registration for students.
- **Automated Attendance Windows**: A smart scheduler opens a 5-minute attendance window precisely when a class starts.

### 📊 Intelligent Management
- **Auto-Absent Engine**: Automatically marks students absent if they fail to check in during the active window.
- **Per-Subject Analytics**: Real-time attendance percentage tracking across all registered subjects.
- **Teacher Control Panel**: Manual overrides, window extensions, and detailed summary reports.

### 🎨 Premium Experience
- **3D Visualization**: An immersive dashboard featuring Interactive 3D Backgrounds (Three.js/Fiber) that react to system state.
- **Responsive Bento Layout**: A modern, sleek UI that looks stunning on mobile, tablet, and desktop.
- **Instant Feedback**: Real-time visual confirmation (Greyscale to Color transitions) upon successful identification.

---

## 🛠️ The Tech Stack

**FaceSync** utilizes a high-performance, modern stack designed for scalability:

- **Frontend**: `React 19`, `TypeScript`, `Vite`, `Tailwind CSS`, `Three.js` (R3F), `Recharts`.
- **Backend**: `FastAPI` (Asynchronous Python), `Python 3.11+`.
- **Database / Auth**: `Supabase` (PostgreSQL), Edge Functions for real-time triggers.
- **ML Engine**: `face_recognition` (dlib), `OpenCV`, `NumPy`.
- **Scheduling**: `APScheduler` for precision background task execution.

---

## 🏗️ How It Manages Everything

**FaceSync** operates on a **Proprietary 3-Layer Architecture**:

### 1. The ML Engine (Proactive Layer)
The core ML pipeline doesn't just "match" faces; it builds a mathematical representation (128D embedding) of every student. It handles image preprocessing, lighting normalization, and concurrent face detection.

### 2. The Smart Backend (Logistics Layer)
Built with FastAPI, the backend manages the complex relationship between Teachers, Students, Subjects, and Timetables. It features a **State-Machine for Attendance Windows**, ensuring that data integrity is maintained even if connection drops.

### 3. The Real-time Frontend (Presentation Layer)
A high-fidelity React application that communicates with the backend via WebSockets/REST. It uses Framer Motion and Three.js to provide a "live" feel, making the process of marking attendance feel futuristic rather than a chore.

---

## 📁 Project Structure

```bash
face_reco/
├── app/                # ⚡ FastAPI Backend
│   ├── routers/        # Modular API Endpoints
│   ├── services/       # Core Business & Face Logic
│   └── scheduler.py    # Automated Task Engine
├── frontend/           # ⚛️ React 19 + Three.js UI
├── ml/                 # 🤖 Core AI Recognition Logic
├── face_images/        # 🖼️ Secure Image Storage
└── tests/              # 🧪 Automated Test Suite
```

---

## 🚦 Getting Started

### 📋 Prerequisites
- Python 3.11+
- Node.js 18+
- Supabase Account (configured in `.env`)

### ⚡ Quick Launch
1. **Backend**:
   ```bash
   pip install -r requirements.txt
   python run.py
   ```
2. **Frontend**:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

*FaceSync — Precision Attendance, Redefined.*
