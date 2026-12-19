
import React, { useEffect, useState } from "react";
import { mockNoticesList } from "../mock/campusMockData";
import {
  createNoticeItem,
  getNoticeItems,
  selectAllNotices,
  toggleNoticeTick,
} from "../services/api";
import "../styles/TargetedNoticeBoard.css";

const audienceOptions = [
  { value: "ALL", label: "All" },
  { value: "STUDENTS", label: "Students" },
  { value: "FACULTY", label: "Faculty" },
  { value: "PARENTS", label: "Parents" },
];

const normalizeAudience = (value) => {
  const normalized = String(value || "").toUpperCase();

  if (normalized === "STUDENT") return "STUDENTS";
  if (normalized === "FACULTY") return "FACULTY";
  if (normalized === "PARENT") return "PARENTS";
  if (normalized === "ALL") return "ALL";

  return normalized || "ALL";
};

const formatAudience = (value) => {
  const audience = normalizeAudience(value);
  const option = audienceOptions.find((item) => item.value === audience);
  return option ? option.label : value || "All";
};

export default function TargetedNoticeBoard({ canPost = true }) {
  const [notices, setNotices] = useState([]);
  const [filterRole, setFilterRole] = useState("");
  const [title, setTitle] = useState("");
  const [targetRole, setTargetRole] = useState("ALL");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [error, setError] = useState("");

  const loadNotices = async (audienceValue = filterRole) => {
    setLoading(true);
    setError("");

    try {
      const params = {};
      if (audienceValue) {
        params.audience = audienceValue;
      }

      const response = await getNoticeItems(params);
      const data = response.data;
      const list = Array.isArray(data)
        ? data
        : Array.isArray(data?.results)
          ? data.results
          : [];

      setNotices(list);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to load notices from server."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotices("");
  }, []);

  const handleAddNotice = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMessage("");

    if (!title.trim() || !message.trim()) {
      setError("Please enter both notice title and message.");
      return;
    }

    setSubmitting(true);

    try {
      await createNoticeItem({
        title: title.trim(),
        message: message.trim(),
        target_audience: targetRole,
      });

      setTitle("");
      setMessage("");
      setTargetRole("ALL");
      setSuccessMessage("Notice published successfully!");
      await loadNotices();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to publish notice."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleTick = async (notice) => {
    const nextValue = !Boolean(notice.is_selected);

    setNotices((previous) =>
      previous.map((item) =>
        item.id === notice.id
          ? { ...item, is_selected: nextValue }
          : item
      )
    );

    setError("");

    try {
      await toggleNoticeTick(notice.id, nextValue);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to update notice selection."
      );
      await loadNotices();
    }
  };

  const allSelected =
    notices.length > 0 &&
    notices.every((item) => Boolean(item.is_selected));

  const handleSelectAll = async (e) => {
    const nextValue = e.target.checked;

    setNotices((previous) =>
      previous.map((item) => ({
        ...item,
        is_selected: nextValue,
      }))
    );

    setError("");

    try {
      await selectAllNotices(nextValue);
      await loadNotices();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Failed to update all notices."
      );
      await loadNotices();
    }
  };

  const roleCounts = {
    All: notices.length,
    Student: notices.filter(
      (notice) => normalizeAudience(notice.target_audience || notice.targetRole) === "STUDENTS"
    ).length,
    Faculty: notices.filter(
      (notice) => normalizeAudience(notice.target_audience || notice.targetRole) === "FACULTY"
    ).length,
    Parent: notices.filter(
      (notice) => normalizeAudience(notice.target_audience || notice.targetRole) === "PARENTS"
    ).length,
  };

  const visibleNotices = filterRole
    ? notices
    : notices;

  return (
    <div className="notice-page">
      <div className="notice-header">
        <div>
          <span className="notice-eyebrow">CAMPUS COMMUNICATION</span>
          <h2>Notice Board</h2>
          <p>Stay informed with the latest campus announcements and updates.</p>
        </div>
        <div className="notice-header-icon">📢</div>
      </div>

      <div className="notice-stats">
        <div className="notice-stat-card">
          <span>Total Notices</span>
          <h3>{roleCounts.All}</h3>
          <small>Campus announcements</small>
        </div>
        <div className="notice-stat-card">
          <span>Student Notices</span>
          <h3>{roleCounts.Student}</h3>
          <small>Student announcements</small>
        </div>
        <div className="notice-stat-card">
          <span>Faculty Notices</span>
          <h3>{roleCounts.Faculty}</h3>
          <small>Faculty announcements</small>
        </div>
        <div className="notice-stat-card">
          <span>Parent Notices</span>
          <h3>{roleCounts.Parent}</h3>
          <small>Parent announcements</small>
        </div>
      </div>

      {canPost && (
        <form className="notice-form-card" onSubmit={handleAddNotice}>
          <div className="notice-section-heading">
            <div>
              <h3>Create New Notice</h3>
              <p>Share an announcement with the selected audience.</p>
            </div>
            <span className="notice-heading-icon">✎</span>
          </div>

          <div className="notice-form-grid">
            <div className="notice-field">
              <label htmlFor="noticeTitle">Notice Title</label>
              <input
                id="noticeTitle"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter notice title"
                required
              />
            </div>

            <div className="notice-field">
              <label htmlFor="noticeTarget">Target Audience</label>
              <select
                id="noticeTarget"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
              >
                {audienceOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="notice-field">
            <label htmlFor="noticeMessage">Notice Description</label>
            <textarea
              id="noticeMessage"
              rows="4"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your announcement details here..."
              required
            />
          </div>

          <div className="notice-form-footer">
            <span className="notice-form-hint">
              Notice will be displayed to the selected audience.
            </span>
            <button
              type="submit"
              className="notice-publish-btn"
              disabled={submitting}
            >
              {submitting ? "Publishing..." : "Publish Notice →"}
            </button>
          </div>
        </form>
      )}

      {successMessage && (
        <div className="notice-feedback">{successMessage}</div>
      )}

      {error && (
        <div className="notice-feedback" role="alert">
          {error}
        </div>
      )}

      <div className="notice-list-card">
        <div className="notice-list-header">
          <div>
            <h3>Latest Announcements</h3>
            <p>Browse available campus notices.</p>
          </div>

          <div className="notice-filter">
            <label htmlFor="noticeFilter">Filter by audience</label>
            <select
              id="noticeFilter"
              value={filterRole}
              onChange={(e) => {
                const value = e.target.value;
                setFilterRole(value);
                loadNotices(value);
              }}
            >
              <option value="">All Roles</option>
              <option value="ALL">All Audiences</option>
              <option value="STUDENTS">Students</option>
              <option value="FACULTY">Faculty</option>
              <option value="PARENTS">Parents</option>
            </select>
          </div>
        </div>

        <div className="notice-results-count">
          Showing {visibleNotices.length} notice(s)
        </div>

        <div className="notice-select-all">
          <label>
            <input
              type="checkbox"
              checked={allSelected}
              onChange={handleSelectAll}
              disabled={loading || notices.length === 0}
            />
            Select All
          </label>
        </div>

        {loading ? (
          <div className="notice-empty">
            <p>Loading notices...</p>
          </div>
        ) : visibleNotices.length === 0 ? (
          <div className="notice-empty">
            <div>📭</div>
            <h3>No Notices Found</h3>
            <p>There are no announcements for this audience yet.</p>
          </div>
        ) : (
          <div className="notice-list">
            {visibleNotices.map((notice) => (
              <article className="notice-item" key={notice.id}>
                <div className="notice-item-icon">📌</div>

                <div className="notice-item-content">
                  <div className="notice-item-top">
                    <h4>{notice.title}</h4>
                    <span
                      className={`notice-role-badge ${formatAudience(
                        notice.target_audience || notice.targetRole
                      ).toLowerCase()}`}
                    >
                      {formatAudience(
                        notice.target_audience || notice.targetRole
                      )}
                    </span>
                  </div>

                  <p>{notice.message}</p>

                  <div className="notice-date">
                    <span>◷</span>{" "}
                    {notice.date || notice.created_at?.slice(0, 10) || ""}
                    {notice.posted_by_name
                      ? ` · By: ${notice.posted_by_name}`
                      : ""}
                  </div>

                  <label className="notice-select-item">
                    <input
                      type="checkbox"
                      checked={Boolean(notice.is_selected)}
                      onChange={() => handleToggleTick(notice)}
                    />
                    Select notice
                  </label>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <div className="notice-footer-note">
        <strong>Campus Notice Board:</strong> Please check announcements
        regularly to stay updated about academic and campus activities.
      </div>
    </div>
  );
}
