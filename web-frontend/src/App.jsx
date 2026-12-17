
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
    { id: "fees-audit", label: "Fees & Helpdesk", icon: Wallet, roles: ["ADMIN", "STUDENT", "PARENT"] }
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
    { id: "fees-audit", label: "Fees & Campus Helpdesk", icon: Wallet, roles: ["ADMIN", "STUDENT", "PARENT"] }
  ]
};

const roleNames = {
  ADMIN: "Administrator",
  FACULTY: "Faculty / Teacher",
  STUDENT: "Student",
  PARENT: "Parent"
};

const defaultTabs = {
  ADMIN: "admin-dash",
  FACULTY: "faculty-dash",
  STUDENT: "student-dash",
  PARENT: "parent-dash"
};

export default function App() {
  const [selectedPortal, setSelectedPortal] = useState(null);
  const [loggedIn, setLoggedIn] = useState(false);
  const [currentRole, setCurrentRole] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [activeTab, setActiveTab] = useState("admin-dash");
  const [checkingAuth, setCheckingAuth] = useState(true);

  // Clear all saved session data
  const clearSession = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    localStorage.removeItem("selectedPortal");
  };

  // Restore login session when the page refreshes
  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      const accessToken = localStorage.getItem("accessToken");
      const refreshToken = localStorage.getItem("refreshToken");
      const savedPortal = localStorage.getItem("selectedPortal");

      if (!accessToken) {
        if (isMounted) setCheckingAuth(false);
        return;
      }

      if (savedPortal !== "SCHOOL" && savedPortal !== "COLLEGE") {
        clearSession();

        if (isMounted) setCheckingAuth(false);
        return;
      }

      try {
        let user;

        try {
          const response = await authApi.getMe();
          user = response.data;
        } catch (error) {
          // If access token expired, try refreshing it
          if (!refreshToken) {
            throw error;
          }

          const refreshResponse = await authApi.refreshToken(refreshToken);

          if (!refreshResponse.data.access) {
            throw new Error("Access token refresh failed.");
          }

          localStorage.setItem(
            "accessToken",
            refreshResponse.data.access
          );

          const meResponse = await authApi.getMe();
          user = meResponse.data;
        }

        if (!user || !roleNames[user.role]) {
          throw new Error("Invalid user role.");
        }

        if (!isMounted) return;

        setCurrentUser(user);
        setCurrentRole(user.role);
        setSelectedPortal(savedPortal);
        setActiveTab(defaultTabs[user.role]);
        setLoggedIn(true);

      } catch (error) {
        console.error("Session restoration failed:", error);

        clearSession();

        if (isMounted) {
          setLoggedIn(false);
          setCurrentUser(null);
          setCurrentRole(null);
          setSelectedPortal(null);
        }
      } finally {
        if (isMounted) {
          setCheckingAuth(false);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  // Handle successful backend login
  const handleLogin = (role, portal, user) => {
    const normalizedRole = role?.toUpperCase();
    const normalizedPortal = portal?.toUpperCase();

    if (!user || !user.id) {
      console.error("Backend user information is missing.");
      return;
    }

    if (!roleNames[normalizedRole]) {
      console.error("Invalid user role:", normalizedRole);
      return;
    }

    if (
      normalizedPortal !== "SCHOOL" &&
      normalizedPortal !== "COLLEGE"
    ) {
      console.error("Invalid portal:", normalizedPortal);
      return;
    }

    setCurrentUser(user);
    setCurrentRole(normalizedRole);
    setSelectedPortal(normalizedPortal);
    setActiveTab(defaultTabs[normalizedRole]);
    setLoggedIn(true);

    localStorage.setItem("user", JSON.stringify(user));
    localStorage.setItem("selectedPortal", normalizedPortal);
  };

  // Handle logout
  const handleLogout = async () => {
    const refreshToken = localStorage.getItem("refreshToken");

    try {
      if (refreshToken) {
        await authApi.logout(refreshToken);
      }
    } catch (error) {
      console.error("Logout API error:", error);
    } finally {
      clearSession();

      setLoggedIn(false);
      setCurrentUser(null);
      setCurrentRole(null);
      setSelectedPortal(null);
      setActiveTab("admin-dash");
    }
  };

  // Show loading while checking saved authentication
  if (checkingAuth) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#f1f5f9",
          color: "#172554",
          fontSize: "16px",
          fontWeight: "600"
        }}
      >
        Checking your session...
      </div>
    );
  }

  // First screen: Portal Selection
  if (!selectedPortal) {
    return (
      <PortalSelection
        onSelect={(portal) => setSelectedPortal(portal)}
      />
    );
  }

  // Second screen: Login / Registration
  if (!loggedIn) {
    return (
      <AuthPage
        selectedPortal={selectedPortal}
        onLogin={handleLogin}
        onBack={() => setSelectedPortal(null)}
      />
    );
  }

  // Show only navigation items allowed for the logged-in role
  const availableTabs = (portalMenus[selectedPortal] || []).filter(
    (tab) => tab.roles.includes(currentRole)
  );

  const activeTabExists = availableTabs.some(
    (tab) => tab.id === activeTab
  );

  const currentTab = activeTabExists
    ? activeTab
    : availableTabs[0]?.id;

  const renderContent = () => {
    switch (currentTab) {
      case "admin-dash":
        return <AdminDashboard portal={selectedPortal} />;

      case "faculty-dash":
        return (
          <FacultyDashboard
            portal={selectedPortal}
            onOpenAttendance={() => setActiveTab("att-faculty")}
          />
        );

      case "student-dash":
        return (
          <StudentParentDashboard
            roleLabel="Student"
            portal={selectedPortal}
          />
        );

      case "parent-dash":
        return (
          <StudentParentDashboard
            roleLabel="Parent"
            portal={selectedPortal}
          />
        );

      case "att-faculty":
        return (
          <SmartAttendanceView
            viewRole="faculty"
            portal={selectedPortal}
          />
        );

      case "att-student":
        return (
          <SmartAttendanceView
            viewRole="student"
            portal={selectedPortal}
          />
        );

      case "marks-faculty":
        return (
          <MarksAndResultView
            viewRole="faculty"
            portal={selectedPortal}
          />
        );

      case "result-admin":
        return (
          <MarksAndResultView
            viewRole="admin"
            portal={selectedPortal}
          />
        );

      case "result-student":
        return (
          <MarksAndResultView
            viewRole="student"
            portal={selectedPortal}
          />
        );

      case "notices":
        return (
          <TargetedNoticeBoard
            canPost={
              currentRole === "ADMIN" ||
              currentRole === "FACULTY"
            }
            portal={selectedPortal}
          />
        );

      case "leaves":
        return <LeaveManagementView portal={selectedPortal} />;

      case "fees-audit":
        return <FeesHelpdeskAuditView portal={selectedPortal} />;

      default:
        return <div>Page not found.</div>;
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        background: "#f1f5f9",
        color: "#0f172a"
      }}
    >
      {/* LEFT SIDEBAR */}
      <aside
        style={{
          width: "260px",
          minWidth: "260px",
          minHeight: "100vh",
          background: "#172554",
          color: "#ffffff",
          display: "flex",
          flexDirection: "column",
          padding: "24px 15px",
          boxSizing: "border-box"
        }}
      >
        {/* Brand */}
        <div
          style={{
            padding: "5px 10px 25px",
            borderBottom: "1px solid rgba(255,255,255,0.15)"
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              fontSize: "23px",
              fontWeight: "800"
            }}
          >
            <GraduationCap size={28} color="#93c5fd" />
            <span>Education Hub</span>
          </div>

          <div
            style={{
              marginTop: "8px",
              fontSize: "11px",
              color: "#bfdbfe",
              letterSpacing: "1.5px"
            }}
          >
            {selectedPortal} MANAGEMENT
          </div>
        </div>

        {/* User Information */}
        <div
          style={{
            margin: "22px 0",
            padding: "13px",
            background: "rgba(255,255,255,0.09)",
            borderRadius: "10px"
          }}
        >
          <div style={{ fontSize: "13px", color: "#bfdbfe" }}>
            Logged in as
          </div>

          <strong style={{ display: "block", marginTop: "5px" }}>
            {currentUser?.username || roleNames[currentRole]}
          </strong>

          <div
            style={{
              marginTop: "5px",
              fontSize: "12px",
              color: "#bfdbfe"
            }}
          >
            {roleNames[currentRole]}
          </div>
        </div>

        {/* Navigation Heading */}
        <div
          style={{
            fontSize: "11px",
            color: "#93c5fd",
            fontWeight: "700",
            letterSpacing: "1.5px",
            padding: "0 10px 12px"
          }}
        >
          MAIN MENU
        </div>

        {/* Navigation */}
        <nav
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "7px"
          }}
        >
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
                  color: "#ffffff",
                  background:
                    currentTab === tab.id
                      ? "#2563eb"
                      : "transparent"
                }}
              >
                <Icon size={19} strokeWidth={2} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Logout */}
        <div style={{ marginTop: "auto", paddingTop: "25px" }}>
          <button
            type="button"
            onClick={handleLogout}
            style={{
              width: "100%",
              padding: "13px",
              background: "#ffffff",
              color: "#172554",
              border: "none",
              borderRadius: "8px",
              fontWeight: "700",
              cursor: "pointer",
              fontSize: "14px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "9px"
            }}
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <header
          style={{
            minHeight: "72px",
            padding: "15px 28px",
            background: "#ffffff",
            borderBottom: "1px solid #e2e8f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            boxSizing: "border-box"
          }}
        >
          <div>
            <strong style={{ fontSize: "18px", color: "#172554" }}>
              {selectedPortal} Portal
            </strong>

            <div
              style={{
                fontSize: "12px",
                color: "#64748b",
                marginTop: "4px"
              }}
            >
              Education Management System
            </div>
          </div>

          <span
            style={{
              padding: "8px 13px",
              borderRadius: "20px",
              background: "#eff6ff",
              color: "#1d4ed8",
              fontSize: "12px",
              fontWeight: "700"
            }}
          >
            {roleNames[currentRole]}
          </span>
        </header>

        <main style={{ padding: "25px", boxSizing: "border-box" }}>
          {renderContent()}
        </main>
      </div>
    </div>
  );
}
