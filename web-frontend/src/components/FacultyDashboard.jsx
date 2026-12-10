import React from "react";
import { mockLecturesToday, mockPendingLeaves } from "../mock/campusMockData";

export default function FacultyDashboard({ onOpenAttendance }) {
  const pendingAttendanceClasses = mockLecturesToday.filter(
    (item) => !item.attendanceDone
  );

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif", maxWidth: "1000px", margin: "0 auto" }}>
      <h2>Faculty Dashboard</h2>
      <p style={{ color: "#555" }}>Today&apos;s lectures, pending attendance classes, and leave requests</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", margin: "16px 0" }}>
        <div style={{ border: "1px solid #ddd", borderRadius: "8px", padding: "14px", background: "#fff" }}>
          <div style={{ fontSize: "13px", color: "#666" }}>Today&apos;s Lectures</div>
          <div style={{ fontSize: "24px", fontWeight: "bold", marginTop: "4px" }}>{mockLecturesToday.length}</div>
        </div>

        <div style={{ border: "1px solid #ddd", borderRadius: "8px", padding: "14px", background: "#fff" }}>
          <div style={{ fontSize: "13px", color: "#666" }}>Attendance Pending</div>
          <div style={{ fontSize: "24px", fontWeight: "bold", marginTop: "4px" }}>{pendingAttendanceClasses.length}</div>
        </div>

        <div style={{ border: "1px solid #ddd", borderRadius: "8px", padding: "14px", background: "#fff" }}>
          <div style={{ fontSize: "13px", color: "#666" }}>Pending Leaves</div>
          <div style={{ fontSize: "24px", fontWeight: "bold", marginTop: "4px" }}>{mockPendingLeaves.length}</div>
        </div>
      </div>

      <div style={{ border: "1px solid #ddd", borderRadius: "8px", padding: "16px", marginBottom: "16px", background: "#fff" }}>
        <h3 style={{ marginTop: 0 }}>Today&apos;s Lectures</h3>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid #e5e5e5" }}>
              <th style={{ padding: "8px" }}>Time</th>
              <th style={{ padding: "8px" }}>Subject</th>
              <th style={{ padding: "8px" }}>Class</th>
              <th style={{ padding: "8px" }}>Attendance</th>
              <th style={{ padding: "8px" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {mockLecturesToday.map((lec) => (
              <tr key={lec.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
                <td style={{ padding: "8px" }}>{lec.time}</td>
                <td style={{ padding: "8px" }}>{lec.subject}</td>
                <td style={{ padding: "8px" }}>{lec.classGroup}</td>
                <td style={{ padding: "8px" }}>
                  {lec.attendanceDone ? "Marked" : "Pending"}
                </td>
                <td style={{ padding: "8px" }}>
                  <button
                    type="button"
                    onClick={() => onOpenAttendance && onOpenAttendance(lec)}
                    style={{ padding: "5px 10px", cursor: "pointer" }}
                  >
                    Mark Attendance
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ border: "1px solid #ddd", borderRadius: "8px", padding: "16px", background: "#fff" }}>
        <h3 style={{ marginTop: 0 }}>Pending Leave Applications</h3>
        {mockPendingLeaves.map((leave) => (
          <div
            key={leave.id}
            style={{ padding: "10px 0", borderBottom: "1px solid #f0f0f0", fontSize: "14px" }}
          >
            <strong>{leave.name}</strong> ({leave.role}) — {leave.dates}
            <div style={{ color: "#666", fontSize: "13px" }}>Reason: {leave.reason}</div>
          </div>
        ))}
      </div>
    </div>
  );
}