
import React, { useEffect, useState } from "react";
import {
  createLeaveRequest,
  getLeaveRequests,
  updateLeaveStatus,
} from "../services/api";
import "../styles/LeaveManagementView.css";

export default function LeaveManagementView() {
  const [leaves, setLeaves] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [reason, setReason] = useState("");

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadLeaves = async (statusValue = statusFilter) => {
    setLoading(true);
    setError("");

    try {
      const params = {};
      if (statusValue) params.status = statusValue;

      const res = await getLeaveRequests(params);
      const data = res.data;
      const list = Array.isArray(data) ? data : data.results || [];

      setLeaves(list);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Failed to load leave applications."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaves("");
  }, []);

  const handleApplyLeave = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!reason.trim()) {
      setError("Please enter a leave reason.");
      return;
    }

    if (!fromDate || !toDate || toDate < fromDate) {
      setError("Please select valid leave dates.");
      return;
    }

    setSubmitting(true);

    try {
      await createLeaveRequest({
        reason: reason.trim(),
        start_date: fromDate,
        end_date: toDate,
      });

      setReason("");
      setFromDate("");
      setToDate("");
      setMessage("Leave application submitted successfully!");

      await loadLeaves();
    } catch (err) {
      const data = err.response?.data;
      setError(
        data?.detail ||
        data?.reason?.[0] ||
        data?.start_date?.[0] ||
        "Failed to submit leave application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecision = async (id, nextStatus) => {
    setUpdatingId(id);
    setMessage("");
    setError("");

    try {
      await updateLeaveStatus(id, nextStatus);

      setMessage(
        `Leave application ${nextStatus.toLowerCase()} successfully.`
      );

      await loadLeaves();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        `Failed to ${nextStatus.toLowerCase()} leave application.`
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const pendingCount = leaves.filter(
    (item) => item.status === "PENDING"
  ).length;

  const approvedCount = leaves.filter(
    (item) => item.status === "APPROVED"
  ).length;

  const rejectedCount = leaves.filter(
    (item) => item.status === "REJECTED"
  ).length;

  const getStatusClass = (status) => {
    return (status || "").toLowerCase();
  };

  const getApplicantName = (item) => {
    return item.applicant_name || `User #${item.applicant}`;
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
        <div className="leave-header-icon">📋</div>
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
          <span className="leave-form-icon">✍</span>
        </div>

        <div className="leave-form-grid">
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
              min={fromDate || undefined}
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
          <button
            type="submit"
            className="leave-submit-btn"
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Application →"}
          </button>
        </div>

        {message && (
          <div className="leave-feedback">{message}</div>
        )}

        {error && (
          <div className="leave-feedback">{error}</div>
        )}
      </form>

      {/* Leave Applications */}
      <div className="leave-list-card">
        <div className="leave-section-heading">
          <div>
            <h3>Leave Applications</h3>
            <p>Review and manage submitted leave requests.</p>
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => {
                const value = e.target.value;
                setStatusFilter(value);
                loadLeaves(value);
              }}
              aria-label="Filter leave applications by status"
            >
              <option value="">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
            </select>
          </div>

          <span className="leave-total-badge">
            {leaves.length} Applications
          </span>
        </div>

        {loading ? (
          <div className="leave-empty">
            <p>Loading leave applications...</p>
          </div>
        ) : leaves.length === 0 ? (
          <div className="leave-empty">
            <div>📄</div>
            <h3>No Applications Found</h3>
            <p>New leave applications will appear here.</p>
          </div>
        ) : (
          <div className="leave-table-wrapper">
            <table className="leave-table">
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Leave Dates</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Reviewed By</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {leaves.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{getApplicantName(item)}</strong>
                    </td>

                    <td>
                      <div className="leave-date-cell">
                        <span>{item.start_date}</span>
                        <small>to {item.end_date}</small>
                      </div>
                    </td>

                    <td className="leave-reason">
                      {item.reason}
                    </td>

                    <td>
                      <span
                        className={`leave-status ${getStatusClass(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td>{item.approved_by_name || "-"}</td>

                    <td>
                      {item.status === "PENDING" ? (
                        <div className="leave-actions">
                          <button
                            type="button"
                            className="leave-approve-btn"
                            disabled={updatingId === item.id}
                            onClick={() =>
                              handleDecision(item.id, "APPROVED")
                            }
                          >
                            {updatingId === item.id ? "Updating..." : "Approve"}
                          </button>

                          <button
                            type="button"
                            className="leave-reject-btn"
                            disabled={updatingId === item.id}
                            onClick={() =>
                              handleDecision(item.id, "REJECTED")
                            }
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
