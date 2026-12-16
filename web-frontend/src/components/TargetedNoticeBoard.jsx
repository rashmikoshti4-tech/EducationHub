import { useEffect, useState } from "react";
import {
  createNoticeItem,
  getNoticeItems,
  selectAllNotices,
  toggleNoticeTick,
} from "../services/api";

export default function TargetedNoticeBoard() {
  const [notices, setNotices] = useState([]);
  const [audienceFilter, setAudienceFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    message: "",
    target_audience: "ALL",
  });

  const loadNotices = async (audienceValue = audienceFilter) => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (audienceValue) {
        params.audience = audienceValue;
      }
      const res = await getNoticeItems(params);
      const list = Array.isArray(res.data) ? res.data : res.data.results || [];
      setNotices(list);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load notices.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotices("");
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await createNoticeItem({
        title: formData.title.trim(),
        message: formData.message.trim(),
        target_audience: formData.target_audience,
      });
      setFormData({
        title: "",
        message: "",
        target_audience: "ALL",
      });
      await loadNotices();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to create notice.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleTick = async (notice) => {
    const nextValue = !Boolean(notice.is_selected);
    setNotices((prev) =>
      prev.map((item) =>
        item.id === notice.id ? { ...item, is_selected: nextValue } : item
      )
    );
    try {
      await toggleNoticeTick(notice.id, nextValue);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to update notice tick.");
      await loadNotices();
    }
  };

  const allSelected =
    notices.length > 0 && notices.every((item) => Boolean(item.is_selected));

  const handleSelectAll = async (e) => {
    const nextSelectAll = e.target.checked;
    setNotices((prev) =>
      prev.map((item) => ({ ...item, is_selected: nextSelectAll }))
    );
    try {
      await selectAllNotices(nextSelectAll);
      await loadNotices();
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to select all notices.");
      await loadNotices();
    }
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Targeted Notice Board</h2>
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={handleSelectAll}
            />
            <span>Select All</span>
          </label>
          <select
            value={audienceFilter}
            onChange={(e) => {
              const val = e.target.value;
              setAudienceFilter(val);
              loadNotices(val);
            }}
            className="border rounded px-3 py-1.5 text-sm"
          >
            <option value="">All Audiences</option>
            <option value="ALL">All</option>
            <option value="STUDENTS">Students</option>
            <option value="FACULTY">Faculty</option>
            <option value="PARENTS">Parents</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="border border-red-400 text-red-700 px-3 py-2 rounded text-sm">
          {error}
        </div>
      )}

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 md:grid-cols-4 gap-3 border rounded p-4"
      >
        <input
          type="text"
          name="title"
          placeholder="Notice Title"
          value={formData.title}
          onChange={handleChange}
          required
          className="border rounded px-3 py-1.5 text-sm"
        />
        <input
          type="text"
          name="message"
          placeholder="Notice Message"
          value={formData.message}
          onChange={handleChange}
          required
          className="border rounded px-3 py-1.5 text-sm"
        />
        <select
          name="target_audience"
          value={formData.target_audience}
          onChange={handleChange}
          className="border rounded px-3 py-1.5 text-sm"
        >
          <option value="ALL">All</option>
          <option value="STUDENTS">Students</option>
          <option value="FACULTY">Faculty</option>
          <option value="PARENTS">Parents</option>
        </select>
        <button
          type="submit"
          disabled={submitting}
          className="border rounded px-3 py-1.5 text-sm font-medium"
        >
          {submitting ? "Posting..." : "Post Notice"}
        </button>
      </form>

      {loading ? (
        <p className="text-sm">Loading notices...</p>
      ) : (
        <div className="space-y-2">
          {notices.length === 0 ? (
            <div className="border rounded p-4 text-sm text-center">
              No notices found.
            </div>
          ) : (
            notices.map((notice) => (
              <div
                key={notice.id}
                className="flex items-start justify-between gap-3 border rounded p-3 text-sm"
              >
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(notice.is_selected)}
                    onChange={() => handleToggleTick(notice)}
                    className="mt-1"
                  />
                  <div>
                    <p className="font-medium">{notice.title}</p>
                    <p>{notice.message}</p>
                    <p className="text-xs opacity-75 mt-1">
                      Audience: {notice.target_audience}
                      {notice.posted_by_name ? ` • By: ${notice.posted_by_name}` : ""}
                    </p>
                  </div>
                </label>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}