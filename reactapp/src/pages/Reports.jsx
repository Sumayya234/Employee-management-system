import { useEffect, useState } from "react";
import api from "../api";

export default function Reports() {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [date, setDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadReports();
  }, [date]);

  async function loadReports() {
    setLoading(true);
    setError("");

    try {
      const [employeeRes, attendanceRes] = await Promise.all([
        api.get("/employees"),
        api.get(`/attendance/${date}`)
      ]);

      const employeeData = Array.isArray(employeeRes.data)
        ? employeeRes.data
        : employeeRes.data.employees || [];

      const attendanceData = Array.isArray(attendanceRes.data)
        ? attendanceRes.data
        : attendanceRes.data.attendance || [];

      setEmployees(employeeData);
      setAttendance(attendanceData);
    } catch (err) {
      setError(
        err.response?.data?.message || "Reports load nahi hue."
      );
    } finally {
      setLoading(false);
    }
  }

  const departmentCounts = employees.reduce((acc, employee) => {
    const department = employee.department || "Unassigned";
    acc[department] = (acc[department] || 0) + 1;
    return acc;
  }, {});

  const totalSalary = employees.reduce(
    (sum, employee) => sum + Number(employee.salary || 0),
    0
  );

  const present = attendance.filter(
    (item) => item.status === "Present"
  ).length;

  const absent = attendance.filter(
    (item) => item.status === "Absent"
  ).length;

  const leave = attendance.filter(
    (item) => item.status === "Leave"
  ).length;

  const halfDay = attendance.filter(
    (item) => item.status === "Half Day"
  ).length;

  const attendancePercentage = attendance.length
    ? Math.round(
        ((present + halfDay * 0.5) / attendance.length) * 100
      )
    : 0;

  function exportCSV() {
    const rows = [
      ["Employee Name", "Email", "Phone", "Department", "Gender", "Salary"],
      ...employees.map((emp) => [
        emp.name,
        emp.email,
        emp.phone,
        emp.department,
        emp.gender,
        emp.salary
      ])
    ];

    const csv = rows.map((row) =>
      row.map((cell) =>
        `"${String(cell ?? "").replace(/"/g, '""')}"`
      ).join(",")
    ).join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "employee-report.csv";
    link.click();

    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Reports & Analytics</h1>
          <p>View employee statistics and attendance reports.</p>
        </div>

        <button
          className="primary-btn"
          onClick={exportCSV}
          disabled={!employees.length}
        >
          Export Employee CSV
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <p>Loading reports...</p>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <span>Total Employees</span>
              <h2>{employees.length}</h2>
            </div>

            <div className="stat-card">
              <span>Total Departments</span>
              <h2>{Object.keys(departmentCounts).length}</h2>
            </div>

            <div className="stat-card">
              <span>Total Monthly Salary</span>
              <h2>₹{totalSalary.toLocaleString("en-IN")}</h2>
            </div>
          </div>

          <section className="content-card">
            <div className="page-header">
              <div>
                <h2>Attendance Analytics</h2>
                <p>Daily attendance summary</p>
              </div>

              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <span>Present</span>
                <h2>{present}</h2>
              </div>

              <div className="stat-card">
                <span>Absent</span>
                <h2>{absent}</h2>
              </div>

              <div className="stat-card">
                <span>Leave</span>
                <h2>{leave}</h2>
              </div>

              <div className="stat-card">
                <span>Half Day</span>
                <h2>{halfDay}</h2>
              </div>

              <div className="stat-card">
                <span>Attendance Percentage</span>
                <h2>{attendancePercentage}%</h2>
              </div>
            </div>

            <p>
              Total attendance records: {attendance.length}
            </p>
          </section>

          <section className="content-card">
            <h2>Department Summary</h2>

            {Object.entries(departmentCounts).length === 0 ? (
              <p className="empty-state">
                No department data available.
              </p>
            ) : (
              Object.entries(departmentCounts).map(
                ([department, count]) => (
                  <div className="report-row" key={department}>
                    <strong>{department}</strong>
                    <span>{count} employees</span>
                  </div>
                )
              )
            )}
          </section>
        </>
      )}
    </div>
  );
}