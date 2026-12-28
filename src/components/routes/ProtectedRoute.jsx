import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const ProtectedRoute = ({ allowedRoles = [], requiredPermission = null }) => {
  const { user, loading, isAuthenticated } = useAuth();

  const location = useLocation();

  // =========================================
  // 1. CHECK AUTHENTICATION LOADING
  // =========================================

  if (loading) {
    return <div>Loading...</div>;
  }

  // =========================================
  // 2. CHECK AUTHENTICATION
  // =========================================

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // =========================================
  // 3. GET USER ROLE
  // =========================================

  const roleSlug = user.role_slug || user.role?.slug;

  // =========================================
  // 4. SUPER ADMIN BYPASS
  // =========================================

  if (roleSlug === "super-admin") {
    return <Outlet />;
  }

  // =========================================
  // 5. CHECK ROLE PERMISSION
  // =========================================

  if (allowedRoles.length > 0 && !allowedRoles.includes(roleSlug)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // =========================================
  // 6. CHECK USER PERMISSION
  // =========================================

  if (requiredPermission) {
    const permissions = user.permissions || [];

    const hasPermission = permissions.some((permission) => {
      return (
        permission === requiredPermission ||
        permission.slug === requiredPermission
      );
    });

    if (!hasPermission) {
      return <Navigate to="/unauthorized" replace />;
    }
  }

  return <Outlet />;
};

export default ProtectedRoute;
