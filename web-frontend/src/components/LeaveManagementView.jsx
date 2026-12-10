import React, { useState } from "react";
import { mockLeaveRequests } from "../mock/campusMockData";

export default function LeaveManagementView() {
  const [leaves, setLeaves] = useState(mockLeaveRequests);
  const [applicant, setApplicant] = useState("Aarav Patel");
  const [role, setRole] = useState("Student");
  const [fromDate, setFromDate] = useState("2026-12-14");
  const [toDate, setToDate] = useState("2026-12-14");
  const [reason, setReason] = useState("");

  const handleApplyLeave = (e) => {
    e.preventDefault();
    if (!reason.trim()) return;

    const newItem = {
      id: Date.now(),
      applicant: applicant.trim() || "Student",
      role,
      fromDate,
      toDate,
      reason: reason.trim(),
      status: "Pending"
    };

    setLeaves((prev) => [newItem, ...prev]);
    setReason("");
  };

  const handleDecision = (id, nextStatus) => {
    setLeaves((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: nextStatus } : item))
    );
  };

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif", maxWidth: "1000px", margin: "0 auto", color: "#0f172a" }}>
      <h2 style={{ color: "#0f172a", marginBottom: "4px" }}>Leave Management</h2>
      <p style={{ color: "#475569", marginTop: 0 }}>Apply for leave and track or update approval status</p>

      <form
        onSubmit={handleApplyLeave}
        style={{
          border: "1px solid #cbd5e1",
          borderRadius: "10px",
          padding: "16px",
          background: "#ffffff",
          marginBottom: "16px"
        }}
      >
        <h3 style={{ marginTop: 0 }}>Apply for Leave</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px", marginBottom: "12px" }}>
          <div>
            <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>Name</label>
            <input
              type="text"
              value={applicant}
              onChange={(e) => setApplicant(e.target.value)}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
            >
              <option value="Student">Student</option>
              <option value="Faculty">Faculty</option>
            </select>
          </div>

          <div>
            <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>From Date</label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <div>
            <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>To Date</label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
            />
          </div>
        </div>

        <div style={{ display: "flex", gap: "12px" }}>
          <input
            type="text"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Reason for leave..."
            style={{ flex: 1, padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
          />
          <button type="submit" style={{ padding: "8px 16px", cursor: "pointer", fontWeight: "600" }}>
            Submit Leave
          </button>
        </div>
      </form>

      <div style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "16px", background: "#ffffff" }}>
        <h3 style={{ marginTop: 0 }}>Leave Applications</h3>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid #e2e8f0" }}>
              <th style={{ padding: "8px" }}>Applicant</th>
              <th style={{ padding: "8px" }}>Role</th>
              <th style={{ padding: "8px" }}>Dates</th>
              <th style={{ padding: "8px" }}>Reason</th>
              <th style={{ padding: "8px" }}>Status</th>
              <th style={{ padding: "8px" }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {leaves.map((item) => (
              <tr key={item.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "8px", fontWeight: "600" }}>{item.applicant}</td>
                <td style={{ padding: "8px" }}>{item.role}</td>
                <td style={{ padding: "8px" }}>{item.fromDate} to {item.toDate}</td>
                <td style={{ padding: "8px" }}>{item.reason}</td>
                <td style={{ padding: "8px" }}>{item.status}</td>
                <td style={{ padding: "8px", display: "flex", gap: "6px" }}>
                  <button
                    type="button"
                    onClick={() => handleDecision(item.id, "Approved")}
                    style={{ padding: "4px 8px", cursor: "pointer" }}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecision(item.id, "Rejected")}
                    style={{ padding: "4px 8px", cursor: "pointer" }}
                  >
                    Reject
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}