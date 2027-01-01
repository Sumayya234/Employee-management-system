import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function EmployeeRecords() {
  const [employees, setEmployees] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    department: "",
    gender: "",
    salary: ""
  });

  async function loadEmployees() {
    try {
      setError("");
      const res = await api.get("/employees");
      setEmployees(
        Array.isArray(res.data) ? res.data : res.data.employees || []
      );
    } catch (err) {
      setError(err.response?.data?.message || "Employees load nahi hue.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEmployees();
  }, []);

  function startEdit(emp) {
    setEditing(emp._id);
    setForm({
      name: emp.name || "",
      email: emp.email || "",
      phone: emp.phone || "",
      department: emp.department || "",
      gender: emp.gender || "",
      salary: emp.salary ?? ""
    });
    setError("");
  }

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  }

  async function updateEmployee(e) {
    e.preventDefault();
    setSaving(true);
    setError("");

    try {
      const res = await api.put(`/employees/${editing}`, {
        ...form,
        salary: Number(form.salary)
      });

      setEmployees(prev =>
        prev.map(emp =>
          emp._id === editing ? res.data : emp
        )
      );

      setEditing(null);
      alert("Employee updated successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Update failed.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteEmployee(id) {
    if (!window.confirm("Are you sure you want to delete this employee?")) {
      return;
    }

    try {
      await api.delete(`/employees/${id}`);
      setEmployees(prev => prev.filter(emp => emp._id !== id));

      if (editing === id) setEditing(null);

      alert("Employee deleted successfully!");
    } catch (err) {
      alert(err.response?.data?.message || "Delete failed.");
    }
  }

  const filtered = employees.filter(emp =>
    [emp.name, emp.email, emp.department, emp.phone]
      .some(value =>
        String(value || "").toLowerCase().includes(search.toLowerCase())
      )
  );

  const fieldStyle = {
    width: "100%",
    padding: "11px",
    border: "1px solid #d1d5db",
    borderRadius: "7px",
    marginTop: "6px",
    boxSizing: "border-box"
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Employee Records</h1>
          <p>Manage and view all employee information.</p>
        </div>
        <Link to="/add-employee" className="primary-btn">
          + Add Employee
        </Link>
      </div>

      {editing && (
        <section className="content-card" style={{ marginBottom: "20px" }}>
          <h2>Edit Employee Details</h2>
          <p>Update employee information below.</p>

          <form onSubmit={updateEmployee}>
            <div style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "16px",
              marginTop: "20px"
            }}>
              <label>
                Employee Name
                <input
                  style={fieldStyle}
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Email
                <input
                  style={fieldStyle}
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </label>

              <label>
                Phone
                <input
                  style={fieldStyle}
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                />
              </label>

              <label>
                Department
                <input
                  style={fieldStyle}
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                />
              </label>

              <label>
                Gender
                <select
                  style={fieldStyle}
                  name="gender"
                  value={form.gender}
                  onChange={handleChange}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </label>

              <label>
                Salary
                <input
                  style={fieldStyle}
                  type="number"
                  min="0"
                  name="salary"
                  value={form.salary}
                  onChange={handleChange}
                />
              </label>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div style={{
              display: "flex",
              gap: "12px",
              marginTop: "20px"
            }}>
              <button
                type="submit"
                className="primary-btn"
                disabled={saving}
              >
                {saving ? "Updating..." : "Update Employee"}
              </button>

              <button
                type="button"
                onClick={() => setEditing(null)}
                className="small-action"
                disabled={saving}
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="content-card">
        <div className="section-heading">
          <div>
            <h2>All Employees</h2>
            <p>{employees.length} total records</p>
          </div>

          <input
            className="search-input"
            placeholder="Search employees..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {error && !editing && (
          <div className="error-message">{error}</div>
        )}

        {loading ? (
          <p>Loading...</p>
        ) : filtered.length === 0 ? (
          <p className="empty-state">No employee records found.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Department</th>
                  <th>Salary</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filtered.map(emp => (
                  <tr key={emp._id}>
                    <td><strong>{emp.name}</strong></td>
                    <td>{emp.email}</td>
                    <td>{emp.phone || "-"}</td>
                    <td>{emp.department || "-"}</td>
                    <td>{emp.salary ? `₹${emp.salary}` : "-"}</td>

                    <td className="action-cell">
                      <Link
                        to={`/employee/${emp._id}`}
                        className="small-action"
                      >
                        View
                      </Link>

                      <button
                        className="small-action"
                        onClick={() => startEdit(emp)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-action"
                        onClick={() => deleteEmployee(emp._id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}