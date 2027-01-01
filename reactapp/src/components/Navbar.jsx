import { NavLink, useNavigate } from "react-router-dom";

export default function Navbar() {
  const navigate = useNavigate();

  function logout() {
    localStorage.removeItem("ems_token");
    navigate("/login");
  }

  const links = [
    { name: "Dashboard", path: "/" },
    { name: "Add Employee", path: "/add-employee" },
    { name: "Employee Records", path: "/employees" },
    { name: "Attendance", path: "/attendance" },
    { name: "Attendance History", path: "/attendance-history" },
    { name: "Reports", path: "/reports" },
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-icon">E</div>
        <div>
          <h2>EMS Portal</h2>
          <p>Management System</p>
        </div>
      </div>

      <p className="nav-heading">MAIN MENU</p>

      <nav className="nav-links">
        {links.map((link) => (
          <NavLink
            key={link.path}
            to={link.path}
            end={link.path === "/"}
            className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}
          >
            {link.name}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="admin-info">
          <div className="avatar">A</div>
          <div>
            <strong>Admin</strong>
            <small>Administrator</small>
          </div>
        </div>

        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      </div>
    </aside>
  );
}