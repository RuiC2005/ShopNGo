import { Navigate } from "react-router-dom";
import { useAuthUser } from "../hooks/useAuthUser";

// allowedRoles should be an array of strings like ["admin", "seller"]
export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, role, loading } = useAuthUser();

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", marginTop: "50px" }}>
        Loading...
      </div>
    );
  }

  // Not logged in -> Registration/Login
  if (!user) {
    return <Navigate to="/register" replace />;
  }

  // Logged in but doesn't have required role -> Landing Page / Unauthorized
  if (allowedRoles && !allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
