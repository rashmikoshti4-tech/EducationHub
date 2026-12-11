import React, { useState } from "react";
import {
  mockExamsList,
  mockStudentsForMarks,
  mockPrivateResultCard
} from "../mock/campusMockData";

export default function MarksAndResultView({ viewRole = "faculty" }) {
  const [selectedExam, setSelectedExam] = useState(mockExamsList[0].name);
  const [marksRows, setMarksRows] = useState(mockStudentsForMarks);
  const [isPublished, setIsPublished] = useState(mockPrivateResultCard.isPublished);
  const [statusMessage, setStatusMessage] = useState("");

  const handleMarkChange = (rollNo, value) => {
    setStatusMessage("");
    const num = value === "" ? "" : Math.max(0, Number(value));
    setMarksRows((prev) =>
      prev.map((row) =>
        row.rollNo === rollNo ? { ...row, obtainedMarks: num } : row
      )
    );
  };

  const handleSaveMarks = (e) => {
    e.preventDefault();
    setStatusMessage(`Sample marks saved for ${selectedExam}.`);
  };

  const handleTogglePublish = () => {
    const nextState = !isPublished;
    setIsPublished(nextState);
    setStatusMessage(
      nextState
        ? `Result published for ${selectedExam}.`
        : `Result unpublished for ${selectedExam}.`
    );
  };

  if (viewRole === "admin") {
    return (
      <div style={{ padding: "20px", fontFamily: "sans-serif", maxWidth: "1000px", margin: "0 auto", color: "#0f172a" }}>
        <h2 style={{ color: "#0f172a", marginBottom: "4px" }}>Result Publication — Admin View</h2>
        <p style={{ color: "#475569", marginTop: 0 }}>Publish or unpublish exam results for students and parents</p>

        <div style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "18px", background: "#ffffff" }}>
          <div style={{ marginBottom: "12px", fontSize: "14px" }}>
            <strong>Examination:</strong> {selectedExam}
          </div>
          <div style={{ marginBottom: "16px", fontSize: "14px" }}>
            <strong>Current Status:</strong> {isPublished ? "Published" : "Unpublished"}
          </div>
          <button
            type="button"
            onClick={handleTogglePublish}
            style={{ padding: "8px 16px", cursor: "pointer", fontWeight: "600" }}
          >
            {isPublished ? "Unpublish Result" : "Publish Result"}
          </button>
        </div>

        {statusMessage && (
          <div
            style={{
              marginTop: "14px",
              padding: "10px 14px",
              borderRadius: "8px",
              background: "#ecfdf5",
              border: "1px solid #a7f3d0",
              color: "#065f46",
              fontSize: "14px"
            }}
          >
            {statusMessage}
          </div>
        )}
      </div>
    );
  }

  if (viewRole === "student") {
    const totalObtained = mockPrivateResultCard.subjects.reduce(
      (sum, s) => sum + s.obtained,
      0
    );
    const totalMax = mockPrivateResultCard.subjects.reduce(
      (sum, s) => sum + s.total,
      0
    );
    const percentage = ((totalObtained / totalMax) * 100).toFixed(1);

    return (
      <div style={{ padding: "20px", fontFamily: "sans-serif", maxWidth: "1000px", margin: "0 auto", color: "#0f172a" }}>
        <h2 style={{ color: "#0f172a", marginBottom: "4px" }}>Private Result Card — Student / Parent View</h2>
        <p style={{ color: "#475569", marginTop: 0 }}>Personal result card view for the logged-in student</p>

        {!isPublished ? (
          <div style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "18px", background: "#ffffff" }}>
            Result has not been published yet.
          </div>
        ) : (
          <div style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "18px", background: "#ffffff" }}>
            <div style={{ marginBottom: "14px", fontSize: "14px" }}>
              <div><strong>Student:</strong> {mockPrivateResultCard.studentName} (Roll No: {mockPrivateResultCard.rollNo})</div>
              <div><strong>Class:</strong> {mockPrivateResultCard.classGroup}</div>
              <div><strong>Exam:</strong> {mockPrivateResultCard.examName}</div>
            </div>

            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
              <thead>
                <tr style={{ textAlign: "left", borderBottom: "1px solid #e2e8f0" }}>
                  <th style={{ padding: "8px" }}>Subject</th>
                  <th style={{ padding: "8px" }}>Marks Obtained</th>
                  <th style={{ padding: "8px" }}>Max Marks</th>
                </tr>
              </thead>
              <tbody>
                {mockPrivateResultCard.subjects.map((sub) => (
                  <tr key={sub.subject} style={{ borderBottom: "1px solid #f1f5f9" }}>
                    <td style={{ padding: "8px" }}>{sub.subject}</td>
                    <td style={{ padding: "8px" }}>{sub.obtained}</td>
                    <td style={{ padding: "8px" }}>{sub.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ marginTop: "14px", fontSize: "15px", fontWeight: "600" }}>
              Total: {totalObtained} / {totalMax} ({percentage}%)
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ padding: "20px", fontFamily: "sans-serif", maxWidth: "1000px", margin: "0 auto", color: "#0f172a" }}>
      <h2 style={{ color: "#0f172a", marginBottom: "4px" }}>Examination Marks Entry — Faculty View</h2>
      <p style={{ color: "#475569", marginTop: 0 }}>Select an examination and enter student marks</p>

      <form onSubmit={handleSaveMarks}>
        <div
          style={{
            border: "1px solid #cbd5e1",
            borderRadius: "10px",
            padding: "16px",
            background: "#ffffff",
            marginBottom: "14px",
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            alignItems: "flex-end"
          }}
        >
          <div style={{ minWidth: "260px" }}>
            <label style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "4px" }}>
              Select Examination
            </label>
            <select
              value={selectedExam}
              onChange={(e) => setSelectedExam(e.target.value)}
              style={{ width: "100%", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
            >
              {mockExamsList.map((ex) => (
                <option key={ex.id} value={ex.name}>
                  {ex.name}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" style={{ padding: "9px 16px", cursor: "pointer", fontWeight: "600" }}>
            Save Marks
          </button>
        </div>

        {statusMessage && (
          <div
            style={{
              marginBottom: "14px",
              padding: "10px 14px",
              borderRadius: "8px",
              background: "#ecfdf5",
              border: "1px solid #a7f3d0",
              color: "#065f46",
              fontSize: "14px"
            }}
          >
            {statusMessage}
          </div>
        )}

        <div style={{ border: "1px solid #cbd5e1", borderRadius: "10px", padding: "16px", background: "#ffffff" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "14px" }}>
            <thead>
              <tr style={{ textAlign: "left", borderBottom: "1px solid #e2e8f0" }}>
                <th style={{ padding: "8px" }}>Roll No</th>
                <th style={{ padding: "8px" }}>Student Name</th>
                <th style={{ padding: "8px" }}>Marks Obtained</th>
                <th style={{ padding: "8px" }}>Max Marks</th>
              </tr>
            </thead>
            <tbody>
              {marksRows.map((row) => (
                <tr key={row.rollNo} style={{ borderBottom: "1px solid #f1f5f9" }}>
                  <td style={{ padding: "8px", fontWeight: "600" }}>{row.rollNo}</td>
                  <td style={{ padding: "8px" }}>{row.name}</td>
                  <td style={{ padding: "8px" }}>
                    <input
                      type="number"
                      min="0"
                      max={row.totalMarks}
                      value={row.obtainedMarks}
                      onChange={(e) => handleMarkChange(row.rollNo, e.target.value)}
                      style={{ width: "90px", padding: "6px", borderRadius: "6px", border: "1px solid #cbd5e1" }}
                    />
                  </td>
                  <td style={{ padding: "8px" }}>{row.totalMarks}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </form>
    </div>
  );
}