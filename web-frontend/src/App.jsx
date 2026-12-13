
import { useState } from "react";

import PortalSelection from "./components/PortalSelection";
import AuthPage from "./components/AuthPage";

import FacultyDashboard from "./components/FacultyDashboard";
import StudentParentDashboard from "./components/StudentParentDashboard";
import SmartAttendanceView from "./components/SmartAttendanceView";
import MarksAndResultView from "./components/MarksAndResultView";
import TargetedNoticeBoard from "./components/TargetedNoticeBoard";
import LeaveManagementView from "./components/LeaveManagementView";
import FeesHelpdeskAuditView from "./components/FeesHelpdeskAuditView";
import AdminDashboard from "./pages/Admin/AdminDashboard";

export default function App() {
  const [selectedPortal, setSelectedPortal] = useState(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [activeTab, setActiveTab] = useState("admin-dash");

  const handleLogin = (role, portal) => {
    const normalizedRole = role?.toUpperCase();

    if (normalizedRole === "FACULTY") {
      setActiveTab("faculty-dash");
    } else if (normalizedRole === "STUDENT") {
      setActiveTab("student-dash");
    } else if (normalizedRole === "PARENT") {
      setActiveTab("parent-dash");
    } else {
      setActiveTab("admin-dash");
    }

    setSelectedPortal(portal);
    setLoggedIn(true);
  };

  const handleLogout = () => {
    setLoggedIn(false);
    setSelectedPortal(null);
    setActiveTab("admin-dash");
  };

  // First screen: School or College selection
  if (!selectedPortal) {
    return (
      <PortalSelection
        onSelect={(portal) => setSelectedPortal(portal)}
      />
    );
  }

  // Second screen: Login and Registration
  if (!loggedIn) {
    return (
      <AuthPage
        selectedPortal={selectedPortal}
        onLogin={handleLogin}
        onBack={() => setSelectedPortal(null)}
      />
    );
  }

  const tabs = [
    { id: "admin-dash", label: "Admin Dashboard" },
    { id: "faculty-dash", label: "Faculty Dashboard" },
    { id: "student-dash", label: "Student Dashboard" },
    { id: "parent-dash", label: "Parent Dashboard" },
    { id: "att-faculty", label: "Attendance (Faculty)" },
    { id: "att-student", label: "Attendance (Student/Parent)" },
    { id: "marks-faculty", label: "Marks Entry (Faculty)" },
    { id: "result-admin", label: "Result Publish (Admin)" },
    { id: "result-student", label: "Private Result (Student)" },
    { id: "notices", label: "Notice Board" },
    { id: "leaves", label: "Leave Management" },
    { id: "fees-audit", label: "Fees, Helpdesk & Audit" }
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f1f5f9",
        color: "#0f172a"
      }}
    >
      <nav
        style={{
          padding: "12px 20px",
          background: "#ffffff",
          borderBottom: "1px solid #cbd5e1",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "10px"
        }}
      >
        <strong
          style={{
            color: "#172554",
            marginRight: "10px",
            padding: "9px 12px",
            background: "#fff8e7",
            borderRadius: "6px"
          }}
        >
          {selectedPortal} PORTAL
        </strong>

        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "9px 15px",
              cursor: "pointer",
              fontWeight: activeTab === tab.id ? "bold" : "normal",
              background: activeTab === tab.id ? "#172554" : "#ffffff",
              color: activeTab === tab.id ? "#ffffff" : "#0f172a",
              border: "1px solid #cbd5e1",
              borderRadius: "6px"
            }}
          >
            {tab.label}
          </button>
        ))}

        <button
          type="button"
          onClick={handleLogout}
          style={{
            padding: "9px 15px",
            cursor: "pointer",
            border: "1px solid #cbd5e1",
            borderRadius: "6px",
            background: "#fff",
            color: "#173b68"
          }}
        >
          Logout
        </button>
      </nav>

      <main>
        {activeTab === "admin-dash" && <AdminDashboard />}

        {activeTab === "faculty-dash" && (
          <FacultyDashboard
            onOpenAttendance={() => setActiveTab("att-faculty")}
          />
        )}

        {activeTab === "student-dash" && (
          <StudentParentDashboard roleLabel="Student" />
        )}

        {activeTab === "parent-dash" && (
          <StudentParentDashboard roleLabel="Parent" />
        )}

        {activeTab === "att-faculty" && (
          <SmartAttendanceView viewRole="faculty" />
        )}

        {activeTab === "att-student" && (
          <SmartAttendanceView viewRole="student" />
        )}

        {activeTab === "marks-faculty" && (
          <MarksAndResultView viewRole="faculty" />
        )}

        {activeTab === "result-admin" && (
          <MarksAndResultView viewRole="admin" />
        )}

        {activeTab === "result-student" && (
          <MarksAndResultView viewRole="student" />
        )}

        {activeTab === "notices" && (
          <TargetedNoticeBoard canPost={true} />
        )}

        {activeTab === "leaves" && <LeaveManagementView />}

        {activeTab === "fees-audit" && <FeesHelpdeskAuditView />}
      </main>
    </div>
  );
}
