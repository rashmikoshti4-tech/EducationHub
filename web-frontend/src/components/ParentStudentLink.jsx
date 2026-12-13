
import { useState } from "react";
import {
  Users, UserRound, GraduationCap, Link2,
  Trash2, Search, Plus, CheckCircle2
} from "lucide-react";
import "./ParentStudentLink.css";

export default function ParentStudentLink() {
  const [parents, setParents] = useState([
    { id: 1, name: "Rajesh Sharma", email: "rajesh@gmail.com" },
    { id: 2, name: "Anita Patel", email: "anita@gmail.com" },
    { id: 3, name: "Suresh Mehta", email: "suresh@gmail.com" }
  ]);

  const [students] = useState([
    { id: 101, name: "Rahul Sharma", className: "10-A" },
    { id: 102, name: "Priya Patel", className: "9-B" },
    { id: 103, name: "Aarav Mehta", className: "11-A" }
  ]);

  const [links, setLinks] = useState([
    { id: 1, parentId: 1, studentId: 101 }
  ]);

  const [parentId, setParentId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");

  const addLink = () => {
    if (!parentId || !studentId) {
      setMessage("Please select both parent and student.");
      return;
    }

    const alreadyLinked = links.some(
      link =>
        link.parentId === Number(parentId) &&
        link.studentId === Number(studentId)
    );

    if (alreadyLinked) {
      setMessage("This parent is already linked to this student.");
      return;
    }

    setLinks([
      ...links,
      {
        id: Date.now(),
        parentId: Number(parentId),
        studentId: Number(studentId)
      }
    ]);

    setParentId("");
    setStudentId("");
    setMessage("Parent successfully linked to student!");
  };

  const removeLink = (id) => {
    setLinks(links.filter(link => link.id !== id));
    setMessage("Link removed successfully.");
  };

  const filteredLinks = links.filter(link => {
    const parent = parents.find(p => p.id === link.parentId);
    const student = students.find(s => s.id === link.studentId);

    return `${parent?.name} ${student?.name}`
      .toLowerCase()
      .includes(search.toLowerCase());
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
          <div><span>Total Parents</span><strong>{parents.length}</strong></div>
        </div>
        <div className="psl-stat">
          <GraduationCap />
          <div><span>Total Students</span><strong>{students.length}</strong></div>
        </div>
        <div className="psl-stat">
          <Link2 />
          <div><span>Active Links</span><strong>{links.length}</strong></div>
        </div>
      </div>

      <div className="psl-card">
        <h3><Plus size={19} /> Create New Link</h3>

        <div className="psl-form">
          <label>
            Select Parent
            <select value={parentId} onChange={e => setParentId(e.target.value)}>
              <option value="">Choose a parent</option>
              {parents.map(parent => (
                <option key={parent.id} value={parent.id}>
                  {parent.name} — {parent.email}
                </option>
              ))}
            </select>
          </label>

          <label>
            Select Student
            <select value={studentId} onChange={e => setStudentId(e.target.value)}>
              <option value="">Choose a student</option>
              {students.map(student => (
                <option key={student.id} value={student.id}>
                  {student.name} — Class {student.className}
                </option>
              ))}
            </select>
          </label>

          <button onClick={addLink}>
            <Link2 size={16} /> Link Parent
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
          <div className="psl-search">
            <Search size={16} />
            <input
              placeholder="Search parent or student..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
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
              {filteredLinks.map(link => {
                const parent = parents.find(p => p.id === link.parentId);
                const student = students.find(s => s.id === link.studentId);

                return (
                  <tr key={link.id}>
                    <td>
                      <strong>{parent?.name}</strong>
                      <small>{parent?.email}</small>
                    </td>
                    <td>{student?.name}</td>
                    <td>{student?.className}</td>
                    <td>
                      <span className="psl-active">
                        <CheckCircle2 size={13} /> Linked
                      </span>
                    </td>
                    <td>
                      <button
                        className="psl-delete"
                        onClick={() => removeLink(link.id)}
                        title="Remove link"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}

              {filteredLinks.length === 0 && (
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
