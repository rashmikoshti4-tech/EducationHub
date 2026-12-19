
import { useEffect, useState } from "react";
import {
  createMarksRecord,
  getMarksRecords,
  getPrivateMarks,
  publishMarksRecord,
  unpublishMarksRecord,
  downloadMarksheetPdf,
} from "../services/api";

import "../styles/MarksAndResultView.css";

export default function MarksAndResultView({ viewRole = "faculty" }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");

  const [formData, setFormData] = useState({
    student: "",
    subject: "",
    exam_name: "Internal Exam",
    marks_obtained: "",
    total_marks: "100",
  });

  const isAdmin = viewRole === "admin";
  const isStudent = viewRole === "student";
  const isParent = viewRole === "parent";
  const isPrivateView = isStudent || isParent;

  const getList = (data) => {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.results)) return data.results;
    return [];
  };

  const getErrorMessage = (err, fallback) => {
    const data = err.response?.data;

    if (typeof data === "string") return data;
    if (data?.detail) return data.detail;
    if (data) return JSON.stringify(data);

    return fallback;
  };

  const loadMarks = async () => {
    setLoading(true);
    setError("");

    try {
      const response = isPrivateView
        ? await getPrivateMarks()
        : await getMarksRecords();

      setRecords(getList(response.data));
    } catch (err) {
      setError(
        getErrorMessage(err, "Failed to load marks records.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMarks();
  }, [viewRole]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSubmitting(true);
    setError("");
    setStatusMessage("");

    try {
      await createMarksRecord({
        student: Number(formData.student),
        subject: formData.subject.trim(),
        exam_name: formData.exam_name.trim() || "Internal Exam",
        marks_obtained: Number(formData.marks_obtained),
        total_marks: Number(formData.total_marks),
      });

      setFormData({
        student: "",
        subject: "",
        exam_name: "Internal Exam",
        marks_obtained: "",
        total_marks: "100",
      });

      setStatusMessage("Marks saved successfully. Result is not published yet.");
      await loadMarks();
    } catch (err) {
      setError(
        getErrorMessage(err, "Failed to save marks.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublishToggle = async (item) => {
    setError("");
    setStatusMessage("");

    try {
      if (item.published) {
        await unpublishMarksRecord(item.id);
        setStatusMessage("Result unpublished successfully.");
      } else {
        await publishMarksRecord(item.id);
        setStatusMessage("Result published successfully.");
      }

      await loadMarks();
    } catch (err) {
      setError(
        getErrorMessage(err, "Unable to update publication status.")
      );
    }
  };

  const handleDownloadPdf = async (studentId) => {
    if (!studentId) {
      setError("Student ID is not available for PDF download.");
      return;
    }

    try {
      setError("");

      const response = await downloadMarksheetPdf(studentId);
      const fileUrl = window.URL.createObjectURL(
        new Blob([response.data], { type: "application/pdf" })
      );

      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = `marksheet-${studentId}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(fileUrl);
    } catch (err) {
      setError(
        getErrorMessage(err, "Failed to download marksheet.")
      );
    }
  };

  const getPercentage = (obtained, total) => {
    const obtainedValue = Number(obtained) || 0;
    const totalValue = Number(total) || 0;

    if (totalValue <= 0) return "0.0";

    return ((obtainedValue / totalValue) * 100).toFixed(1);
  };

  const totalObtained = records.reduce(
    (sum, item) => sum + Number(item.marks_obtained || 0),
    0
  );

  const totalMaximum = records.reduce(
    (sum, item) => sum + Number(item.total_marks || 0),
    0
  );

  const overallPercentage =
    totalMaximum > 0
      ? ((totalObtained / totalMaximum) * 100).toFixed(1)
      : "0.0";

  // STUDENT AND PARENT PRIVATE RESULT VIEW
  if (isPrivateView) {
    return (
      <div className="marks-page">
        <div className="marks-header">
          <div>
            <span className="marks-eyebrow">
              {isParent ? "PARENT ACADEMICS" : "STUDENT ACADEMICS"}
            </span>
            <h2>{isParent ? "Linked Student Results" : "My Private Result"}</h2>
            <p>
              View published examination results and academic performance.
            </p>
          </div>

          <div className="marks-header-icon">★</div>
        </div>

        {error && <div className="marks-message">{error}</div>}

        {loading ? (
          <p>Loading results...</p>
        ) : records.length === 0 ? (
          <div className="result-unavailable">
            <div className="result-lock">⌛</div>
            <h3>No Published Results Available</h3>
            <p>
              Published results will appear here when they are made
              available by your institution.
            </p>
            <span className="publication-status unpublished">
              Awaiting Results
            </span>
          </div>
        ) : (
          <>
            <div className="result-summary-grid">
              <div className="result-summary-card">
                <span>Total Obtained</span>
                <h3>{totalObtained}</h3>
                <small>Out of {totalMaximum} marks</small>
              </div>

              <div className="result-summary-card highlight-summary">
                <span>Overall Percentage</span>
                <h3>{overallPercentage}%</h3>
                <small>Published records</small>
              </div>

              <div className="result-summary-card">
                <span>Total Subjects</span>
                <h3>{records.length}</h3>
                <small>Published records</small>
              </div>
            </div>

            <div className="marks-panel">
              <div className="marks-panel-heading">
                <div>
                  <h3>Published Examination Results</h3>
                  <p>
                    {isParent
                      ? "Results of students linked to your account."
                      : "Your published subject-wise marks."}
                  </p>
                </div>
              </div>

              <div className="table-responsive">
                <table className="marks-table">
                  <thead>
                    <tr>
                      {isParent && <th>Student</th>}
                      <th>Subject</th>
                      <th>Examination</th>
                      <th>Obtained</th>
                      <th>Total</th>
                      <th>Percentage</th>
                    </tr>
                  </thead>

                  <tbody>
                    {records.map((item) => (
                      <tr key={item.id}>
                        {isParent && (
                          <td>
                            {item.student_name || `Student #${item.student}`}
                          </td>
                        )}
                        <td><strong>{item.subject}</strong></td>
                        <td>{item.exam_name}</td>
                        <td>{item.marks_obtained}</td>
                        <td>{item.total_marks}</td>
                        <td>
                          <span className="percentage-badge">
                            {getPercentage(
                              item.marks_obtained,
                              item.total_marks
                            )}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {!isParent && records[0]?.student && (
                <button
                  type="button"
                  className="primary-action"
                  onClick={() => handleDownloadPdf(records[0].student)}
                >
                  Download Marksheet PDF
                </button>
              )}
            </div>
          </>
        )}
      </div>
    );
  }

  // ADMIN RESULT PUBLICATION VIEW
  if (isAdmin) {
    return (
      <div className="marks-page">
        <div className="marks-header">
          <div>
            <span className="marks-eyebrow">ACADEMIC MANAGEMENT</span>
            <h2>Result Publication</h2>
            <p>Review examination marks and manage result publication.</p>
          </div>

          <div className="marks-header-icon">✓</div>
        </div>

        {error && <div className="marks-message">{error}</div>}
        {statusMessage && (
          <div className="marks-message">✓ {statusMessage}</div>
        )}

        <div className="marks-panel">
          <div className="marks-panel-heading">
            <div>
              <h3>Marks Publication Register</h3>
              <p>Only published records are visible to students and parents.</p>
            </div>
            <span className="student-count">{records.length} Records</span>
          </div>

          {loading ? (
            <p>Loading marks...</p>
          ) : (
            <div className="table-responsive">
              <table className="marks-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Subject</th>
                    <th>Examination</th>
                    <th>Marks</th>
                    <th>Percentage</th>
                    <th>Publication</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {records.length === 0 ? (
                    <tr>
                      <td colSpan="7">No marks records found.</td>
                    </tr>
                  ) : (
                    records.map((item) => (
                      <tr key={item.id}>
                        <td>
                          {item.student_name || `Student #${item.student}`}
                        </td>
                        <td>{item.subject}</td>
                        <td>{item.exam_name}</td>
                        <td>
                          {item.marks_obtained} / {item.total_marks}
                        </td>
                        <td>
                          {getPercentage(
                            item.marks_obtained,
                            item.total_marks
                          )}%
                        </td>
                        <td>
                          <span
                            className={`publication-status ${
                              item.published ? "published" : "unpublished"
                            }`}
                          >
                            {item.published ? "Published" : "Unpublished"}
                          </span>
                        </td>
                        <td>
                          <button
                            type="button"
                            className={`primary-action ${
                              item.published ? "danger-action" : ""
                            }`}
                            onClick={() => handlePublishToggle(item)}
                          >
                            {item.published ? "Unpublish" : "Publish"}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="marks-note">
          <strong>Note:</strong> Publication changes are sent to the backend.
          Only authorized administrators can publish or unpublish results.
        </div>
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
          <p>Enter and save student examination marks.</p>
        </div>

        <div className="marks-header-icon">✎</div>
      </div>

      <div className="marks-stats-grid">
        <div className="marks-stat-card">
          <span>Total Records</span>
          <h3>{records.length}</h3>
          <small>Available marks records</small>
        </div>

        <div className="marks-stat-card">
          <span>Marks Entered</span>
          <h3>{records.length}</h3>
          <small>Saved records</small>
        </div>

        <div className="marks-stat-card">
          <span>Pending Publication</span>
          <h3>{records.filter((item) => !item.published).length}</h3>
          <small>Awaiting admin publication</small>
        </div>
      </div>

      {error && <div className="marks-message">{error}</div>}
      {statusMessage && (
        <div className="marks-message">✓ {statusMessage}</div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="marks-panel">
          <div className="marks-panel-heading">
            <div>
              <h3>Examination Settings</h3>
              <p>Enter student ID and examination marks.</p>
            </div>
          </div>

          <div className="marks-form-row">
            <div className="marks-form-group">
              <label htmlFor="studentId">Student ID</label>
              <input
                id="studentId"
                type="number"
                name="student"
                min="1"
                value={formData.student}
                onChange={handleChange}
                required
                placeholder="Enter student ID"
              />
            </div>

            <div className="marks-form-group">
              <label htmlFor="subject">Subject</label>
              <input
                id="subject"
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                placeholder="Enter subject"
              />
            </div>

            <div className="marks-form-group">
              <label htmlFor="examName">Examination</label>
              <input
                id="examName"
                type="text"
                name="exam_name"
                value={formData.exam_name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="marks-form-group">
              <label htmlFor="obtainedMarks">Marks Obtained</label>
              <input
                id="obtainedMarks"
                type="number"
                name="marks_obtained"
                min="0"
                step="0.01"
                value={formData.marks_obtained}
                onChange={handleChange}
                required
              />
            </div>

            <div className="marks-form-group">
              <label htmlFor="totalMarks">Maximum Marks</label>
              <input
                id="totalMarks"
                type="number"
                name="total_marks"
                min="0.01"
                step="0.01"
                value={formData.total_marks}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              className="primary-action"
              disabled={submitting}
            >
              {submitting ? "Saving..." : "Save Marks"}
            </button>
          </div>
        </div>
      </form>

      <div className="marks-panel">
        <div className="marks-panel-heading">
          <div>
            <h3>Saved Student Marks</h3>
            <p>Review marks entered for your institution.</p>
          </div>

          <span className="student-count">{records.length} Records</span>
        </div>

        {loading ? (
          <p>Loading marks...</p>
        ) : (
          <div className="table-responsive">
            <table className="marks-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Subject</th>
                  <th>Examination</th>
                  <th>Obtained</th>
                  <th>Maximum</th>
                  <th>Percentage</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {records.length === 0 ? (
                  <tr>
                    <td colSpan="7">No marks records found.</td>
                  </tr>
                ) : (
                  records.map((item) => (
                    <tr key={item.id}>
                      <td>
                        {item.student_name || `Student #${item.student}`}
                      </td>
                      <td>{item.subject}</td>
                      <td>{item.exam_name}</td>
                      <td>{item.marks_obtained}</td>
                      <td>{item.total_marks}</td>
                      <td>
                        {getPercentage(
                          item.marks_obtained,
                          item.total_marks
                        )}%
                      </td>
                      <td>
                        {item.published ? "Published" : "Pending"}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="marks-note">
        <strong>Note:</strong> Verify all marks before saving. Saved marks
        remain unpublished until an administrator publishes them.
      </div>
    </div>
  );
}
