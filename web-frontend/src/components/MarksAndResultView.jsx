
import React, { useState } from "react";
import {
  mockExamsList,
  mockStudentsForMarks,
  mockPrivateResultCard
} from "../mock/campusMockData";

import "./MarksAndResultView.css";

export default function MarksAndResultView({ viewRole = "faculty" }) {
  const [selectedExam, setSelectedExam] = useState(mockExamsList[0].name);
  const [marksRows, setMarksRows] = useState(mockStudentsForMarks);
  const [isPublished, setIsPublished] = useState(
    mockPrivateResultCard.isPublished
  );
  const [statusMessage, setStatusMessage] = useState("");

  const handleMarkChange = (rollNo, value) => {
    setStatusMessage("");

    const num =
      value === ""
        ? ""
        : Math.max(0, Number(value));

    setMarksRows((prev) =>
      prev.map((row) =>
        row.rollNo === rollNo
          ? { ...row, obtainedMarks: num }
          : row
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

  // ADMIN RESULT PUBLICATION VIEW
  if (viewRole === "admin") {
    return (
      <div className="marks-page">
        <div className="marks-header">
          <div>
            <span className="marks-eyebrow">ACADEMIC MANAGEMENT</span>
            <h2>Result Publication</h2>
            <p>Manage examination result publication for students and parents.</p>
          </div>
          <div className="marks-header-icon">✓</div>
        </div>

        <div className="publication-card">
          <div className="publication-top">
            <div>
              <span className="marks-label">SELECTED EXAMINATION</span>
              <h3>{selectedExam}</h3>
            </div>

            <span className={`publication-status ${isPublished ? "published" : "unpublished"}`}>
              {isPublished ? "Published" : "Unpublished"}
            </span>
          </div>

          <div className="publication-info">
            <div className="publication-info-item">
              <span>Examination</span>
              <strong>{selectedExam}</strong>
            </div>

            <div className="publication-info-item">
              <span>Result Visibility</span>
              <strong>{isPublished ? "Visible to students" : "Hidden from students"}</strong>
            </div>
          </div>

          <button
            type="button"
            className={`primary-action ${isPublished ? "danger-action" : ""}`}
            onClick={handleTogglePublish}
          >
            {isPublished ? "Unpublish Result" : "Publish Result"}
          </button>
        </div>

        {statusMessage && (
          <div className="marks-message">
            <span>✓</span> {statusMessage}
          </div>
        )}

        <div className="marks-note">
          <strong>Note:</strong> This is a frontend demo. Publication status is
          maintained locally and is not saved to a backend database.
        </div>
      </div>
    );
  }

  // STUDENT PRIVATE RESULT VIEW
  if (viewRole === "student") {
    const totalObtained = mockPrivateResultCard.subjects.reduce(
      (sum, subject) => sum + subject.obtained,
      0
    );

    const totalMax = mockPrivateResultCard.subjects.reduce(
      (sum, subject) => sum + subject.total,
      0
    );

    const percentage =
      totalMax > 0
        ? ((totalObtained / totalMax) * 100).toFixed(1)
        : "0.0";

    return (
      <div className="marks-page">
        <div className="marks-header">
          <div>
            <span className="marks-eyebrow">STUDENT ACADEMICS</span>
            <h2>My Private Result</h2>
            <p>View your personal examination performance and marks.</p>
          </div>
          <div className="marks-header-icon">★</div>
        </div>

        {!isPublished ? (
          <div className="result-unavailable">
            <div className="result-lock">⌛</div>
            <h3>Result Not Published Yet</h3>
            <p>
              Your examination result will be available here once the
              administration publishes it.
            </p>
            <span className="publication-status unpublished">
              Awaiting Publication
            </span>
          </div>
        ) : (
          <>
            <div className="student-result-card">
              <div className="result-card-heading">
                <div>
                  <span className="marks-eyebrow">OFFICIAL RESULT SUMMARY</span>
                  <h3>Academic Result Card</h3>
                </div>
                <span className="publication-status published">Published</span>
              </div>

              <div className="student-details-grid">
                <div>
                  <span>Student Name</span>
                  <strong>{mockPrivateResultCard.studentName}</strong>
                </div>
                <div>
                  <span>Roll Number</span>
                  <strong>{mockPrivateResultCard.rollNo}</strong>
                </div>
                <div>
                  <span>Class / Group</span>
                  <strong>{mockPrivateResultCard.classGroup}</strong>
                </div>
                <div>
                  <span>Examination</span>
                  <strong>{mockPrivateResultCard.examName}</strong>
                </div>
              </div>
            </div>

            <div className="result-summary-grid">
              <div className="result-summary-card">
                <span>Total Obtained</span>
                <h3>{totalObtained}</h3>
                <small>Out of {totalMax} marks</small>
              </div>

              <div className="result-summary-card highlight-summary">
                <span>Overall Percentage</span>
                <h3>{percentage}%</h3>
                <small>Overall performance</small>
              </div>

              <div className="result-summary-card">
                <span>Total Subjects</span>
                <h3>{mockPrivateResultCard.subjects.length}</h3>
                <small>Subjects evaluated</small>
              </div>
            </div>

            <div className="marks-panel">
              <div className="marks-panel-heading">
                <div>
                  <h3>Subject-wise Performance</h3>
                  <p>Your examination marks in each subject.</p>
                </div>
              </div>

              <div className="table-responsive">
                <table className="marks-table">
                  <thead>
                    <tr>
                      <th>Subject</th>
                      <th>Marks Obtained</th>
                      <th>Maximum Marks</th>
                      <th>Percentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mockPrivateResultCard.subjects.map((subject) => {
                      const subjectPercentage =
                        subject.total > 0
                          ? ((subject.obtained / subject.total) * 100).toFixed(1)
                          : "0.0";

                      return (
                        <tr key={subject.subject}>
                          <td><strong>{subject.subject}</strong></td>
                          <td>{subject.obtained}</td>
                          <td>{subject.total}</td>
                          <td>
                            <span className="percentage-badge">
                              {subjectPercentage}%
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  // FACULTY MARKS ENTRY VIEW
  return (
    <div className="marks-page">
      <div className="marks-header">
        <div>
          <span className="marks-eyebrow">FACULTY ACADEMICS</span>
          <h2>Examination Marks Entry</h2>
          <p>Enter, review and save student examination marks.</p>
        </div>
        <div className="marks-header-icon">✎</div>
      </div>

      <div className="marks-stats-grid">
        <div className="marks-stat-card">
          <span>Total Students</span>
          <h3>{marksRows.length}</h3>
          <small>In this class</small>
        </div>

        <div className="marks-stat-card">
          <span>Selected Examination</span>
          <h3 className="exam-stat">{selectedExam}</h3>
          <small>Current examination</small>
        </div>

        <div className="marks-stat-card">
          <span>Marks Entered</span>
          <h3>
            {marksRows.filter(
              (row) => row.obtainedMarks !== ""
            ).length}
          </h3>
          <small>Student records</small>
        </div>
      </div>

      <form onSubmit={handleSaveMarks}>
        <div className="marks-panel">
          <div className="marks-panel-heading">
            <div>
              <h3>Examination Settings</h3>
              <p>Select the examination before entering marks.</p>
            </div>
          </div>

          <div className="marks-form-row">
            <div className="marks-form-group">
              <label htmlFor="examSelect">Select Examination</label>
              <select
                id="examSelect"
                value={selectedExam}
                onChange={(e) => setSelectedExam(e.target.value)}
              >
                {mockExamsList.map((exam) => (
                  <option key={exam.id} value={exam.name}>
                    {exam.name}
                  </option>
                ))}
              </select>
            </div>

            <button type="submit" className="primary-action">
              Save Marks
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className="marks-message">
            <span>✓</span> {statusMessage}
          </div>
        )}

        <div className="marks-panel">
          <div className="marks-panel-heading">
            <div>
              <h3>Student Marks Register</h3>
              <p>Enter the obtained marks for each student.</p>
            </div>
            <span className="student-count">
              {marksRows.length} Students
            </span>
          </div>

          <div className="table-responsive">
            <table className="marks-table">
              <thead>
                <tr>
                  <th>Roll Number</th>
                  <th>Student Name</th>
                  <th>Marks Obtained</th>
                  <th>Maximum Marks</th>
                </tr>
              </thead>

              <tbody>
                {marksRows.map((row) => (
                  <tr key={row.rollNo}>
                    <td><strong>{row.rollNo}</strong></td>
                    <td>{row.name}</td>
                    <td>
                      <input
                        className="marks-input"
                        type="number"
                        min="0"
                        max={row.totalMarks}
                        value={row.obtainedMarks}
                        onChange={(e) =>
                          handleMarkChange(row.rollNo, e.target.value)
                        }
                      />
                    </td>
                    <td>{row.totalMarks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </form>

      <div className="marks-note">
        <strong>Note:</strong> Please verify all marks before saving.
        This is currently a frontend demo and does not store data in a backend.
      </div>
    </div>
  );
}
