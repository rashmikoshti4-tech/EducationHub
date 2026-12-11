import { useState } from "react";
import FacultyDashboard from "./components/FacultyDashboard";
import StudentParentDashboard from "./components/StudentParentDashboard";
import SmartAttendanceView from "./components/SmartAttendanceView";
import MarksAndResultView from "./components/MarksAndResultView";
import TargetedNoticeBoard from "./components/TargetedNoticeBoard";
import LeaveManagementView from "./components/LeaveManagementView";
import FeesHelpdeskAuditView from "./components/FeesHelpdeskAuditView";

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
        <button
          type="button"
          onClick={() => setActiveTab("marks-faculty")}
          style={{ padding: "6px 14px", cursor: "pointer", fontWeight: activeTab === "marks-faculty" ? "bold" : "normal" }}
        >
          Marks Entry (Faculty)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("result-admin")}
          style={{ padding: "6px 14px", cursor: "pointer", fontWeight: activeTab === "result-admin" ? "bold" : "normal" }}
        >
          Result Publish (Admin)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("result-student")}
          style={{ padding: "6px 14px", cursor: "pointer", fontWeight: activeTab === "result-student" ? "bold" : "normal" }}
        >
          Private Result (Student)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("notices")}
          style={{ padding: "6px 14px", cursor: "pointer", fontWeight: activeTab === "notices" ? "bold" : "normal" }}
        >
          Notice Board
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("leaves")}
          style={{ padding: "6px 14px", cursor: "pointer", fontWeight: activeTab === "leaves" ? "bold" : "normal" }}
        >
          Leave Management
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("fees-audit")}
          style={{ padding: "6px 14px", cursor: "pointer", fontWeight: activeTab === "fees-audit" ? "bold" : "normal" }}
        >
          Fees, Helpdesk &amp; Audit
        </button>
      </div>

      {activeTab === "faculty-dash" && (
        <FacultyDashboard onOpenAttendance={() => setActiveTab("att-faculty")} />
      )}
      {activeTab === "student-dash" && <StudentParentDashboard roleLabel="Student" />}
      {activeTab === "att-faculty" && <SmartAttendanceView viewRole="faculty" />}
      {activeTab === "att-student" && <SmartAttendanceView viewRole="student" />}
      {activeTab === "marks-faculty" && <MarksAndResultView viewRole="faculty" />}
      {activeTab === "result-admin" && <MarksAndResultView viewRole="admin" />}
      {activeTab === "result-student" && <MarksAndResultView viewRole="student" />}
      {activeTab === "notices" && <TargetedNoticeBoard canPost={true} />}
      {activeTab === "leaves" && <LeaveManagementView />}
      {activeTab === "fees-audit" && <FeesHelpdeskAuditView />}
    </div>
  );
}