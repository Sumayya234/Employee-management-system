import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  department: "",
  gender: "",
  salary: "",
};

export default function AddEmployee() {
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function handleChange(e) {
    const { name, value } = e.target;

    if (name === "phone" && !/^\d{0,10}$/.test(value)) return;
    if (name === "department" && !/^[a-zA-Z ]*$/.test(value)) return;

    setForm({ ...form, [name]: value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!/^[A-Z]/.test(form.name.trim())) {
      setError("Name ka first letter capital hona chahiye.");
      return;
    }

    if (form.phone.length !== 10) {
      setError("Phone number 10 digits ka hona chahiye.");
      return;
    }

    setLoading(true);

    try {
      await api.post("/employees/add", {
        ...form,
        salary: Number(form.salary),
      });

      setMessage("Employee added successfully!");
      setForm(initialForm);

      setTimeout(() => navigate("/employees"), 900);
    } catch (err) {
      setError(err.response?.data?.message || "Employee add nahi hua. Backend endpoint check karein.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Add New Employee</h1>
          <p>Enter employee information below.</p>
        </div>
      </div>

      <form className="content-card form-card" onSubmit={handleSubmit}>
        {message && <div className="success-message">{message}</div>}
        {error && <div className="error-message">{error}</div>}

        <div className="form-grid">
          <div className="form-group">
            <label>Full Name</label>
            <input name="name" value={form.name} onChange={handleChange} placeholder="Enter full name" required />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input type="email" name="email" value={form.email} onChange={handleChange} placeholder="example@email.com" required />
          </div>

          <div className="form-group">
            <label>Phone Number</label>
            <input name="phone" value={form.phone} onChange={handleChange} placeholder="10 digit mobile number" required />
          </div>

          <div className="form-group">
            <label>Department</label>
            <input name="department" value={form.department} onChange={handleChange} placeholder="e.g. IT, HR, Sales" required />
          </div>

          <div className="form-group">
            <label>Gender</label>
            <select name="gender" value={form.gender} onChange={handleChange} required>
              <option value="">Select gender</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Monthly Salary</label>
            <input type="number" min="0" name="salary" value={form.salary} onChange={handleChange} placeholder="Enter salary" required />
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="secondary-btn" onClick={() => setForm(initialForm)}>Clear</button>
          <button className="primary-btn" disabled={loading}>
            {loading ? "Saving..." : "Save Employee"}
          </button>
        </div>
      </form>
    </div>
  );
}