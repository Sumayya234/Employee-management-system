import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

export default function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/employees")
      .then((res) => {
        const data = Array.isArray(res.data) ? res.data : res.data.employees || [];
        setEmployees(data);
      })
      .catch((err) => console.error("Dashboard error:", err))
      .finally(() => setLoading(false));
  }, []);

  const total = employees.length;
  const departments = new Set(employees.map((e) => e.department).filter(Boolean)).size;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back, Admin. Here's your organization overview.</p>
        </div>
        <Link to="/add-employee" className="primary-btn">+ Add Employee</Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Employees</span>
          <h2>{loading ? "..." : total}</h2>
          <p>Registered employees</p>
        </div>
        <div className="stat-card">
          <span>Departments</span>
          <h2>{loading ? "..." : departments}</h2>
          <p>Active departments</p>
        </div>
        <div className="stat-card">
          <span>Admin Panel</span>
          <h2>Active</h2>
          <p>Management access</p>
        </div>
      </div>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <h2>Recent Employees</h2>
            <p>Latest employee records</p>
          </div>
          <Link to="/employees" className="text-link">View all</Link>
        </div>

        {loading ? <p>Loading employees...</p> : employees.length === 0 ? (
          <p className="empty-state">No employee records found.</p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Phone</th>
                </tr>
              </thead>
              <tbody>
                {employees.slice(0, 5).map((emp) => (
                  <tr key={emp._id}>
                    <td>{emp.name}</td>
                    <td>{emp.email}</td>
                    <td>{emp.department || "-"}</td>
                    <td>{emp.phone || "-"}</td>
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