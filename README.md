# College Management System

A unified **Web and Mobile Application** designed to solve real-world communication, attendance, and academic tracking challenges for **Students, Faculty, Parents, and College Administration**.

---

## Core Features

### 1. One-Time Registration & Admin Approval
- **Single Registration:** Students, faculty, and parents register once with their basic details.
- **Admin Verification:** The college administrator reviews and approves every registration request before granting access.
- **Admin Panel:** Features a clean, authentic layout (such as a left-hand sidebar) where the admin manages everything—adding, editing, deleting, uploading, posting results, and sending notifications.

### 2. Daily Attendance & In-App Chat Alerts
- **Easy Attendance Marking:** Faculty open a daily attendance sheet on the web page showing class lists (Name, Roll Number, etc.) and mark students as **Present** or **Absent** per subject.
- **In-App Notifications (No External SMS/WhatsApp):** When a student is marked absent, an alert is sent directly through the system's built-in WhatsApp-style chat instead of external SMS or WhatsApp.
- **Parent Connectivity:** This chat is linked directly to parents so they receive an immediate in-app notification/message if their child is absent.

### 3. Notice Board & Action Center
- **Centralized Home Dashboard:** Circulars and notices from the college administration appear directly on the main dashboard.
- **Important Updates:** Displays timetables, schedules, events, programs, and exam notices.
- **Targeted Messaging:** Admins can send notices to everyone using **Select All** or select specific individuals (1 or 2 people/students) to send targeted alerts.

### 4. Faculty-Student Communication & Material Sharing
- **Subject-Based Access:** Faculty are assigned specific subjects so they can communicate directly with students enrolled in those classes.
- **Two-Way Sharing:** Both faculty and students can chat and share study materials, notes, and files easily.

### 5. Private / Individual Marks Sharing
- **Confidential Results:** After checking exam papers, faculty can publish marks directly on the platform so no student can see anyone else's scores.
- **Direct Delivery:** Each student privately receives only their own marks.

### 6. Parents Dashboard & Monthly Reports
- **Transparent Tracking:** Many students do not show their results at home; this dashboard gives parents clear visibility into their child's academic progress.
- **Complete Overview:** Parents can view monthly attendance (days present/absent), exam results, grades, and communicate via chat right from their login.

### 7. System Architecture & Additional Features
- **Cross-Platform Sync:** Both the **Web Portal** and **Mobile App** are fully connected and synced in real time.
- **Practical Problem-Solving:** Built to solve the everyday operational gaps faced by students, faculty, and college staff.
- **Future Enhancements:** Once the core objectives are built on a solid foundation, 3–5 extra value-adding features will be introduced step by step.

---

## Backend Architecture & Current Work (Django)

The backend is built with **Django (Python)** using **SQLite (`db.sqlite3`)** for local development, organized into modular apps under `backend/` (developed on the `backend-setup` branch).

### Project Structure & Apps
- **`config/`** — Project settings and root URL routing (`/admin/`, `accounts`, `academics`, `feature`, `chat`).
- **`accounts/`** — `Institution` model (supports both `School` and `College` modes), custom `User` model with roles (`Student`, `Faculty`, `Parent`, `Admin`, etc.) and `approval_status`, plus `ParentStudentLink`.
- **`academics/`** — Academic entities including `Batch`, `Department`, `Division`, `FacultyAssignment`, `Semester`, `Standard`, `Subject`, and `TimetableSlot`.
- **`feature/`** — Core modules such as `Assignment`, `AssignmentSubmission`, and `AttendanceRecord`.
- **`chat/`** — In-app messaging models (`ChatThread`, `ChatMessage`), consumers/routing, and API views:
  - `ChatThreadListView`
  - `ChatThreadMessagesView`
  - `TriggerAbsentAlertView`

### Completed Backend Setup & Fixes
- Fixed a circular URL import (`RecursionError` / `check_resolver` loop) in `chat/urls.py` and properly wired chat views.
- Configured root routing in `config/urls.py` for all apps and Django Admin.
- Verified unified Django Admin (`/admin/`) managing both School and College institutions via the `Institution` model and user roles/approvals.

---

## Getting Started (How to Run the Backend)

### 1. Navigate to Backend & Activate Virtual Environment
```powershell
cd D:\EducationHub\backend
# If the virtual environment is at the root (D:\EducationHub\.venv):
..\.venv\Scripts\Activate
python manage.py runserver 
