
import { useState } from "react";
import {
  Search, CheckCircle, XCircle, Clock,
  Users, UserCheck, UserX
} from "lucide-react";
import "./UserApproval.css";

const initialUsers = [
  { id: 1, name: "Rahul Sharma", email: "rahul@gmail.com", role: "STUDENT", status: "PENDING_APPROVAL" },
  { id: 2, name: "Priya Patel", email: "priya@gmail.com", role: "FACULTY", status: "PENDING_APPROVAL" },
  { id: 3, name: "Amit Verma", email: "amit@gmail.com", role: "STUDENT", status: "APPROVED" },
  { id: 4, name: "Neha Singh", email: "neha@gmail.com", role: "PARENT", status: "REJECTED" },
  { id: 5, name: "Karan Mehta", email: "karan@gmail.com", role: "FACULTY", status: "PENDING_APPROVAL" }
];

export default function UserApproval() {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL");

  const updateStatus = (id, status) => {
    setUsers(prev =>
      prev.map(user =>
        user.id === id ? { ...user, status } : user
      )
    );
  };

  const pending = users.filter(u => u.status === "PENDING_APPROVAL").length;
  const approved = users.filter(u => u.status === "APPROVED").length;
  const rejected = users.filter(u => u.status === "REJECTED").length;

  const filteredUsers = users.filter(user => {
    const matchesSearch =
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === "ALL" || user.status === filter;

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
          <div><span>Pending Requests</span><strong>{pending}</strong></div>
        </div>
        <div className="approval-stat">
          <UserCheck />
          <div><span>Approved Users</span><strong>{approved}</strong></div>
        </div>
        <div className="approval-stat">
          <UserX />
          <div><span>Rejected Users</span><strong>{rejected}</strong></div>
        </div>
        <div className="approval-stat">
          <Users />
          <div><span>Total Users</span><strong>{users.length}</strong></div>
        </div>
      </div>

      <div className="approval-table-card">
        <div className="approval-toolbar">
          <div>
            <h2>Registered Users</h2>
            <p>Review and manage account requests.</p>
          </div>

          <div className="approval-search">
            <Search size={17} />
            <input
              placeholder="Search users..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="approval-filters">
          {[
            ["ALL", "All Users"],
            ["PENDING_APPROVAL", "Pending"],
            ["APPROVED", "Approved"],
            ["REJECTED", "Rejected"]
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
              {filteredUsers.map(user => (
                <tr key={user.id}>
                  <td>
                    <div className="approval-user">
                      <div className="approval-avatar">
                        {user.name.charAt(0)}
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
                    <span className={`approval-status ${user.status.toLowerCase()}`}>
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
                          onClick={() => updateStatus(user.id, "APPROVED")}
                        >
                          <CheckCircle size={15} /> Approve
                        </button>
                        <button
                          className="reject-btn"
                          onClick={() => updateStatus(user.id, "REJECTED")}
                        >
                          <XCircle size={15} /> Reject
                        </button>
                      </div>
                    ) : (
                      <span className="approval-no-action">No action needed</span>
                    )}
                  </td>
                </tr>
              ))}

              {filteredUsers.length === 0 && (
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
