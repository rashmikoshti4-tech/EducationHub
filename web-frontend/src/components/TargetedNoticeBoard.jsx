
import React, { useState } from "react";
import { mockNoticesList } from "../mock/campusMockData";
import "./TargetedNoticeBoard.css";

export default function TargetedNoticeBoard({ canPost = true }) {
  const [notices, setNotices] = useState(mockNoticesList);
  const [title, setTitle] = useState("");
  const [targetRole, setTargetRole] = useState("Student");
  const [message, setMessage] = useState("");
  const [filterRole, setFilterRole] = useState("All");
  const [successMessage, setSuccessMessage] = useState("");

  const handleAddNotice = (e) => {
    e.preventDefault();

    if (!title.trim() || !message.trim()) {
      setSuccessMessage("Please enter both notice title and message.");
      return;
    }

    const newNotice = {
      id: Date.now(),
      title: title.trim(),
      targetRole,
      date: new Date().toISOString().slice(0, 10),
      message: message.trim()
    };

    setNotices((prev) => [newNotice, ...prev]);
    setTitle("");
    setMessage("");
    setSuccessMessage("Notice published successfully!");
  };

  const visibleNotices =
    filterRole === "All"
      ? notices
      : notices.filter((notice) => notice.targetRole === filterRole);

  const roleCounts = {
    All: notices.length,
    Student: notices.filter((n) => n.targetRole === "Student").length,
    Faculty: notices.filter((n) => n.targetRole === "Faculty").length,
    Parent: notices.filter((n) => n.targetRole === "Parent").length
  };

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
          <h3>{notices.length}</h3>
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
                <option value="Student">Students</option>
                <option value="Faculty">Faculty</option>
                <option value="Parent">Parents</option>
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
            <button type="submit" className="notice-publish-btn">
              Publish Notice →
            </button>
          </div>

          {successMessage && (
            <div className="notice-feedback">{successMessage}</div>
          )}
        </form>
      )}

      <div className="notice-list-card">
        <div className="notice-list-header">
          <div>
            <h3>Latest Announcements</h3>
            <p>Browse all available campus notices.</p>
          </div>

          <div className="notice-filter">
            <label htmlFor="noticeFilter">Filter by audience</label>
            <select
              id="noticeFilter"
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
            >
              <option value="All">All Roles</option>
              <option value="Student">Students</option>
              <option value="Faculty">Faculty</option>
              <option value="Parent">Parents</option>
            </select>
          </div>
        </div>

        <div className="notice-results-count">
          Showing {visibleNotices.length} notice(s)
        </div>

        {visibleNotices.length === 0 ? (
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
                    <span className={`notice-role-badge ${notice.targetRole.toLowerCase()}`}>
                      {notice.targetRole}
                    </span>
                  </div>

                  <p>{notice.message}</p>

                  <div className="notice-date">
                    <span>◷</span> {notice.date}
                  </div>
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
