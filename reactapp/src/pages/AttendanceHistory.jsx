import { useEffect, useState } from "react";
import api from "../api";

export default function AttendanceHistory() {
  const [date, setDate] = useState(
    new Date().toISOString().slice(0, 10)
  );

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editStatus, setEditStatus] = useState("Present");
  const [saving, setSaving] = useState(false);

  async function loadHistory() {
    setLoading(true);
    setError("");

    try {
      const res = await api.get(`/attendance/${date}`);

      setRecords(
        Array.isArray(res.data)
          ? res.data
          : res.data.attendance || []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Attendance history load nahi hui."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, [date]);

  function startEdit(record) {
    setEditingId(record._id);
    setEditStatus(record.status || "Present");
    setError("");
  }

  async function updateAttendance(id) {
    setSaving(true);
    setError("");

    try {
      await api.put(`/attendance/${id}`, {
        status: editStatus,
      });

      setRecords((prev) =>
        prev.map((record) =>
          record._id === id
            ? { ...record, status: editStatus }
            : record
        )
      );

      setEditingId(null);
      alert("Attendance updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Attendance update nahi hui."
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteAttendance(id) {
    if (
      !window.confirm(
        "Are you sure you want to delete this attendance?"
      )
    ) {
      return;
    }

    try {
      await api.delete(`/attendance/${id}`);

      setRecords((prev) =>
        prev.filter((record) => record._id !== id)
      );

      if (editingId === id) {
        setEditingId(null);
      }

      alert("Attendance deleted successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Attendance delete nahi hui."
      );
    }
  }

  function getEmployeeName(record) {
    return (
      record.employee?.name ||
      record.employeeName ||
      record.employeeId?.name ||
      "Name not available"
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Attendance History</h1>
          <p>View and manage employee attendance records.</p>
        </div>

        <input
          type="date"
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setEditingId(null);
          }}
        />
      </div>

      <section className="content-card">
        <div className="section-heading">
          <div>
            <h2>Attendance Records</h2>
            <p>{records.length} total records</p>
          </div>
        </div>

        {error && (
          <div className="error-message">{error}</div>
        )}

        {loading ? (
          <p>Loading records...</p>
        ) : records.length === 0 ? (
          <p className="empty-state">
            No attendance records found for this date.
          </p>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {records.map((record) => (
                  <tr key={record._id}>
                    <td>
                      <strong>
                        {getEmployeeName(record)}
                      </strong>
                    </td>

                    <td>
                      {record.date || date}
                    </td>

                    <td>
                      {editingId === record._id ? (
                        <select
                          value={editStatus}
                          onChange={(e) =>
                            setEditStatus(e.target.value)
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
                      ) : (
                        <span className="status-badge">
                          {record.status}
                        </span>
                      )}
                    </td>

                    <td className="action-cell">
                      {editingId === record._id ? (
                        <>
                          <button
                            className="small-action"
                            onClick={() =>
                              updateAttendance(record._id)
                            }
                            disabled={saving}
                          >
                            {saving ? "Saving..." : "Save"}
                          </button>

                          <button
                            className="small-action"
                            onClick={() =>
                              setEditingId(null)
                            }
                            disabled={saving}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <button
                          className="small-action"
                          onClick={() =>
                            startEdit(record)
                          }
                        >
                          Edit
                        </button>
                      )}

                      <button
                        className="delete-action"
                        onClick={() =>
                          deleteAttendance(record._id)
                        }
                        disabled={saving}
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