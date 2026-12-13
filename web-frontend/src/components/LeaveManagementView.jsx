
import React, { useState } from "react";
import { mockLeaveRequests } from "../mock/campusMockData";
import "./LeaveManagementView.css";

export default function LeaveManagementView() {
  const [leaves, setLeaves] = useState(mockLeaveRequests);
  const [applicant, setApplicant] = useState("Aarav Patel");
  const [role, setRole] = useState("Student");
  const [fromDate, setFromDate] = useState("2026-12-14");
  const [toDate, setToDate] = useState("2026-12-14");
  const [reason, setReason] = useState("");
  const [message, setMessage] = useState("");

  const handleApplyLeave = (e) => {
    e.preventDefault();

    if (!applicant.trim() || !reason.trim()) {
      setMessage("Please enter applicant name and leave reason.");
      return;
    }

    if (!fromDate || !toDate || toDate < fromDate) {
      setMessage("Please select valid leave dates.");
      return;
    }

    const newItem = {
      id: Date.now(),
      applicant: applicant.trim(),
      role,
      fromDate,
      toDate,
      reason: reason.trim(),
      status: "Pending"
    };

    setLeaves((prev) => [newItem, ...prev]);
    setReason("");
    setMessage("Leave application submitted successfully!");
  };

  const handleDecision = (id, nextStatus) => {
    setLeaves((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item
      )
    );
    setMessage(`Leave application ${nextStatus.toLowerCase()} successfully.`);
  };

  const pendingCount = leaves.filter(
    (item) => item.status === "Pending"
  ).length;

  const approvedCount = leaves.filter(
    (item) => item.status === "Approved"
  ).length;

  const rejectedCount = leaves.filter(
    (item) => item.status === "Rejected"
  ).length;

  const getStatusClass = (status) => {
    return status.toLowerCase();
  };

  return (
    <div className="leave-page">

      {/* Header */}
      <div className="leave-header">
        <div>
          <span className="leave-eyebrow">CAMPUS ADMINISTRATION</span>
          <h2>Leave Management</h2>
          <p>Manage leave applications, approvals and request status.</p>
        </div>
        <div className="leave-header-icon">📅</div>
      </div>

      {/* Statistics */}
      <div className="leave-stats">
        <div className="leave-stat-card">
          <span>Total Applications</span>
          <h3>{leaves.length}</h3>
          <small>All leave requests</small>
        </div>

        <div className="leave-stat-card pending-stat">
          <span>Pending Requests</span>
          <h3>{pendingCount}</h3>
          <small>Awaiting approval</small>
        </div>

        <div className="leave-stat-card approved-stat">
          <span>Approved</span>
          <h3>{approvedCount}</h3>
          <small>Approved applications</small>
        </div>

        <div className="leave-stat-card rejected-stat">
          <span>Rejected</span>
          <h3>{rejectedCount}</h3>
          <small>Rejected applications</small>
        </div>
      </div>

      {/* Apply Leave Form */}
      <form className="leave-form-card" onSubmit={handleApplyLeave}>
        <div className="leave-section-heading">
          <div>
            <h3>Apply for Leave</h3>
            <p>Fill in the details to submit a new leave application.</p>
          </div>
          <span className="leave-form-icon">✎</span>
        </div>

        <div className="leave-form-grid">
          <div className="leave-field">
            <label htmlFor="leaveApplicant">Applicant Name</label>
            <input
              id="leaveApplicant"
              type="text"
              value={applicant}
              onChange={(e) => setApplicant(e.target.value)}
              placeholder="Enter applicant name"
              required
            />
          </div>

          <div className="leave-field">
            <label htmlFor="leaveRole">Applicant Role</label>
            <select
              id="leaveRole"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="Student">Student</option>
              <option value="Faculty">Faculty</option>
            </select>
          </div>

          <div className="leave-field">
            <label htmlFor="leaveFrom">From Date</label>
            <input
              id="leaveFrom"
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              required
            />
          </div>

          <div className="leave-field">
            <label htmlFor="leaveTo">To Date</label>
            <input
              id="leaveTo"
              type="date"
              min={fromDate}
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="leave-field">
          <label htmlFor="leaveReason">Reason for Leave</label>
          <textarea
            id="leaveReason"
            rows="3"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Explain the reason for your leave..."
            required
          />
        </div>

        <div className="leave-form-footer">
          <span>All fields are required.</span>
          <button type="submit" className="leave-submit-btn">
            Submit Application →
          </button>
        </div>

        {message && (
          <div className="leave-feedback">
            {message}
          </div>
        )}
      </form>

      {/* Leave Applications */}
      <div className="leave-list-card">
        <div className="leave-section-heading">
          <div>
            <h3>Leave Applications</h3>
            <p>Review and manage submitted leave requests.</p>
          </div>
          <span className="leave-total-badge">
            {leaves.length} Applications
          </span>
        </div>

        {leaves.length === 0 ? (
          <div className="leave-empty">
            <div>📭</div>
            <h3>No Applications Found</h3>
            <p>New leave applications will appear here.</p>
          </div>
        ) : (
          <div className="leave-table-wrapper">
            <table className="leave-table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Role</th>
                  <th>Leave Dates</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {leaves.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.applicant}</strong>
                    </td>

                    <td>
                      <span className="leave-role-badge">
                        {item.role}
                      </span>
                    </td>

                    <td>
                      <div className="leave-date-cell">
                        <span>{item.fromDate}</span>
                        <small>to {item.toDate}</small>
                      </div>
                    </td>

                    <td className="leave-reason">
                      {item.reason}
                    </td>

                    <td>
                      <span className={`leave-status ${getStatusClass(item.status)}`}>
                        {item.status}
                      </span>
                    </td>

                    <td>
                      {item.status === "Pending" ? (
                        <div className="leave-actions">
                          <button
                            type="button"
                            className="leave-approve-btn"
                            onClick={() => handleDecision(item.id, "Approved")}
                          >
                            Approve
                          </button>

                          <button
                            type="button"
                            className="leave-reject-btn"
                            onClick={() => handleDecision(item.id, "Rejected")}
                          >
                            Reject
                          </button>
                        </div>
                      ) : (
                        <span className="leave-processed">Processed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="leave-footer-note">
        <strong>Reminder:</strong> Review leave dates and reasons carefully
        before approving or rejecting an application.
      </div>

    </div>
  );
}
