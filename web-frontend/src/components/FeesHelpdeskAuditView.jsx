import React, { useState } from "react";
import {
  mockFeeLedger,
  mockHelpdeskTickets,
  mockAuditLogs
} from "../mock/campusMockData";

export default function FeesHelpdeskAuditView() {
  const [paidAmount, setPaidAmount] = useState(mockFeeLedger.paidAmount);
  const [paymentInput, setPaymentInput] = useState("");
  const [receiptMsg, setReceiptMsg] = useState("");

  const [tickets, setTickets] = useState(mockHelpdeskTickets);
  const [ticketCategory, setTicketCategory] = useState("Helpdesk");
  const [ticketSubject, setTicketSubject] = useState("");

  const pendingAmount = Math.max(0, mockFeeLedger.totalFee - paidAmount);

  const handleRecordPayment = (e) => {
    e.preventDefault();
    const amt = Number(paymentInput);
    if (!amt || amt <= 0) return;

    const updatedPaid = Math.min(mockFeeLedger.totalFee, paidAmount + amt);
    setPaidAmount(updatedPaid);
    setPaymentInput("");
    setReceiptMsg(`Payment of ₹${amt.toLocaleString("en-IN")} recorded. Receipt: ${mockFeeLedger.receiptNo}`);
  };

  const handleCreateTicket = (e) => {
    e.preventDefault();
    if (!ticketSubject.trim()) return;

    const newTicket = {
      id: Date.now(),
      category: ticketCategory,
      subject: ticketSubject.trim(),
      status: "Open",
      updatedAt: "2026-12-10"
    };

    setTickets((prev) => [newTicket, ...prev]);
    setTicketSubject("");
  };

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif", maxWidth: "1000px", margin: "0 auto", color: "#0f172a" }}>
      <h2 style={{ color: "#0f172a", marginBottom: "4px" }}>Fees, Helpdesk &amp; Audit Log</h2>
      <p style={{ color: "#475569", marginTop: 0 }}>Fee payment &amp; receipt view, helpdesk/hostel requests, and system audit log</p>

      <div style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "16px", background: "#ffffff", marginBottom: "16px" }}>
        <h3 style={{ marginTop: 0 }}>Fee Management &amp; Receipt</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", marginBottom: "12px", fontSize: "14px" }}>
          <div><strong>Student:</strong> {mockFeeLedger.studentName} (Roll {mockFeeLedger.rollNo})</div>
          <div><strong>Total Fee:</strong> ₹{mockFeeLedger.totalFee.toLocaleString("en-IN")}</div>
          <div><strong>Paid:</strong> ₹{paidAmount.toLocaleString("en-IN")} | <strong>Pending:</strong> ₹{pendingAmount.toLocaleString("en-IN")}</div>
        </div>

        <form onSubmit={handleRecordPayment} style={{ display: "flex", gap: "10px", marginBottom: "10px" }}>
          <input
            type="number"
            min="1"
            max={pendingAmount || undefined}
            value={paymentInput}
            onChange={(e) => setPaymentInput(e.target.value)}
            placeholder="Enter payment amount (₹)"
            style={{ width: "220px", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
          />
          <button type="submit" style={{ padding: "8px 14px", cursor: "pointer", fontWeight: "600" }}>
            Record Payment
          </button>
        </form>

        <div style={{ fontSize: "13px", color: "#475569" }}>
          Receipt No: <strong>{mockFeeLedger.receiptNo}</strong> | Mode: {mockFeeLedger.paymentMode} | Last Date: {mockFeeLedger.lastPaymentDate}
        </div>
        {receiptMsg && (
          <div style={{ marginTop: "8px", fontSize: "13px", color: "#065f46", fontWeight: "600" }}>
            {receiptMsg}
          </div>
        )}
      </div>

      <div style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "16px", background: "#ffffff", marginBottom: "16px" }}>
        <h3 style={{ marginTop: 0 }}>Helpdesk &amp; Hostel Requests</h3>
        <form onSubmit={handleCreateTicket} style={{ display: "flex", gap: "10px", marginBottom: "12px" }}>
          <select
            value={ticketCategory}
            onChange={(e) => setTicketCategory(e.target.value)}
            style={{ padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
          >
            <option value="Helpdesk">Helpdesk</option>
            <option value="Hostel">Hostel</option>
          </select>
          <input
            type="text"
            value={ticketSubject}
            onChange={(e) => setTicketSubject(e.target.value)}
            placeholder="Describe issue or request..."
            style={{ flex: 1, padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
          />
          <button type="submit" style={{ padding: "8px 14px", cursor: "pointer", fontWeight: "600" }}>
            Raise Ticket
          </button>
        </form>

        {tickets.map((t) => (
          <div key={t.id} style={{ padding: "8px 0", borderBottom: "1px solid #f1f5f9", fontSize: "14px" }}>
            <strong>[{t.category}]</strong> {t.subject} — <span>Status: {t.status}</span> <span style={{ color: "#64748b" }}>({t.updatedAt})</span>
          </div>
        ))}
      </div>

      <div style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "16px", background: "#ffffff" }}>
        <h3 style={{ marginTop: 0 }}>Admin Audit Log</h3>
        {mockAuditLogs.map((log) => (
          <div key={log.id} style={{ padding: "8px 0", borderBottom: "1px solid #f1f5f9", fontSize: "14px" }}>
            <strong>{log.actor}:</strong> {log.action} <span style={{ color: "#64748b" }}>({log.timestamp})</span>
          </div>
        ))}
      </div>
    </div>
  );
}