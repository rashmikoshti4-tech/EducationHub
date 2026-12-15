import React, { useEffect, useState } from "react";
import { getAttendanceRecords, createAttendanceRecord } from "../services/api";
import {
  mockStudentsForAttendance,
  mockStudentAttendanceSummary,
} from "../mock/campusMockData";

const mockDayWiseRecords = [
  { date: "2026-12-10", subject: "Data Structures", status: "Present" },
  { date: "2026-12-09", subject: "Database Systems", status: "Present" },
  { date: "2026-12-08", subject: "Web Technologies", status: "Absent" },
];

export default function SmartAttendanceView({ viewRole = "faculty" }) {
  const [backendRecords, setBackendRecords] = useState([]);
  const [students, setStudents] = useState(mockStudentsForAttendance);
  const [selectedDate, setSelectedDate] = useState("2026-12-15");
  const [selectedSubject, setSelectedSubject] = useState("Database Systems");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [savedMessage, setSavedMessage] = useState("");

  const fetchAttendance = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getAttendanceRecords();
      const data = Array.isArray(res.data) ? res.data : res.data.results || [];
      setBackendRecords(data);
      return data;
    } catch (err) {
      setError("Could not load attendance from backend.");
      return [];
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  const handleStatusChange = (rollNo, newStatus) => {
    setSavedMessage("");
    setStudents((prev) =>
      prev.map((student) =>
        student.rollNo === rollNo ? { ...student, status: newStatus } : student
      )
    );
  };

  const handleSaveAttendance = async (e) => {
    e.preventDefault();
    setSavedMessage("");
    setError("");

    const statusMap = {
      Present: "PRESENT",
      Absent: "ABSENT",
      Leave: "LATE",
    };

    try {
      let savedCount = 0;

      for (const student of students) {
        const studentId = student.id || student.user_id || student.rollNo;
        if (!studentId) continue;

        await createAttendanceRecord({
          student: studentId,
          date: selectedDate,
          subject: selectedSubject,
          status: statusMap[student.status] || "PRESENT",
          remarks: student.status === "Leave" ? "Leave" : "",
        });
        savedCount += 1;
      }

      if (savedCount === 0) {
        setError("No valid student ID found. Check mockStudentsForAttendance.");
        return;
      }

      const updatedRecords = await fetchAttendance();
      setSavedMessage(
        `Attendance saved to backend for ${selectedSubject} on ${selectedDate} (${updatedRecords.length} total backend records).`
      );
    } catch (err) {
      const data = err?.response?.data;
      const msg =
        data?.detail ||
        (typeof data === "object" && data !== null ? JSON.stringify(data) : null) ||
        "Could not save attendance to backend. Check student IDs and login token.";
      setError(msg);
    }
  };

  if (viewRole !== "faculty") {
    return (
      <div style={{ padding: "20px", fontFamily: "sans-serif", maxWidth: "1000px", margin: "0 auto", color: "#0f172a" }}>
        <h2 style={{ color: "#0f172a", marginBottom: "4px" }}>Smart Attendance — Student / Parent View</h2>
        <p style={{ color: "#475569", marginTop: 0 }}>Subject-wise attendance percentage and day-wise record</p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "12px", margin: "16px 0" }}>
          {mockStudentAttendanceSummary.map((item) => (
            <div
              key={item.subject}
              style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "14px", background: "#ffffff" }}
            >
              <div style={{ fontSize: "14px", fontWeight: "600", color: "#334155" }}>{item.subject}</div>
              <div style={{ fontSize: "24px", fontWeight: "700", marginTop: "6px", color: "#0f172a" }}>{item.percentage}%</div>
              <div style={{ fontSize: "12px", color: "#64748b", marginTop: "4px" }}>
                Attended: {item.attended} / {item.total}
              </div>
            </div>
          ))}
        </div>

        <div style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "16px", background: "#ffffff" }}>
          <h3 style={{ marginTop: 0, color: "#0f172a" }}>Day-wise Attendance Record</h3>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid #e2e8f0", color: "#334155" }}>
                <th style={{ padding: "8px" }}>Date</th>
                <th style={{ padding: "8px" }}>Subject</th>
                <th style={{ padding: "8px" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {mockDayWiseRecords.map((row, idx) => (
                <tr key={idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "8px" }}>{row.date}</td>
                  <td style={{ padding: "8px" }}>{row.subject}</td>
                  <td style={{ padding: "8px" }}>{row.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif", maxWidth: "1000px", margin: "0 auto", color: "#0f172a" }}>
      <h2 style={{ color: "#0f172a", marginBottom: "4px" }}>Smart Attendance — Faculty View</h2>
      <p style={{ color: "#475569", marginTop: 0 }}>Select date and subject to mark Present / Absent / Leave</p>

      <form
        onSubmit={handleSaveAttendance}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: "12px",
          border: "1px solid #cbd5e1",
          borderRadius: "10px",
          padding: "16px",
          background: "#ffffff",
          marginBottom: "16px"
        }}
      >
        <div>
          <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px", color: "#334155" }}>
            Date
          </label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
          />
        </div>

        <div>
          <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px", color: "#334155" }}>
            Subject
          </label>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
          >
            <option value="Data Structures">Data Structures</option>
            <option value="Database Systems">Database Systems</option>
            <option value="Web Technologies">Web Technologies</option>
          </select>
        </div>

        <div style={{ display: "flex", alignItems: "flex-end" }}>
          <button
            type="submit"
            disabled={loading}
            style={{ width: "100%", padding: "9px 14px", cursor: "pointer", fontWeight: "600" }}
          >
            {loading ? "Saving..." : "Save Attendance"}
          </button>
        </div>
      </form>

      {error && (
        <div
          style={{
            padding: "10px 14px",
            borderRadius: "8px",
            background: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#991b1b",
            marginBottom: "16px",
            fontSize: "14px"
          }}
        >
          {error}
        </div>
      )}

      {savedMessage && (
        <div
          style={{
            padding: "10px 14px",
            borderRadius: "8px",
            background: "#ecfdf5",
            border: "1px solid #a7f3d0",
            color: "#065f46",
            marginBottom: "16px",
            fontSize: "14px"
          }}
        >
          {savedMessage}
        </div>
      )}

      <div style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "16px", background: "#ffffff" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
          <thead>
            <tr style={{ textAlign: "left", borderBottom: "1px solid #e2e8f0", color: "#334155" }}>
              <th style={{ padding: "8px" }}>Roll No</th>
              <th style={{ padding: "8px" }}>Student Name</th>
              <th style={{ padding: "8px" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.rollNo} style={{ borderBottom: "1px solid #f1f5f9" }}>
                <td style={{ padding: "8px", fontWeight: "600" }}>{student.rollNo}</td>
                <td style={{ padding: "8px" }}>{student.name}</td>
                <td style={{ padding: "8px", display: "flex", gap: "8px" }}>
                  {["Present", "Absent", "Leave"].map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => handleStatusChange(student.rollNo, option)}
                      style={{
                        padding: "5px 10px",
                        cursor: "pointer",
                        fontWeight: student.status === option ? "bold" : "normal"
                      }}
                    >
                      {option}
                    </button>
                  ))}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}