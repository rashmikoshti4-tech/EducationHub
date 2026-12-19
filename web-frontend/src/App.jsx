import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  ClipboardCheck,
  CalendarCheck,
  BookOpen,
  FileText,
  Bell,
  CalendarDays,
  Wallet,
  LogOut,
} from "lucide-react";

import PortalSelection from "./components/PortalSelection";
import AuthPage from "./components/AuthPage";
import AdminLoginPage from "./components/AdminLoginPage";
import { authApi } from "./services/api";

import FacultyDashboard from "./components/FacultyDashboard";
import StudentParentDashboard from "./components/StudentParentDashboard";
import SmartAttendanceView from "./components/SmartAttendanceView";
import MarksAndResultView from "./components/MarksAndResultView";
import TargetedNoticeBoard from "./components/TargetedNoticeBoard";
import LeaveManagementView from "./components/LeaveManagementView";
import FeesHelpdeskAuditView from "./components/FeesHelpdeskAuditView";
import AdminDashboard from "./pages/Admin/AdminDashboard";

const portalMenus = {
  SCHOOL: [
    { id: "admin-dash", label: "Admin Dashboard", icon: LayoutDashboard, roles: ["ADMIN"] },
    { id: "faculty-dash", label: "Teacher Dashboard", icon: GraduationCap, roles: ["FACULTY"] },
    { id: "student-dash", label: "Student Dashboard", icon: BookOpen, roles: ["STUDENT"] },
    { id: "parent-dash", label: "Parent Dashboard", icon: Users, roles: ["PARENT"] },
    { id: "att-faculty", label: "Class Attendance", icon: ClipboardCheck, roles: ["ADMIN", "FACULTY"] },
    { id: "att-student", label: "My Attendance", icon: CalendarCheck, roles: ["STUDENT", "PARENT"] },
    { id: "marks-faculty", label: "Marks Entry", icon: FileText, roles: ["ADMIN", "FACULTY"] },
    { id: "result-admin", label: "Publish Report Cards", icon: FileText, roles: ["ADMIN"] },
    { id: "result-student", label: "My Report Card", icon: BookOpen, roles: ["STUDENT", "PARENT"] },
    { id: "notices", label: "School Circulars", icon: Bell, roles: ["ADMIN", "FACULTY", "STUDENT", "PARENT"] },
    { id: "leaves", label: "Leave Management", icon: CalendarDays, roles: ["ADMIN", "FACULTY", "STUDENT", "PARENT"] },
    { id: "fees-audit", label: "Fees & Helpdesk", icon: Wallet, roles: ["ADMIN", "STUDENT", "PARENT"] },
  ],
  COLLEGE: [
    { id: "admin-dash", label: "Admin Dashboard", icon: LayoutDashboard, roles: ["ADMIN"] },
    { id: "faculty-dash", label: "Faculty Dashboard", icon: GraduationCap, roles: ["FACULTY"] },
    { id: "student-dash", label: "Student Dashboard", icon: BookOpen, roles: ["STUDENT"] },
    { id: "parent-dash", label: "Parent Dashboard", icon: Users, roles: ["PARENT"] },
    { id: "att-faculty", label: "Attendance Management", icon: ClipboardCheck, roles: ["ADMIN", "FACULTY"] },
    { id: "att-student", label: "My Attendance", icon: CalendarCheck, roles: ["STUDENT", "PARENT"] },
    { id: "marks-faculty", label: "Internal Marks Entry", icon: FileText, roles: ["ADMIN", "FACULTY"] },
    { id: "result-admin", label: "Publish Semester Results", icon: FileText, roles: ["ADMIN"] },
    { id: "result-student", label: "My Semester Result", icon: BookOpen, roles: ["STUDENT", "PARENT"] },
    { id: "notices", label: "Campus Notices", icon: Bell, roles: ["ADMIN", "FACULTY", "STUDENT", "PARENT"] },
    { id: "leaves", label: "Leave Management", icon: CalendarDays, roles: ["ADMIN", "FACULTY", "STUDENT", "PARENT"] },
    { id: "fees-audit", label: "Fees & Campus Helpdesk", icon: Wallet, roles: ["ADMIN", "STUDENT", "PARENT"] },
  ],
};

