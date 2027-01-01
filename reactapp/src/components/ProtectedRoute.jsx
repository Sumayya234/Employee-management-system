import { Navigate, Outlet } from "react-router-dom";

export default function ProtectedRoute() {
  const token = localStorage.getItem("ems_token");

  return token ? <Outlet /> : <Navigate to="/login" replace />;
}