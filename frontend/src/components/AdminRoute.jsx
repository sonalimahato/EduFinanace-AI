import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PageLoader from "./PageLoader";

export default function AdminRoute() {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  return user?.role === "admin" ? <Outlet /> : <Navigate to="/dashboard" replace />;
}
