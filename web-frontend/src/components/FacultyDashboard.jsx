
import React from "react";
import {
  mockLecturesToday,
  mockPendingLeaves
} from "../mock/campusMockData";

import {
  BookOpen,
  Clock,
  ClipboardCheck,
  CalendarDays,
  Users,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  GraduationCap
} from "lucide-react";

import "../styles/FacultyDashboard.css";

function FacultyDashboard({ onOpenAttendance }) {
  const pendingAttendanceClasses = mockLecturesToday.filter(
    (item) => !item.attendanceDone
  );

  return (
    <div className="faculty-dashboard">

      {/* Welcome Section */}
      <section className="faculty-welcome">
        <div>
          <span className="faculty-eyebrow">
            EDUCATION HUB | FACULTY PORTAL
          </span>
          <h1>Welcome Back, Faculty!</h1>
          <p>
            Manage your lectures, attendance and student leave requests
            from one place.
          </p>

          <div className="faculty-welcome-info">
            <span><CalendarDays size={16} /> Academic Dashboard</span>
            <span><GraduationCap size={16} /> Faculty Workspace</span>
          </div>
        </div>

        <div className="faculty-welcome-icon">
          <GraduationCap size={76} />
        </div>
      </section>

      {/* Statistics */}
      <section className="faculty-stats">

        <div className="faculty-stat-card">
          <div className="faculty-stat-icon blue">
            <BookOpen />
          </div>
          <div>
            <span>Today's Lectures</span>
            <h2>{mockLecturesToday.length}</h2>
            <small>Scheduled classes</small>
          </div>
        </div>

        <div className="faculty-stat-card">
          <div className="faculty-stat-icon gold">
            <ClipboardCheck />
          </div>
          <div>
            <span>Attendance Pending</span>
            <h2>{pendingAttendanceClasses.length}</h2>
            <small>Classes awaiting attendance</small>
          </div>
        </div>

        <div className="faculty-stat-card">
          <div className="faculty-stat-icon purple">
            <CalendarDays />
          </div>
          <div>
            <span>Pending Leaves</span>
            <h2>{mockPendingLeaves.length}</h2>
            <small>Applications to review</small>
          </div>
        </div>

      </section>

      {/* Lectures */}
      <section className="faculty-panel">

        <div className="faculty-panel-header">
          <div>
            <h2>Today's Lectures</h2>
            <p>Your scheduled classes and attendance status</p>
          </div>

          <span className="faculty-live-badge">
            <span></span> Today's Schedule
          </span>
        </div>

        <div className="faculty-table-wrapper">
          <table className="faculty-table">
            <thead>
              <tr>
                <th>TIME</th>
                <th>SUBJECT</th>
                <th>CLASS</th>
                <th>ATTENDANCE</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {mockLecturesToday.map((lec) => (
                <tr key={lec.id}>
                  <td>
                    <div className="faculty-time">
                      <Clock size={15} />
                      {lec.time}
                    </div>
                  </td>

                  <td>
                    <strong>{lec.subject}</strong>
                  </td>

                  <td>{lec.classGroup}</td>

                  <td>
                    {lec.attendanceDone ? (
                      <span className="faculty-status completed">
                        <CheckCircle2 size={14} />
                        Marked
                      </span>
                    ) : (
                      <span className="faculty-status pending">
                        <AlertCircle size={14} />
                        Pending
                      </span>
                    )}
                  </td>

                  <td>
                    <button
                      type="button"
                      className="faculty-action-btn"
                      onClick={() =>
                        onOpenAttendance && onOpenAttendance(lec)
                      }
                    >
                      Mark Attendance
                      <ArrowUpRight size={15} />
                    </button>
                  </td>
                </tr>
              ))}

              {mockLecturesToday.length === 0 && (
                <tr>
                  <td colSpan="5" className="faculty-empty">
                    No lectures scheduled today.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

      </section>

      {/* Leave Applications */}
      <section className="faculty-panel faculty-leaves">

        <div className="faculty-panel-header">
          <div>
            <h2>Pending Leave Applications</h2>
            <p>Review the latest leave requests</p>
          </div>

          <div className="faculty-leave-icon">
            <Users size={22} />
          </div>
        </div>

        {mockPendingLeaves.length > 0 ? (
          <div className="faculty-leave-list">
            {mockPendingLeaves.map((leave) => (
              <div className="faculty-leave-item" key={leave.id}>
                <div className="faculty-leave-avatar">
                  {leave.name?.charAt(0) || "U"}
                </div>

                <div className="faculty-leave-details">
                  <strong>{leave.name}</strong>
                  <span>{leave.role} · {leave.dates}</span>
                  <p>Reason: {leave.reason}</p>
                </div>

                <span className="faculty-status pending">
                  Pending Review
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="faculty-no-leaves">
            <CheckCircle2 size={24} />
            No pending leave applications.
          </div>
        )}

      </section>

      <footer className="faculty-footer">
        Education Hub © 2026 | Faculty Portal
      </footer>

    </div>
  );
}

export default FacultyDashboard;
