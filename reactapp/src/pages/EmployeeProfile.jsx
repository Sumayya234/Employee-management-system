import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api";

export default function EmployeeProfile() {
  const { id } = useParams();
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/employees")
      .then((res) => {
        const list = Array.isArray(res.data) ? res.data : res.data.employees || [];
        setEmployee(list.find((item) => item._id === id) || null);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p>Loading employee...</p>;
  if (!employee) return <div className="content-card">Employee not found. <Link to="/employees">Go back</Link></div>;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Employee Profile</h1>
          <p>Employee details and information.</p>
        </div>
        <Link to="/employees" className="secondary-btn">Back to Records</Link>
      </div>

      <section className="content-card profile-card">
        <div className="profile-avatar">{employee.name?.charAt(0).toUpperCase()}</div>
        <h2>{employee.name}</h2>
        <p>{employee.department || "Employee"}</p>
        <div className="profile-details">
          <p><strong>Email:</strong> {employee.email}</p>
          <p><strong>Phone:</strong> {employee.phone || "-"}</p>
          <p><strong>Gender:</strong> {employee.gender || "-"}</p>
          <p><strong>Department:</strong> {employee.department || "-"}</p>
          <p><strong>Salary:</strong> {employee.salary ? `₹${employee.salary}` : "-"}</p>
        </div>
      </section>
    </div>
  );
}