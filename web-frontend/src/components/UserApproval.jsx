import { useEffect, useState } from "react";
import {
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  UserCheck,
  UserX,
  RefreshCw,
} from "lucide-react";
import { adminApi } from "../services/api";
import "../styles/UserApproval.css";

const normalizeUsersResponse = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.users)) return data.users;
  if (Array.isArray(data?.pending_users)) return data.pending_users;
  return [];
};

const normalizeUserRow = (user, index) => {
  const fullName =
    user.name ||
    user.full_name ||
    [user.first_name, user.last_name].filter(Boolean).join(" ") ||
    user.username ||
    "User";

  const rawStatus = (user.status || user.approval_status || "PENDING_APPROVAL")
    .toString()
    .toUpperCase();

  const status =
    rawStatus === "PENDING" ? "PENDING_APPROVAL" : rawStatus;

  return {
    id: user.id ?? user.user_id ?? index,
    name: fullName,
    email: user.email || "",
    role: (user.role || user.user_role || "USER").toString().toUpperCase(),
    status,
  };
};

export default function UserApproval() {
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const fetchUsersAndSummary = async () => {
    setLoading(true);
    setFeedback({ type: "", text: "" });

    try {
      const [usersRes, summaryRes] = await Promise.allSettled([
        adminApi.getPendingUsers(),
        adminApi.getPendingSummary(),
      ]);

      if (usersRes.status === "fulfilled") {
        const list = normalizeUsersResponse(usersRes.value?.data).map(
          normalizeUserRow
        );
        setUsers(list);
      } else {
        const err = usersRes.reason;
        const msg =
          err?.response?.data?.detail ||
          err?.response?.data?.message ||
          "Failed to load users from backend.";
        setFeedback({ type: "error", text: msg });
        setUsers([]);
      }

      if (summaryRes.status === "fulfilled") {
        setSummary(summaryRes.value?.data || null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsersAndSummary();
  }, []);

  const updateStatus = async (id, nextStatus) => {
    setBusyId(id);
    setFeedback({ type: "", text: "" });

    try {
      if (nextStatus === "APPROVED") {
        await adminApi.approveUser(id, { status: "APPROVED" });
      } else {
        await adminApi.decideUser(id, {
          status: "REJECTED",
          decision: "REJECTED",
          action: "reject",
        });
      }

      setUsers((prev) =>
        prev.map((user) =>
          user.id === id ? { ...user, status: nextStatus } : user
        )
      );

      setFeedback({
        type: "success",
        text:
          nextStatus === "APPROVED"
            ? "User approved successfully."
            : "User rejected successfully.",
      });

      fetchUsersAndSummary();
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        `Failed to mark user as ${nextStatus.toLowerCase()}.`;
      setFeedback({ type: "error", text: msg });
    } finally {
      setBusyId(null);
    }
  };

  const pending =
    summary?.pending_users ??
    summary?.pending ??
    users.filter((u) => u.status === "PENDING_APPROVAL").length;
  const approved =
    summary?.approved_users ??
    summary?.approved ??
    users.filter((u) => u.status === "APPROVED").length;
  const rejected =
    summary?.rejected_users ??
    summary?.rejected ??
    users.filter((u) => u.status === "REJECTED").length;
  const total = summary?.total_users ?? summary?.total ?? users.length;

  const filteredUsers = users.filter((user) => {
    const q = search.toLowerCase();
    const matchesSearch =
      user.name.toLowerCase().includes(q) ||
      user.email.toLowerCase().includes(q) ||
      user.role.toLowerCase().includes(q);

    const matchesFilter = filter === "ALL" || user.status === filter;

    return matchesSearch && matchesFilter;
  });

  return (
    <div className="approval-page">
      <div className="approval-heading">
        <div>
          <span className="approval-eyebrow">ADMINISTRATION</span>
          <h1>User Approval</h1>
          <p>Manage registration requests and user access.</p>
        </div>
        <div className="approval-heading-icon">
          <Users size={27} />
        </div>
      </div>

      <div className="approval-stats">
        <div className="approval-stat">
          <Clock />
          <div>
            <span>Pending Requests</span>
            <strong>{pending}</strong>
          </div>
        </div>
        <div className="approval-stat">
          <UserCheck />
          <div>
            <span>Approved Users</span>
            <strong>{approved}</strong>
          </div>
        </div>
        <div className="approval-stat">
          <UserX />
          <div>
            <span>Rejected Users</span>
            <strong>{rejected}</strong>
          </div>
        </div>
        <div className="approval-stat">
          <Users />
          <div>
            <span>Total Users</span>
            <strong>{total}</strong>
          </div>
        </div>
      </div>

      {feedback.text && (
        <div className={`approval-feedback ${feedback.type}`}>
          {feedback.text}
        </div>
      )}

      <div className="approval-table-card">
        <div className="approval-toolbar">
          <div>
            <h2>Registered Users</h2>
            <p>Review and manage account requests.</p>
          </div>

          <div className="approval-toolbar-right">
            <div className="approval-search">
              <Search size={17} />
              <input
                placeholder="Search users..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button
              type="button"
              className="refresh-btn"
              onClick={fetchUsersAndSummary}
              disabled={loading}
              title="Refresh list"
            >
              <RefreshCw size={16} /> Refresh
            </button>
          </div>
        </div>

        <div className="approval-filters">
          {[
            ["ALL", "All Users"],
            ["PENDING_APPROVAL", "Pending"],
            ["APPROVED", "Approved"],
            ["REJECTED", "Rejected"],
          ].map(([value, label]) => (
            <button
              key={value}
              className={filter === value ? "active" : ""}
              onClick={() => setFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="approval-table-wrap">
          <table className="approval-table">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="4" className="approval-empty">
                    Loading users...
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user) => {
                  const isBusy = busyId === user.id;

                  return (
                    <tr key={user.id}>
                      <td>
                        <div className="approval-user">
                          <div className="approval-avatar">
                            {user.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <strong>{user.name}</strong>
                            <span>{user.email}</span>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="approval-role">{user.role}</span>
                      </td>
                      <td>
                        <span
                          className={`approval-status ${user.status.toLowerCase()}`}
                        >
                          {user.status === "PENDING_APPROVAL"
                            ? "Pending"
                            : user.status === "APPROVED"
                            ? "Approved"
                            : "Rejected"}
                        </span>
                      </td>
                      <td>
                        {user.status === "PENDING_APPROVAL" ? (
                          <div className="approval-actions">
                            <button
                              className="approve-btn"
                              disabled={isBusy}
                              onClick={() => updateStatus(user.id, "APPROVED")}
                            >
                              <CheckCircle size={15} />{" "}
                              {isBusy ? "Saving..." : "Approve"}
                            </button>
                            <button
                              className="reject-btn"
                              disabled={isBusy}
                              onClick={() => updateStatus(user.id, "REJECTED")}
                            >
                              <XCircle size={15} />{" "}
                              {isBusy ? "Saving..." : "Reject"}
                            </button>
                          </div>
                        ) : (
                          <span className="approval-no-action">
                            No action needed
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}

              {!loading && filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="4" className="approval-empty">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}