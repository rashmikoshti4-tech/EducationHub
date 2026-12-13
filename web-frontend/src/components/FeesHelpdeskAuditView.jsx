
import React, { useState } from "react";
import {
  mockFeeLedger,
  mockHelpdeskTickets,
  mockAuditLogs
} from "../mock/campusMockData";
import "./FeesHelpdeskAuditView.css";

export default function FeesHelpdeskAuditView() {
  const [paidAmount, setPaidAmount] = useState(mockFeeLedger.paidAmount);
  const [paymentInput, setPaymentInput] = useState("");
  const [receiptMsg, setReceiptMsg] = useState("");

  const [tickets, setTickets] = useState(mockHelpdeskTickets);
  const [ticketCategory, setTicketCategory] = useState("Helpdesk");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMsg, setTicketMsg] = useState("");

  const pendingAmount = Math.max(
    0,
    mockFeeLedger.totalFee - paidAmount
  );

  const formatCurrency = (amount) =>
    `₹${Number(amount).toLocaleString("en-IN")}`;

  const handleRecordPayment = (e) => {
    e.preventDefault();

    const amount = Number(paymentInput);

    if (!amount || amount <= 0) {
      setReceiptMsg("Please enter a valid payment amount.");
      return;
    }

    if (amount > pendingAmount) {
      setReceiptMsg(
        `Payment cannot exceed the pending amount of ${formatCurrency(pendingAmount)}.`
      );
      return;
    }

    setPaidAmount((prev) => prev + amount);
    setPaymentInput("");

    setReceiptMsg(
      `Payment of ${formatCurrency(amount)} recorded successfully. Receipt: ${mockFeeLedger.receiptNo}`
    );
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
      updatedAt: new Date().toISOString().slice(0, 10)
    };

    setTickets((prev) => [newTicket, ...prev]);
    setTicketSubject("");
    setTicketMsg("Your ticket has been raised successfully.");
  };

  const paymentProgress =
    mockFeeLedger.totalFee > 0
      ? Math.min((paidAmount / mockFeeLedger.totalFee) * 100, 100)
      : 0;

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
            <p>View fee details and record a demo payment.</p>
          </div>
          <span className="fees-section-icon">₹</span>
        </div>

        <div className="fees-student-info">
          <div>
            <span>Student Name</span>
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
            <span>Payment Progress</span>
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
        </div>

        <form className="fees-payment-form" onSubmit={handleRecordPayment}>
          <div className="fees-field">
            <label htmlFor="paymentAmount">Payment Amount (₹)</label>
            <input
              id="paymentAmount"
              type="number"
              min="1"
              max={pendingAmount}
              value={paymentInput}
              onChange={(e) => setPaymentInput(e.target.value)}
              placeholder="Enter amount"
              disabled={pendingAmount === 0}
            />
          </div>

          <button
            type="submit"
            className="fees-primary-btn"
            disabled={pendingAmount === 0}
          >
            {pendingAmount === 0 ? "Fee Fully Paid" : "Record Payment"}
          </button>
        </form>

        <div className="fees-receipt-details">
          <div>
            <span>Receipt Number</span>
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

        {receiptMsg && (
          <div className="fees-feedback" role="status">
            {receiptMsg}
          </div>
        )}
      </section>

      {/* Helpdesk */}
      <section className="fees-section">
        <div className="fees-section-heading">
          <div>
            <span className="fees-section-label">STUDENT SUPPORT</span>
            <h3>Helpdesk &amp; Hostel Requests</h3>
            <p>Submit an issue or request and view your ticket history.</p>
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
            Raise Ticket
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
            <p>Review recorded administrative actions and timestamps.</p>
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
