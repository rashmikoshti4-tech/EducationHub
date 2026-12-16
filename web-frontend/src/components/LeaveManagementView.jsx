import { useEffect, useState } from "react";
import {
  createLeaveRequest,
  getLeaveRequests,
  updateLeaveStatus,
} from "../services/api";

export default function LeaveManagementView() {
  const [leaves, setLeaves] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    reason: "",
    start_date: "",
    end_date: "",
  });

  const loadLeaves = async (statusValue = statusFilter) => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (statusValue) {
        params.status = statusValue;
      }
      const res = await getLeaveRequests(params);
      const list = Array.isArray(res.data) ? res.data : res.data.results || [];
      setLeaves(list);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load leave requests.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaves("");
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
      await createLeaveRequest({
        reason: formData.reason.trim(),
        start_date: formData.start_date,
        end_date: formData.end_date,
      });
      setFormData({
        reason: "",
        start_date: "",
        end_date: "",
      });
      await loadLeaves();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to submit leave request.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDecision = async (id, nextStatus) => {
    setUpdatingId(id);
    setError("");
    try {
      await updateLeaveStatus(id, nextStatus);
      await loadLeaves();
    } catch (err) {
      setError(
        err.response?.data?.detail || `Failed to mark leave as ${nextStatus}.`
      );
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Leave Management</h2>
        <select
          value={statusFilter}
          onChange={(e) => {
            const val = e.target.value;
            setStatusFilter(val);
            loadLeaves(val);
          }}
          className="border rounded px-3 py-1.5 text-sm"
        >
          <option value="">All Status</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {error && (
        <div className="border border-red-400 text-red-700 px-3 py-2 rounded text-sm">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-4 gap-3 border rounded p-4"
      >
        <input
          type="text"
          name="reason"
          placeholder="Leave Reason"
          value={formData.reason}
          onChange={handleChange}
          required
          className="border rounded px-3 py-1.5 text-sm"
        />
        <input
          type="date"
          name="start_date"
          value={formData.start_date}
          onChange={handleChange}
          required
          className="border rounded px-3 py-1.5 text-sm"
        />
        <input
          type="date"
          name="end_date"
          value={formData.end_date}
          onChange={handleChange}
          required
          className="border rounded px-3 py-1.5 text-sm"
        />
        <button
          type="submit"
          disabled={submitting}
          className="border rounded px-3 py-1.5 text-sm font-medium"
        >
          {submitting ? "Applying..." : "Apply Leave"}
        </button>
      </form>

      {loading ? (
        <p className="text-sm">Loading leave requests...</p>
      ) : (
        <div className="overflow-x-auto border rounded">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b">
                <th className="p-2">Applicant</th>
                <th className="p-2">Reason</th>
                <th className="p-2">Dates</th>
                <th className="p-2">Status</th>
                <th className="p-2">Reviewed By</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {leaves.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-3 text-center">
                    No leave requests found.
                  </td>
                </tr>
              ) : (
                leaves.map((item) => (
                  <tr key={item.id} className="border-b">
                    <td className="p-2">
                      {item.applicant_name || `User #${item.applicant}`}
                    </td>
                    <td className="p-2">{item.reason}</td>
                    <td className="p-2">
                      {item.start_date} to {item.end_date}
                    </td>
                    <td className="p-2 font-medium">{item.status}</td>
                    <td className="p-2">{item.approved_by_name || "-"}</td>
                    <td className="p-2">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={
                            updatingId === item.id || item.status === "APPROVED"
                          }
                          onClick={() => handleDecision(item.id, "APPROVED")}
                          className="border rounded px-2.5 py-1 text-xs"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={
                            updatingId === item.id || item.status === "REJECTED"
                          }
                          onClick={() => handleDecision(item.id, "REJECTED")}
                          className="border rounded px-2.5 py-1 text-xs"
                        >
                          Reject
                        </button>
                      </div>
                    </td>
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