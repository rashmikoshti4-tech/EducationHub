import { useEffect, useState } from "react";
import { createMarksRecord, getMarksRecords } from "../services/api";

export default function MarksAndResultView() {
  const [records, setRecords] = useState([]);
  const [subjectFilter, setSubjectFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    student: "",
    subject: "",
    exam_name: "Internal Exam",
    marks_obtained: "",
    total_marks: "100",
    published: true,
  });

  const loadMarks = async (subjectValue = subjectFilter) => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (subjectValue.trim()) {
        params.subject = subjectValue.trim();
      }
      const res = await getMarksRecords(params);
      const list = Array.isArray(res.data) ? res.data : res.data.results || [];
      setRecords(list);
    } catch (err) {
      setError(err.response?.data?.detail || "Failed to load marks records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMarks("");
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await createMarksRecord({
        student: Number(formData.student),
        subject: formData.subject.trim(),
        exam_name: formData.exam_name.trim() || "Internal Exam",
        marks_obtained: Number(formData.marks_obtained),
        total_marks: Number(formData.total_marks) || 100,
        published: formData.published,
      });
      setFormData((prev) => ({
        ...prev,
        subject: "",
        marks_obtained: "",
      }));
      await loadMarks();
    } catch (err) {
      const msg =
        err.response?.data?.detail ||
        JSON.stringify(err.response?.data) ||
        "Failed to save marks.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const getPercentage = (obtained, total) => {
    const numObt = Number(obtained);
    const numTot = Number(total) || 100;
    if (!numTot) return "0.0";
    return ((numObt / numTot) * 100).toFixed(1);
  };

  return (
    <div className="p-4 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Marks &amp; Result</h2>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Filter by subject..."
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="border rounded px-3 py-1.5 text-sm"
          />
          <button
            type="button"
            onClick={() => loadMarks(subjectFilter)}
            className="border rounded px-3 py-1.5 text-sm"
          >
            Search
          </button>
        </div>
      </div>

      {error && (
        <div className="border border-red-400 text-red-700 px-3 py-2 rounded text-sm">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-6 gap-3 border rounded p-4"
      >
        <input
          type="number"
          name="student"
          placeholder="Student ID"
          value={formData.student}
          onChange={handleChange}
          required
          className="border rounded px-3 py-1.5 text-sm"
        />
        <input
          type="text"
          name="subject"
          placeholder="Subject"
          value={formData.subject}
          onChange={handleChange}
          required
          className="border rounded px-3 py-1.5 text-sm"
        />
        <input
          type="text"
          name="exam_name"
          placeholder="Exam Name"
          value={formData.exam_name}
          onChange={handleChange}
          className="border rounded px-3 py-1.5 text-sm"
        />
        <input
          type="number"
          step="0.01"
          name="marks_obtained"
          placeholder="Marks Obtained"
          value={formData.marks_obtained}
          onChange={handleChange}
          required
          className="border rounded px-3 py-1.5 text-sm"
        />
        <input
          type="number"
          step="0.01"
          name="total_marks"
          placeholder="Total Marks"
          value={formData.total_marks}
          onChange={handleChange}
          required
          className="border rounded px-3 py-1.5 text-sm"
        />
        <button
          type="submit"
          disabled={submitting}
          className="border rounded px-3 py-1.5 text-sm font-medium"
        >
          {submitting ? "Saving..." : "Add Marks"}
        </button>
      </form>

      {loading ? (
        <p className="text-sm">Loading marks...</p>
      ) : (
        <div className="overflow-x-auto border rounded">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b">
                <th className="p-2">Student</th>
                <th className="p-2">Subject</th>
                <th className="p-2">Exam</th>
                <th className="p-2">Marks</th>
                <th className="p-2">%</th>
                <th className="p-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-3 text-center">
                    No marks records found.
                  </td>
                </tr>
              ) : (
                records.map((item) => {
                  const pct = Number(
                    getPercentage(item.marks_obtained, item.total_marks)
                  );
                  return (
                    <tr key={item.id} className="border-b">
                      <td className="p-2">
                        {item.student_name || `Student #${item.student}`}
                      </td>
                      <td className="p-2">{item.subject}</td>
                      <td className="p-2">{item.exam_name}</td>
                      <td className="p-2">
                        {item.marks_obtained} / {item.total_marks}
                      </td>
                      <td className="p-2">{pct}%</td>
                      <td className="p-2">{pct >= 35 ? "Pass" : "Fail"}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}