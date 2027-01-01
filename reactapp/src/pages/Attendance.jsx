import { useEffect, useState } from "react";
import api from "../api";

export default function Attendance() {
  const [employees, setEmployees] = useState([]);
  const [date, setDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [statuses, setStatuses] = useState({});
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    async function loadEmployees() {
      try {
        const res = await api.get("/employees");

        const list = Array.isArray(res.data)
          ? res.data
          : res.data.employees || [];

        setEmployees(list);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Employees load nahi hue."
        );
      }
    }

    loadEmployees();
  }, []);

  function handleStatusChange(id, status) {
    setStatuses((prev) => ({
      ...prev,
      [id]: status,
    }));
  }

  async function saveAttendance() {
    setMessage("");
    setError("");

    if (!employees.length || !date) {
      setError("Employees aur date required hai.");
      return;
    }

    setSaving(true);

    try {
      for (const employee of employees) {
        await api.post("/attendance", {
          employee: employee._id,
          date: date,
          status: statuses[employee._id] || "Present",
        });
      }

      setMessage("Attendance saved successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Attendance save nahi hui."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Attendance Management</h1>
          <p>Mark and save daily employee attendance.</p>
        </div>

        <input
          type="date"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setMessage("");
            setError("");
          }}
        />
      </div>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <h2>Daily Attendance</h2>
            <p>Total Employees: {employees.length}</p>
          </div>
        </div>

        {message && (
          <div className="success-message">
            {message}
          </div>
        )}

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {employees.length === 0 ? (
          <p className="empty-state">
            No employees available.
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Employee Name</th>
                  <th>Department</th>
                  <th>Attendance Status</th>
                </tr>
              </thead>

              <tbody>
                {employees.map((emp) => (
                  <tr key={emp._id}>
                    <td>
                      <strong>{emp.name}</strong>
                    </td>

                    <td>
                      {emp.department || "-"}
                    </td>

                    <td>
                      <select
                        value={
                          statuses[emp._id] || "Present"
                        }
                        onChange={(e) =>
                          handleStatusChange(
                            emp._id,
                            e.target.value
                          )
                        }
                      >
                        <option value="Present">
                          Present
                        </option>

                        <option value="Absent">
                          Absent
                        </option>

                        <option value="Leave">
                          Leave
                        </option>

                        <option value="Half Day">
                          Half Day
                        </option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="form-actions">
          <button
            className="primary-btn"
            onClick={saveAttendance}
            disabled={
              !employees.length || saving
            }
          >
            {saving ? "Saving..." : "Save Attendance"}
          </button>
        </div>
      </section>
    </div>
  );
}