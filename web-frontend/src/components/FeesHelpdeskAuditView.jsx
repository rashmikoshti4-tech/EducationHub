import { useEffect, useState } from "react";
import { createFeeRecord, getFeeRecords } from "../services/api";

export default function FeesHelpdeskAuditView() {
  const [records, setRecords] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    student: "",
    title: "Semester Fee",
    amount: "",
    due_date: "",
    status: "PENDING",
  });

  const loadFees = async (statusValue = statusFilter) => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (statusValue) {
        params.status = statusValue;
      }
      const res = await getFeeRecords(params);
      const list = Array.isArray(res.data) ? res.data : res.data.results || [];
      setRecords(list);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load fee records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFees("");
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await createFeeRecord({
        student: Number(formData.student),
        title: formData.title.trim() || "Semester Fee",
        amount: Number(formData.amount),
        due_date: formData.due_date || null,
        status: formData.status,
      });
      setFormData((prev) => ({
        ...prev,
        title: "Semester Fee",
        amount: "",
        due_date: "",
      }));
      await loadFees();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to save fee record.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Fees &amp; Records</h2>
        <select
          value={statusFilter}
          onChange={(e) => {
            const val = e.target.value;
            setStatusFilter(val);
            loadFees(val);
          }}
          className="border rounded px-3 py-1.5 text-sm"
        >
          <option value="">All Status</option>
          <option value="PAID">Paid</option>
          <option value="PENDING">Pending</option>
          <option value="OVERDUE">Overdue</option>
        </select>
      </div>

      {error && (
        <div className="border border-red-400 text-red-700 px-3 py-2 rounded text-sm">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-6 gap-3 border rounded p-4"
      >
        <input
          type="number"
          name="student"
          placeholder="Student ID"
          value={formData.student}
          onChange={handleChange}
          required
          className="border rounded px-3 py-1.5 text-sm"
        />
        <input
          type="text"
          name="title"
          placeholder="Fee Title"
          value={formData.title}
          onChange={handleChange}
          required
          className="border rounded px-3 py-1.5 text-sm"
        />
        <input
          type="number"
          step="0.01"
          name="amount"
          placeholder="Amount"
          value={formData.amount}
          onChange={handleChange}
          required
          className="border rounded px-3 py-1.5 text-sm"
        />
        <input
          type="date"
          name="due_date"
          value={formData.due_date}
          onChange={handleChange}
          className="border rounded px-3 py-1.5 text-sm"
        />
        <select
          name="status"
          value={formData.status}
          onChange={handleChange}
          className="border rounded px-3 py-1.5 text-sm"
        >
          <option value="PENDING">Pending</option>
          <option value="PAID">Paid</option>
          <option value="OVERDUE">Overdue</option>
        </select>
        <button
          type="submit"
          disabled={submitting}
          className="border rounded px-3 py-1.5 text-sm font-medium"
        >
          {submitting ? "Saving..." : "Add Fee"}
        </button>
      </form>

      {loading ? (
        <p className="text-sm">Loading fee records...</p>
      ) : (
        <div className="overflow-x-auto border rounded">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b">
                <th className="p-2">Student</th>
                <th className="p-2">Title</th>
                <th className="p-2">Amount</th>
                <th className="p-2">Due Date</th>
                <th className="p-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-3 text-center">
                    No fee records found.
                  </td>
                </tr>
              ) : (
                records.map((item) => (
                  <tr key={item.id} className="border-b">
                    <td className="p-2">
                      {item.student_name || `Student #${item.student}`}
                    </td>
                    <td className="p-2">{item.title}</td>
                    <td className="p-2">{item.amount}</td>
                    <td className="p-2">{item.due_date || "-"}</td>
                    <td className="p-2 font-medium">{item.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}