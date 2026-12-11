import React, { useState } from "react";
import { mockNoticesList } from "../mock/campusMockData";

export default function TargetedNoticeBoard({ canPost = true }) {
  const [notices, setNotices] = useState(mockNoticesList);
  const [title, setTitle] = useState("");
  const [targetRole, setTargetRole] = useState("Student");
  const [message, setMessage] = useState("");
  const [filterRole, setFilterRole] = useState("All");

  const handleAddNotice = (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;

    const newNotice = {
      id: Date.now(),
      title: title.trim(),
      targetRole,
      date: "2026-12-10",
      message: message.trim()
    };

    setNotices((prev) => [newNotice, ...prev]);
    setTitle("");
    setMessage("");
  };

  const visibleNotices =
    filterRole === "All"
      ? notices
      : notices.filter((n) => n.targetRole === filterRole);

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif", maxWidth: "1000px", margin: "0 auto", color: "#0f172a" }}>
      <h2 style={{ color: "#0f172a", marginBottom: "4px" }}>Targeted Notice Board</h2>
      <p style={{ color: "#475569", marginTop: 0 }}>Post role-targeted notices and view announcements</p>

      {canPost && (
        <form
          onSubmit={handleAddNotice}
          style={{
            border: "1px solid #cbd5e1",
            borderRadius: "10px",
            padding: "16px",
            background: "#ffffff",
            marginBottom: "16px"
          }}
        >
          <h3 style={{ marginTop: 0 }}>Post New Notice</h3>
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "12px", marginBottom: "12px" }}>
            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>
                Notice Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter notice title"
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
              />
            </div>

            <div>
              <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>
                Target Role
              </label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
              >
                <option value="Student">Student</option>
                <option value="Faculty">Faculty</option>
                <option value="Parent">Parent</option>
              </select>
            </div>
          </div>

          <div style={{ marginBottom: "12px" }}>
            <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>
              Message
            </label>
            <textarea
              rows="2"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write notice details..."
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
            />
          </div>

          <button type="submit" style={{ padding: "8px 16px", cursor: "pointer", fontWeight: "600" }}>
            Publish Notice
          </button>
        </form>
      )}

      <div style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "16px", background: "#ffffff" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
          <h3 style={{ margin: 0 }}>Notices</h3>
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            style={{ padding: "6px 10px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
          >
            <option value="All">All Roles</option>
            <option value="Student">Student</option>
            <option value="Faculty">Faculty</option>
            <option value="Parent">Parent</option>
          </select>
        </div>

        {visibleNotices.map((notice) => (
          <div
            key={notice.id}
            style={{ padding: "10px 0", borderBottom: "1px solid #f1f5f9", fontSize: "14px" }}
          >
            <div>
              <strong>{notice.title}</strong> — <span>Target: {notice.targetRole}</span>{" "}
              <span style={{ color: "#64748b" }}>({notice.date})</span>
            </div>
            <div style={{ color: "#334155", marginTop: "4px" }}>{notice.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
}