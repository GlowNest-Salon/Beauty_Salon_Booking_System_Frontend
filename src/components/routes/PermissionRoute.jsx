import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const PermissionRoute = ({ permission }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Super Admin can access everything
  if (user.role_slug === "super-admin") {
    return <Outlet />;
  }

  // Check user permission
  const hasPermission = user.permissions?.includes(permission);

  if (!hasPermission) {
    return <Navigate to="/unauthorized" replace />;
  }

  return <Outlet />;
};

export default PermissionRoute;
