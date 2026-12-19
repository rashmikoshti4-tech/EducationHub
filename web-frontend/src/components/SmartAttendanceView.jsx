
import React, { useState } from "react";
import {
  mockStudentsForAttendance,
  mockStudentAttendanceSummary,
} from "../mock/campusMockData";
import "../styles/SmartAttendanceView.css";

const mockDayWiseRecords = [
  { date: "2026-12-10", subject: "Data Structures", status: "Present" },
  { date: "2026-12-09", subject: "Database Systems", status: "Present" },
  { date: "2026-12-08", subject: "Web Technologies", status: "Absent" },
];

export default function SmartAttendanceView({ viewRole = "faculty" }) {
  const [selectedDate, setSelectedDate] = useState("2026-12-11");
  const [selectedSubject, setSelectedSubject] = useState("Database Systems");
  const [records, setRecords] = useState(mockStudentsForAttendance);
  const [savedMessage, setSavedMessage] = useState("");

  const isFaculty = viewRole === "faculty";

  const handleStatusChange = (rollNo, newStatus) => {
    setSavedMessage("");
    setRecords((prev) =>
      prev.map((student) =>
        student.rollNo === rollNo
          ? { ...student, status: newStatus }
          : student
      )
    );
  };

  const handleSaveAttendance = (e) => {
    e.preventDefault();
    setSavedMessage(
      `Demo attendance saved for ${selectedSubject} on ${selectedDate}.`
    );
  };

  if (!isFaculty) {
    return (
      <div className="attendance-page">
        <div className="attendance-heading">
          <div>
            <span className="attendance-eyebrow">ACADEMIC OVERVIEW</span>
            <h2>Smart Attendance</h2>
            <p>Student / Parent View — Track your attendance performance.</p>
          </div>
          <div className="attendance-heading-icon">📊</div>
        </div>

        <div className="attendance-summary-grid">
          {mockStudentAttendanceSummary.map((item) => (
            <div className="attendance-summary-card" key={item.subject}>
              <div className="summary-card-top">
                <span className="summary-subject">{item.subject}</span>
                <span className="summary-card-icon">📚</span>
              </div>
              <h3>{item.percentage}%</h3>
              <div className="attendance-progress-track">
                <div
                  className="attendance-progress-fill"
                  style={{
                    width: `${Math.max(0, Math.min(100, item.percentage))}%`,
                  }}
                />
              </div>
              <p>
                Attended: <strong>{item.attended} / {item.total}</strong>
              </p>
            </div>
          ))}
        </div>

        <section className="attendance-panel">
          <div className="attendance-panel-heading">
            <div>
              <h3>Day-wise Attendance Record</h3>
              <p>Your recent subject-wise attendance history.</p>
            </div>
            <span className="attendance-panel-icon">📅</span>
          </div>

          <div className="attendance-table-wrap">
            <table className="attendance-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Subject</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {mockDayWiseRecords.map((row, idx) => (
                  <tr key={idx}>
                    <td>{row.date}</td>
                    <td>{row.subject}</td>
                    <td>
                      <span
                        className={`attendance-status status-${row.status.toLowerCase()}`}
                      >
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="attendance-page">
      <div className="attendance-heading">
        <div>
          <span className="attendance-eyebrow">FACULTY CONTROL PANEL</span>
          <h2>Smart Attendance</h2>
          <p>Manage student attendance and update daily records.</p>
        </div>
        <div className="attendance-heading-icon">📋</div>
      </div>

      <form className="attendance-filter-panel" onSubmit={handleSaveAttendance}>
        <div className="attendance-panel-heading">
          <div>
            <h3>Attendance Session</h3>
            <p>Select a date and subject to mark attendance.</p>
          </div>
        </div>

        <div className="attendance-filter-grid">
          <div className="attendance-field">
            <label htmlFor="attendance-date">Select Date</label>
            <input
              id="attendance-date"
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
            />
          </div>

          <div className="attendance-field">
            <label htmlFor="attendance-subject">Select Subject</label>
            <select
              id="attendance-subject"
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
            >
              <option value="Data Structures">Data Structures</option>
              <option value="Database Systems">Database Systems</option>
              <option value="Web Technologies">Web Technologies</option>
            </select>
          </div>

          <button className="attendance-save-btn" type="submit">
            Save Demo Attendance
          </button>
        </div>
      </form>

      {savedMessage && (
        <div className="attendance-success-message">
          <span>✓</span>
          {savedMessage}
        </div>
      )}

      <section className="attendance-panel">
        <div className="attendance-panel-heading">
          <div>
            <h3>Student Attendance List</h3>
            <p>Choose an attendance status for each student.</p>
          </div>
          <span className="attendance-count">
            {records.length} Students
          </span>
        </div>

        <div className="attendance-table-wrap">
          <table className="attendance-table">
            <thead>
              <tr>
                <th>Roll No</th>
                <th>Student Name</th>
                <th>Attendance Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((student) => (
                <tr key={student.rollNo}>
                  <td className="attendance-roll">{student.rollNo}</td>
                  <td className="attendance-student-name">{student.name}</td>
                  <td>
                    <div className="attendance-action-group">
                      {["Present", "Absent", "Leave"].map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() =>
                            handleStatusChange(student.rollNo, option)
                          }
                          className={`attendance-action-btn ${
                            student.status === option
                              ? `active-${option.toLowerCase()}`
                              : ""
                          }`}
                          aria-pressed={student.status === option}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