const roleNames = {
  ADMIN: "Administrator",
  FACULTY: "Faculty / Teacher",
  STUDENT: "Student",
  PARENT: "Parent",
};

const defaultTabs = {
  ADMIN: "admin-dash",
  FACULTY: "faculty-dash",
  STUDENT: "student-dash",
  PARENT: "parent-dash",
};

export default function App() {
  const [selectedPortal, setSelectedPortal] = useState(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [currentRole, setCurrentRole] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState("admin-dash");
  const [checkingAuth, setCheckingAuth] = useState(true);

  const getAccess = () =>
    localStorage.getItem("access_token") || localStorage.getItem("accessToken");
  const getRefresh = () =>
    localStorage.getItem("refresh_token") || localStorage.getItem("refreshToken");

  const clearSession = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    localStorage.removeItem("selectedPortal");
  };

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      const accessToken = getAccess();
      const refreshToken = getRefresh();
      const savedPortal = localStorage.getItem("selectedPortal") || "SCHOOL";

      if (!accessToken) {
        if (isMounted) setCheckingAuth(false);
        return;
      }

      try {
        let user;
        try {
          const response = await authApi.getMe();
          user = response.data;
        } catch (error) {
          if (!refreshToken) throw error;
          const refreshResponse = await authApi.refreshToken(refreshToken);
          if (!refreshResponse.data.access) throw new Error("Refresh failed");
          localStorage.setItem("access_token", refreshResponse.data.access);
          localStorage.setItem("accessToken", refreshResponse.data.access);
          user = (await authApi.getMe()).data;
        }

        if (!user || !roleNames[user.role] || !isMounted) return;

        setCurrentUser(user);
        setCurrentRole(user.role);
        setSelectedPortal(savedPortal === "COLLEGE" ? "COLLEGE" : "SCHOOL");
        setActiveTab(defaultTabs[user.role]);
        setLoggedIn(true);
      } catch {
        clearSession();
      } finally {
        if (isMounted) setCheckingAuth(false);
      }
    };

    restoreSession();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleLogin = (role, portal, user) => {
    const normalizedRole = role?.toUpperCase();
    const validPortal =
      (portal || localStorage.getItem("selectedPortal") || "SCHOOL").toUpperCase() === "COLLEGE"
        ? "COLLEGE"
        : "SCHOOL";

    if (!user?.id || !roleNames[normalizedRole]) return;

    setCurrentUser(user);
    setCurrentRole(normalizedRole);
    setSelectedPortal(validPortal);
    setActiveTab(defaultTabs[normalizedRole]);
    setLoggedIn(true);

    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("selectedPortal", validPortal);
  };

  const handleLogout = async () => {
    const refreshToken = getRefresh();
    try {
      if (refreshToken) await authApi.logout(refreshToken);
    } catch (e) {
      console.error("Logout API error:", e);
    } finally {
      clearSession();
      setLoggedIn(false);
      setCurrentUser(null);
      setCurrentRole(null);
      setSelectedPortal(null);
      setActiveTab("admin-dash");
    }
  };

  if (checkingAuth) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        Checking your session...
      </div>
    );
  }

  if (!loggedIn && window.location.pathname === "/admin-login") {
    return (
      <AdminLoginPage
        portal={selectedPortal || localStorage.getItem("selectedPortal") || "SCHOOL"}
        onLogin={handleLogin}
      />
    );
  }

  if (!selectedPortal) {
    return (
      <PortalSelection
        onSelect={(portal) => {
          localStorage.setItem("selectedPortal", portal);
          setSelectedPortal(portal);
        }}
      />
    );
  }

  if (!loggedIn) {
    return (
      <AuthPage
        selectedPortal={selectedPortal}
        onLogin={handleLogin}
        onBack={() => setSelectedPortal(null)}
      />
    );
  }

  const availableTabs = (portalMenus[selectedPortal] || []).filter((t) =>
    t.roles.includes(currentRole)
  );
  const currentTab = availableTabs.some((t) => t.id === activeTab)
    ? activeTab
    : availableTabs[0]?.id;

  const renderContent = () => {
    switch (currentTab) {
      case "admin-dash":
        return <AdminDashboard portal={selectedPortal} />;
      case "faculty-dash":
        return <FacultyDashboard portal={selectedPortal} onOpenAttendance={() => setActiveTab("att-faculty")} />;
      case "student-dash":
        return <StudentParentDashboard roleLabel="Student" portal={selectedPortal} />;
      case "parent-dash":
        return <StudentParentDashboard roleLabel="Parent" portal={selectedPortal} />;
      case "att-faculty":
        return <SmartAttendanceView viewRole="faculty" portal={selectedPortal} />;
      case "att-student":
        return <SmartAttendanceView viewRole="student" portal={selectedPortal} />;
      case "marks-faculty":
        return <MarksAndResultView viewRole="faculty" portal={selectedPortal} />;
      case "result-admin":
        return <MarksAndResultView viewRole="admin" portal={selectedPortal} />;
      case "result-student":
        return <MarksAndResultView viewRole="student" portal={selectedPortal} />;
      case "notices":
        return <TargetedNoticeBoard canPost={currentRole === "ADMIN" || currentRole === "FACULTY"} portal={selectedPortal} />;
      case "leaves":
        return <LeaveManagementView portal={selectedPortal} />;
      case "fees-audit":
        return <FeesHelpdeskAuditView portal={selectedPortal} />;
      default:
        return <div>Page not found.</div>;
    }
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", background: "#f1f5f9", color: "#0f172a" }}>
      <aside style={{ width: "260px", minWidth: "260px", background: "#172554", color: "#fff", display: "flex", flexDirection: "column", padding: "24px 15px" }}>
        <div style={{ padding: "5px 10px 25px", borderBottom: "1px solid rgba(255,255,255,0.15)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "23px", fontWeight: "800" }}>
            <GraduationCap size={28} color="#93c5fd" />
            <span>Education Hub</span>
          </div>
          <div style={{ marginTop: "8px", fontSize: "11px", color: "#bfdbfe", letterSpacing: "1.5px" }}>
            {selectedPortal} MANAGEMENT
          </div>
        </div>

        <div style={{ margin: "22px 0", padding: "13px", background: "rgba(255,255,255,0.09)", borderRadius: "10px" }}>
          <div style={{ fontSize: "13px", color: "#bfdbfe" }}>Logged in as</div>
          <strong style={{ display: "block", marginTop: "5px" }}>{currentUser?.username || roleNames[currentRole]}</strong>
          <div style={{ marginTop: "5px", fontSize: "12px", color: "#bfdbfe" }}>{roleNames[currentRole]}</div>
        </div>

        <nav style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
          {availableTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                style={{
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  gap: "12px",
                  padding: "12px 13px",
                  border: "none",
                  borderRadius: "8px",
                  cursor: "pointer",
                  textAlign: "left",
                  fontSize: "13px",
                  fontWeight: currentTab === tab.id ? "700" : "500",
                  color: "#fff",
                  background: currentTab === tab.id ? "#2563eb" : "transparent",
                }}
              >
                <Icon size={19} strokeWidth={2} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div style={{ marginTop: "auto", paddingTop: "25px" }}>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              width: "100%",
              padding: "13px",
              background: "#fff",
              color: "#172554",
              border: "none",
              borderRadius: "8px",
              fontWeight: "700",
              cursor: "pointer",
              fontSize: "14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "9px",
            }}
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </aside>

      <div style={{ flex: 1, minWidth: 0 }}>
        <header style={{ minHeight: "72px", padding: "15px 28px", background: "#fff", borderBottom: "1px solid #e2e8f0", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div>
            <strong style={{ fontSize: "18px", color: "#172554" }}>{selectedPortal} Portal</strong>
            <div style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>Education Management System</div>
          </div>
          <span style={{ padding: "8px 13px", borderRadius: "20px", background: "#eff6ff", color: "#1d4ed8", fontSize: "12px", fontWeight: "700" }}>
            {roleNames[currentRole]}
          </span>
        </header>

        <main style={{ padding: "25px" }}>{renderContent()}</main>
      </div>
    </div>
  );
}