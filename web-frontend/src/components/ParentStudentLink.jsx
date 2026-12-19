import { useEffect, useState } from "react";
import {
  Users,
  UserRound,
  GraduationCap,
  Link2,
  Trash2,
  Search,
  Plus,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { adminApi } from "../services/api";
import "../styles/ParentStudentLink.css";

const defaultParents = [
  { id: 1, name: "Rajesh Sharma", email: "rajesh@gmail.com" },
  { id: 2, name: "Anita Patel", email: "anita@gmail.com" },
  { id: 3, name: "Suresh Mehta", email: "suresh@gmail.com" },
];

const defaultStudents = [
  { id: 101, name: "Rahul Sharma", className: "10-A" },
  { id: 102, name: "Priya Patel", className: "9-B" },
  { id: 103, name: "Aarav Mehta", className: "11-A" },
];

const normalizeLinksResponse = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.links)) return data.links;
  return [];
};

const normalizeLinkRow = (item, index) => ({
  id: item.id ?? index,
  parentId: Number(item.parent_id ?? item.parent?.id ?? item.parent),
  studentId: Number(item.student_id ?? item.student?.id ?? item.student),
  parentName:
    item.parent_name ||
    item.parent?.full_name ||
    item.parent?.name ||
    item.parent?.username ||
    "",
  parentEmail: item.parent_email || item.parent?.email || "",
  studentName:
    item.student_name ||
    item.student?.full_name ||
    item.student?.name ||
    item.student?.username ||
    "",
  studentClass:
    item.student_class ||
    item.student?.class_name ||
    item.student?.className ||
    "-",
});

export default function ParentStudentLink() {
  const [parents] = useState(defaultParents);
  const [students] = useState(defaultStudents);
  const [links, setLinks] = useState([]);

  const [parentId, setParentId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const fetchLinks = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getParentStudentLinks();
      const list = normalizeLinksResponse(res.data).map(normalizeLinkRow);
      setLinks(list);
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        "Failed to load parent-student links from backend.";
      setMessage(msg);
      setLinks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLinks();
  }, []);

  const addLink = async () => {
    if (!parentId || !studentId) {
      setMessage("Please select both parent and student.");
      return;
    }

    const pId = Number(parentId);
    const sId = Number(studentId);

    const alreadyLinked = links.some(
      (link) => link.parentId === pId && link.studentId === sId
    );

    if (alreadyLinked) {
      setMessage("This parent is already linked to this student.");
      return;
    }

    setBusy(true);
    setMessage("");
    try {
      await adminApi.createParentStudentLink({
        parent: pId,
        student: sId,
      });
      setParentId("");
      setStudentId("");
      setMessage("Parent successfully linked to student!");
      await fetchLinks();
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.error ||
        err?.response?.data?.message ||
        "Failed to create link. Please check selected parent/student IDs.";
      setMessage(msg);
    } finally {
      setBusy(false);
    }
  };

  const removeLink = async (id) => {
    setBusy(true);
    setMessage("");
    try {
      await adminApi.deleteParentStudentLink(id);
      setLinks((prev) => prev.filter((link) => link.id !== id));
      setMessage("Link removed successfully.");
    } catch (err) {
      const msg =
        err?.response?.data?.detail ||
        err?.response?.data?.error ||
        "Failed to remove link.";
      setMessage(msg);
    } finally {
      setBusy(false);
    }
  };

  const filteredLinks = links.filter((link) => {
    const parent = parents.find((p) => p.id === link.parentId);
    const student = students.find((s) => s.id === link.studentId);

    const pName = link.parentName || parent?.name || "";
    const sName = link.studentName || student?.name || "";

    return `${pName} ${sName}`.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="psl-container">
      <div className="psl-heading">
        <div>
          <span className="psl-eyebrow">ADMINISTRATION</span>
          <h2>Parent–Student Linking</h2>
          <p>Manage parent and student relationships.</p>
        </div>
        <div className="psl-heading-icon">
          <Users size={28} />
        </div>
      </div>

      <div className="psl-stats">
        <div className="psl-stat">
          <UserRound />
          <div>
            <span>Total Parents</span>
            <strong>{parents.length}</strong>
          </div>
        </div>
        <div className="psl-stat">
          <GraduationCap />
          <div>
            <span>Total Students</span>
            <strong>{students.length}</strong>
          </div>
        </div>
        <div className="psl-stat">
          <Link2 />
          <div>
            <span>Active Links</span>
            <strong>{links.length}</strong>
          </div>
        </div>
      </div>

      <div className="psl-card">
        <h3>
          <Plus size={19} /> Create New Link
        </h3>

        <div className="psl-form">
          <label>
            Select Parent
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              disabled={busy}
            >
              <option value="">Choose a parent</option>
              {parents.map((parent) => (
                <option key={parent.id} value={parent.id}>
                  {parent.name} — {parent.email}
                </option>
              ))}
            </select>
          </label>

          <label>
            Select Student
            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              disabled={busy}
            >
              <option value="">Choose a student</option>
              {students.map((student) => (
                <option key={student.id} value={student.id}>
                  {student.name} — Class {student.className}
                </option>
              ))}
            </select>
          </label>

          <button onClick={addLink} disabled={busy}>
            <Link2 size={16} /> {busy ? "Linking..." : "Link Parent"}
          </button>
        </div>

        {message && <p className="psl-message">{message}</p>}
      </div>

      <div className="psl-card">
        <div className="psl-table-heading">
          <div>
            <h3>Linked Relationships</h3>
            <p>View and manage connected accounts.</p>
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <div className="psl-search">
              <Search size={16} />
              <input
                placeholder="Search parent or student..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button
              type="button"
              onClick={fetchLinks}
              disabled={loading || busy}
              title="Refresh links"
              style={{ display: "flex", alignItems: "center", gap: "4px" }}
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </div>

        <div className="psl-table-wrap">
          <table className="psl-table">
            <thead>
              <tr>
                <th>Parent</th>
                <th>Student</th>
                <th>Class</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="5" className="psl-empty">
                    Loading links...
                  </td>
                </tr>
              ) : (
                filteredLinks.map((link) => {
                  const parent = parents.find((p) => p.id === link.parentId);
                  const student = students.find((s) => s.id === link.studentId);

                  const parentName =
                    link.parentName || parent?.name || `Parent #${link.parentId}`;
                  const parentEmail = link.parentEmail || parent?.email || "";
                  const studentName =
                    link.studentName ||
                    student?.name ||
                    `Student #${link.studentId}`;
                  const studentClass =
                    link.studentClass !== "-"
                      ? link.studentClass
                      : student?.className || "-";

                  return (
                    <tr key={link.id}>
                      <td>
                        <strong>{parentName}</strong>
                        {parentEmail && <small>{parentEmail}</small>}
                      </td>
                      <td>{studentName}</td>
                      <td>{studentClass}</td>
                      <td>
                        <span className="psl-active">
                          <CheckCircle2 size={13} /> Linked
                        </span>
                      </td>
                      <td>
                        <button
                          className="psl-delete"
                          onClick={() => removeLink(link.id)}
                          disabled={busy}
                          title="Remove link"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}

              {!loading && filteredLinks.length === 0 && (
                <tr>
                  <td colSpan="5" className="psl-empty">
                    No linked relationships found.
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