import React from "react";
import { mockStudentAttendanceSummary } from "../mock/campusMockData";

const latestMarks = [
  { id: 1, subject: "Data Structures", exam: "Mid Term", marks: "24 / 30" },
  { id: 2, subject: "Database Systems", exam: "Mid Term", marks: "26 / 30" }
];

const recentNotices = [
  { id: 1, title: "Internal Practical Schedule", date: "10 Dec 2026" },
  { id: 2, title: "Winter Vacation Notice", date: "08 Dec 2026" }
];

const feeSummary = {
  totalFee: "₹28,000",
  paidFee: "₹20,000",
  pendingFee: "₹8,000",
  status: "Partially Paid"
};

export default function StudentParentDashboard({ roleLabel = "Student" }) {
  const avgAttendance = (
    mockStudentAttendanceSummary.reduce((sum, item) => sum + item.percentage, 0) /
    mockStudentAttendanceSummary.length
  ).toFixed(1);

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif", maxWidth: "1000px", margin: "0 auto", color: "#1e293b" }}>
      <h2>{roleLabel} &amp; Parent Dashboard</h2>
      <p style={{ color: "#475569" }}>Attendance percentage, latest marks, notices, and fee status</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", margin: "16px 0" }}>
        <div style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "14px", background: "#f8fafc" }}>
          <div style={{ fontSize: "13px", color: "#475569" }}>Overall Attendance</div>
          <div style={{ fontSize: "24px", fontWeight: "bold", marginTop: "4px" }}>{avgAttendance}%</div>
        </div>

        <div style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "14px", background: "#f8fafc" }}>
          <div style={{ fontSize: "13px", color: "#475569" }}>Latest Marks</div>
          <div style={{ fontSize: "24px", fontWeight: "bold", marginTop: "4px" }}>{latestMarks[0].marks}</div>
          <div style={{ fontSize: "12px", color: "#64748b" }}>{latestMarks[0].subject}</div>
        </div>

        <div style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "14px", background: "#f8fafc" }}>
          <div style={{ fontSize: "13px", color: "#475569" }}>Recent Notices</div>
          <div style={{ fontSize: "24px", fontWeight: "bold", marginTop: "4px" }}>{recentNotices.length}</div>
        </div>

        <div style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "14px", background: "#f8fafc" }}>
          <div style={{ fontSize: "13px", color: "#475569" }}>Fee Status</div>
          <div style={{ fontSize: "20px", fontWeight: "bold", marginTop: "4px" }}>{feeSummary.status}</div>
          <div style={{ fontSize: "12px", color: "#64748b" }}>Pending: {feeSummary.pendingFee}</div>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
        <div style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "16px", background: "#ffffff" }}>
          <h3 style={{ marginTop: 0 }}>Latest Marks</h3>
          {latestMarks.map((m) => (
            <div key={m.id} style={{ padding: "8px 0", borderBottom: "1px solid #f1f5f9", fontSize: "14px" }}>
              <strong>{m.subject}</strong> ({m.exam}) — <span>{m.marks}</span>
            </div>
          ))}
        </div>

        <div style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "16px", background: "#ffffff" }}>
          <h3 style={{ marginTop: 0 }}>Notices &amp; Fee Summary</h3>
          {recentNotices.map((n) => (
            <div key={n.id} style={{ padding: "8px 0", borderBottom: "1px solid #f1f5f9", fontSize: "14px" }}>
              <strong>{n.title}</strong> <span style={{ color: "#64748b" }}>({n.date})</span>
            </div>
          ))}
          <div style={{ marginTop: "12px", fontSize: "14px" }}>
            Paid: <strong>{feeSummary.paidFee}</strong> / Total: <strong>{feeSummary.totalFee}</strong>
          </div>
        </div>
      </div>
    </div>
  );
}