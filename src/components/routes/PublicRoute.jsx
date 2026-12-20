import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const PublicRoute = () => {

    const {
        isAuthenticated,
        loading,
        isSuperAdmin,
        user
    } = useAuth();

    // Wait for authentication checking
    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <div className="text-gray-600">
                    Loading...
                </div>
            </div>
        );
    }

    // Redirect authenticated users
    if (isAuthenticated) {

        if (isSuperAdmin) {
            return <Navigate to="/system/dashboard" replace />;
        }

        // Admin and other branch users
        if (user?.dashboard_type === "branch") {
            return <Navigate to="/branch/dashboard" replace />;
        }

        return <Navigate to="/system/dashboard" replace />;
    }

    // Allow guests
    return <Outlet />;
};

export default PublicRoute;
