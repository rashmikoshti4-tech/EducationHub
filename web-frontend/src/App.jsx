import { useState } from "react";
import FacultyDashboard from "./components/FacultyDashboard";
import StudentParentDashboard from "./components/StudentParentDashboard";
import SmartAttendanceView from "./components/SmartAttendanceView";

export default function App() {
  const [activeTab, setActiveTab] = useState("faculty-dash");

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", color: "#0f172a" }}>
      <div
        style={{
          padding: "12px 20px",
          background: "#ffffff",
          borderBottom: "1px solid #cbd5e1",
          display: "flex",
          flexWrap: "wrap",
          gap: "10px"
        }}
      >
        <button
          type="button"
          onClick={() => setActiveTab("faculty-dash")}
          style={{ padding: "6px 14px", cursor: "pointer", fontWeight: activeTab === "faculty-dash" ? "bold" : "normal" }}
        >
          Faculty Dashboard
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("student-dash")}
          style={{ padding: "6px 14px", cursor: "pointer", fontWeight: activeTab === "student-dash" ? "bold" : "normal" }}
        >
          Student / Parent Dashboard
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("att-faculty")}
          style={{ padding: "6px 14px", cursor: "pointer", fontWeight: activeTab === "att-faculty" ? "bold" : "normal" }}
        >
          Attendance (Faculty)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("att-student")}
          style={{ padding: "6px 14px", cursor: "pointer", fontWeight: activeTab === "att-student" ? "bold" : "normal" }}
        >
          Attendance (Student/Parent)
        </button>
      </div>

      {activeTab === "faculty-dash" && <FacultyDashboard />}
      {activeTab === "student-dash" && <StudentParentDashboard roleLabel="Student" />}
      {activeTab === "att-faculty" && <SmartAttendanceView viewRole="faculty" />}
      {activeTab === "att-student" && <SmartAttendanceView viewRole="student" />}
    </div>
  );
}