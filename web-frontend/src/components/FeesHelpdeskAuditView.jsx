
import React, { useEffect, useState } from "react";
import {
  mockFeeLedger,
  mockHelpdeskTickets,
  mockAuditLogs,
} from "../mock/campusMockData";
import { createFeeRecord, getFeeRecords } from "../services/api";
import "../styles/FeesHelpdeskAuditView.css";

export default function FeesHelpdeskAuditView() {
  const [records, setRecords] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [paidAmount] = useState(mockFeeLedger.paidAmount);
  const [tickets, setTickets] = useState(mockHelpdeskTickets);
  const [ticketCategory, setTicketCategory] = useState("Helpdesk");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMsg, setTicketMsg] = useState("");

  const [formData, setFormData] = useState({
    student: "",
    title: "Semester Fee",
    amount: "",
    due_date: "",
    status: "PENDING",
  });

  const pendingAmount = Math.max(
    0,
    mockFeeLedger.totalFee - paidAmount
  );

  const paymentProgress =
    mockFeeLedger.totalFee > 0
      ? Math.min(
          (paidAmount / mockFeeLedger.totalFee) * 100,
          100
        )
      : 0;

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const loadFees = async (statusValue = statusFilter) => {
    setLoading(true);
    setError("");

    try {
      const params = {};
      if (statusValue) params.status = statusValue;

      const res = await getFeeRecords(params);
      const data = res.data;

      setRecords(
        Array.isArray(data)
          ? data
          : Array.isArray(data?.results)
            ? data.results
            : []
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Failed to load fee records. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFees("");
  }, []);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleFeeSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    setSuccess("");

    try {
      await createFeeRecord({
        student: Number(formData.student),
        title: formData.title.trim() || "Semester Fee",
        amount: Number(formData.amount),
        due_date: formData.due_date || null,
        status: formData.status,
      });

      setFormData({
        student: "",
        title: "Semester Fee",
        amount: "",
        due_date: "",
        status: "PENDING",
      });

      setSuccess("Fee record created successfully.");
      await loadFees(statusFilter);
    } catch (err) {
      const data = err.response?.data;
      const message =
        data?.detail ||
        Object.values(data || {}).flat().join(" ") ||
        "Failed to save fee record.";

      setError(message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateTicket = (e) => {
    e.preventDefault();

    if (!ticketSubject.trim()) {
      setTicketMsg("Please describe your issue before submitting.");
      return;
    }

    const newTicket = {
      id: Date.now(),
      category: ticketCategory,
      subject: ticketSubject.trim(),
      status: "Open",
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    setTickets((prev) => [newTicket, ...prev]);
    setTicketSubject("");
    setTicketMsg("Demo ticket created successfully.");
  };

  return (
    <main className="fees-page">
      <header className="fees-page-header">
        <div>
          <span className="fees-eyebrow">CAMPUS MANAGEMENT</span>
          <h2>Fees, Helpdesk &amp; Audit Log</h2>
          <p>
            Manage student fee records, raise support requests and review
            administrative activities.
          </p>
        </div>
        <div className="fees-header-icon">₹</div>
      </header>

      {/* Fee Management */}
      <section className="fees-section">
        <div className="fees-section-heading">
          <div>
            <span className="fees-section-label">FINANCE</span>
            <h3>Fee Management &amp; Receipt</h3>
            <p>View fee details and manage fee records.</p>
          </div>
          <span className="fees-section-icon">₹</span>
        </div>

        <div className="fees-student-info">
          <div>
            <span>Demo Student</span>
            <strong>{mockFeeLedger.studentName}</strong>
          </div>
          <div>
            <span>Roll Number</span>
            <strong>{mockFeeLedger.rollNo}</strong>
          </div>
        </div>

        <div className="fees-summary-grid">
          <div className="fees-summary-card">
            <span>Total Fee</span>
            <strong>{formatCurrency(mockFeeLedger.totalFee)}</strong>
          </div>
          <div className="fees-summary-card paid">
            <span>Amount Paid</span>
            <strong>{formatCurrency(paidAmount)}</strong>
          </div>
          <div className="fees-summary-card pending">
            <span>Pending Amount</span>
            <strong>{formatCurrency(pendingAmount)}</strong>
          </div>
        </div>

        <div className="fees-progress-area">
          <div className="fees-progress-label">
            <span>Demo Payment Progress</span>
            <strong>{paymentProgress.toFixed(0)}%</strong>
          </div>
          <div
            className="fees-progress-track"
            role="progressbar"
            aria-valuenow={Math.round(paymentProgress)}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              className="fees-progress-fill"
              style={{ width: `${paymentProgress}%` }}
            />
          </div>
          <small>
            This is sample data, not a verified online payment.
          </small>
        </div>

        <div className="fees-receipt-details">
          <div>
            <span>Demo Receipt Number</span>
            <strong>{mockFeeLedger.receiptNo}</strong>
          </div>
          <div>
            <span>Payment Mode</span>
            <strong>{mockFeeLedger.paymentMode}</strong>
          </div>
          <div>
            <span>Last Payment Date</span>
            <strong>{mockFeeLedger.lastPaymentDate}</strong>
          </div>
        </div>

        {/* Backend Fee Records */}
        <div className="fees-list-heading">
          <h4>Backend Fee Records</h4>
          <span>{records.length} Records</span>
        </div>

        {error && (
          <div className="fees-feedback" role="alert">
            {error}
          </div>
        )}

        {success && (
          <div className="fees-feedback" role="status">
            {success}
          </div>
        )}

        <form className="fees-payment-form" onSubmit={handleFeeSubmit}>
          <div className="fees-field">
            <label htmlFor="feeStudent">Student ID</label>
            <input
              id="feeStudent"
              type="number"
              name="student"
              min="1"
              value={formData.student}
              onChange={handleFormChange}
              placeholder="Enter student ID"
              required
            />
          </div>

          <div className="fees-field">
            <label htmlFor="feeTitle">Fee Title</label>
            <input
              id="feeTitle"
              name="title"
              value={formData.title}
              onChange={handleFormChange}
              placeholder="Fee title"
              required
            />
          </div>

          <div className="fees-field">
            <label htmlFor="feeAmount">Amount (₹)</label>
            <input
              id="feeAmount"
              type="number"
              name="amount"
              min="0.01"
              step="0.01"
              value={formData.amount}
              onChange={handleFormChange}
              placeholder="Enter amount"
              required
            />
          </div>

          <div className="fees-field">
            <label htmlFor="feeDueDate">Due Date</label>
            <input
              id="feeDueDate"
              type="date"
              name="due_date"
              value={formData.due_date}
              onChange={handleFormChange}
            />
          </div>

          <div className="fees-field">
            <label htmlFor="feeStatus">Status</label>
            <select
              id="feeStatus"
              name="status"
              value={formData.status}
              onChange={handleFormChange}
            >
              <option value="PENDING">Pending</option>
              <option value="PAID">Paid</option>
              <option value="OVERDUE">Overdue</option>
            </select>
          </div>

          <button
            type="submit"
            className="fees-primary-btn"
            disabled={submitting}
          >
            {submitting ? "Saving..." : "Add Fee Record"}
          </button>
        </form>

        <div className="fees-list-heading">
          <h4>Fee Records</h4>
          <select
            value={statusFilter}
            onChange={(e) => {
              const value = e.target.value;
              setStatusFilter(value);
              loadFees(value);
            }}
          >
            <option value="">All Status</option>
            <option value="PAID">Paid</option>
            <option value="PENDING">Pending</option>
            <option value="OVERDUE">Overdue</option>
          </select>
        </div>

        {loading ? (
          <p>Loading fee records...</p>
        ) : (
          <div className="fees-ticket-list">
            {records.length > 0 ? (
              records.map((item) => (
                <article className="fees-ticket-item" key={item.id}>
                  <div className="fees-ticket-main">
                    <strong>
                      {item.student_name || `Student #${item.student}`}
                    </strong>
                    <span>{item.title}</span>
                    <small>
                      Due: {item.due_date || "Not specified"}
                    </small>
                    <small>
                      Amount: {formatCurrency(item.amount)}
                    </small>
                  </div>
                  <span
                    className={`fees-status-badge ${String(
                      item.status
                    ).toLowerCase()}`}
                  >
                    {item.status}
                  </span>
                </article>
              ))
            ) : (
              <div className="fees-empty-state">
                No fee records found.
              </div>
            )}
          </div>
        )}
      </section>

      {/* Helpdesk */}
      <section className="fees-section">
        <div className="fees-section-heading">
          <div>
            <span className="fees-section-label">STUDENT SUPPORT</span>
            <h3>Helpdesk &amp; Hostel Requests</h3>
            <p>Submit a demo support request and view sample tickets.</p>
          </div>
          <span className="fees-section-icon">?</span>
        </div>

        <form className="fees-ticket-form" onSubmit={handleCreateTicket}>
          <div className="fees-field fees-category-field">
            <label htmlFor="ticketCategory">Request Category</label>
            <select
              id="ticketCategory"
              value={ticketCategory}
              onChange={(e) => setTicketCategory(e.target.value)}
            >
              <option value="Helpdesk">Helpdesk</option>
              <option value="Hostel">Hostel</option>
            </select>
          </div>

          <div className="fees-field fees-subject-field">
            <label htmlFor="ticketSubject">Issue Description</label>
            <input
              id="ticketSubject"
              type="text"
              value={ticketSubject}
              onChange={(e) => setTicketSubject(e.target.value)}
              placeholder="Describe your issue or request..."
            />
          </div>

          <button type="submit" className="fees-primary-btn">
            Raise Demo Ticket
          </button>
        </form>

        {ticketMsg && (
          <div className="fees-feedback" role="status">
            {ticketMsg}
          </div>
        )}

        <div className="fees-list-heading">
          <h4>Recent Requests</h4>
          <span>{tickets.length} Total</span>
        </div>

        {tickets.length > 0 ? (
          <div className="fees-ticket-list">
            {tickets.map((ticket) => (
              <article className="fees-ticket-item" key={ticket.id}>
                <div className="fees-ticket-main">
                  <span className="fees-ticket-category">
                    {ticket.category}
                  </span>
                  <strong>{ticket.subject}</strong>
                  <small>Updated: {ticket.updatedAt}</small>
                </div>
                <span
                  className={`fees-status-badge ${String(
                    ticket.status
                  ).toLowerCase()}`}
                >
                  {ticket.status}
                </span>
              </article>
            ))}
          </div>
        ) : (
          <div className="fees-empty-state">
            No support requests have been raised yet.
          </div>
        )}
      </section>

      {/* Audit Log */}
      <section className="fees-section">
        <div className="fees-section-heading">
          <div>
            <span className="fees-section-label">SYSTEM ACTIVITY</span>
            <h3>Admin Audit Log</h3>
            <p>Review sample administrative activities.</p>
          </div>
          <span className="fees-section-icon">≡</span>
        </div>

        {mockAuditLogs.length > 0 ? (
          <div className="fees-audit-list">
            {mockAuditLogs.map((log) => (
              <article className="fees-audit-item" key={log.id}>
                <div className="fees-audit-dot" />
                <div className="fees-audit-content">
                  <strong>{log.actor}</strong>
                  <p>{log.action}</p>
                  <span>{log.timestamp}</span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="fees-empty-state">
            No audit activity is available.
          </div>
        )}
      </section>
    </main>
  );
}
