import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import PageLoader from "./PageLoader";

export default function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, loading } = useAuth();

  if (loading) return <PageLoader />;
  if (!user) return <Navigate to={requireAdmin ? "/admin/login" : "/login"} replace />;
  if (requireAdmin && user.role !== "ADMIN") return <Navigate to="/" replace />;
  if (!requireAdmin && user.role === "ADMIN") return <Navigate to="/admin" replace />;

  return children;
}
