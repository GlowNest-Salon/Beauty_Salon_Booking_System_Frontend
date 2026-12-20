import {
    createContext,
    useContext,
    useEffect,
    useState
} from "react";

import api from "../services/api";

// Create Auth Context
const AuthContext = createContext(null);

// Auth Provider
export function AuthProvider({ children }) {

    const [user, setUser] = useState(null);
    const [permissions, setPermissions] = useState([]);
    const [loading, setLoading] = useState(true);

    // Check if user is Super Admin
    const isSuperAdmin =
        user?.role_slug === "super-admin" ||
        user?.role?.slug === "super-admin";

    // Check authentication
    const isAuthenticated = Boolean(
        localStorage.getItem("auth_token") && user
    );

    // =========================================
    // 1. FETCH AUTHENTICATED USER
    // =========================================
    const fetchUser = async () => {
        try {
            const response = await api.get("/me");

            const userData = response.data?.data?.user;
            const userPermissions =
                response.data?.data?.permissions || [];

            if (!userData) {
                throw new Error("User information not found.");
            }

            setUser(userData);
            setPermissions(userPermissions);

            return userData;

        } catch (error) {
            console.error(
                "FETCH USER ERROR:",
                error.response?.data || error.message
            );

            setUser(null);
            setPermissions([]);

            throw error;
        }
    };

    // =========================================
    // 2. LOGIN
    // =========================================
    const login = async (credentials) => {
        try {
            const response = await api.post(
                "/auth/login",
                credentials
            );

            const responseData = response.data;

            // Get token from backend response
            const token =
                responseData?.access_token ||
                responseData?.data?.access_token;

            if (!token) {
                throw new Error(
                    "Access token not found in login response."
                );
            }

            // Save token
            localStorage.setItem("auth_token", token);

            // Get authenticated user and permissions
            await fetchUser();

            // Return backend response for redirect handling
            return responseData;

        } catch (error) {
            localStorage.removeItem("auth_token");

            setUser(null);
            setPermissions([]);

            console.error(
                "LOGIN ERROR:",
                error.response?.data || error.message
            );

            throw error;
        }
    };

    // =========================================
    // 3. LOGOUT
    // =========================================
    const logout = async () => {
        try {
            await api.post("/logout");

        } catch (error) {
            console.error(
                "LOGOUT ERROR:",
                error.response?.data || error.message
            );

        } finally {
            localStorage.removeItem("auth_token");

            setUser(null);
            setPermissions([]);
        }
    };

    // =========================================
    // 4. CHECK PERMISSION
    // =========================================
    const hasPermission = (permissionSlug) => {

        // Super Admin can access everything
        if (isSuperAdmin) {
            return true;
        }

        return permissions.some((permission) => {

            // If permission is a string
            if (typeof permission === "string") {
                return permission === permissionSlug;
            }

            // If permission is an object
            return permission?.slug === permissionSlug;
        });
    };

    // =========================================
    // 5. INITIAL AUTHENTICATION
    // =========================================
    useEffect(() => {

        const initializeAuth = async () => {

            const token = localStorage.getItem("auth_token");

            if (!token) {
                setUser(null);
                setPermissions([]);
                setLoading(false);
                return;
            }

            try {
                await fetchUser();

            } catch (error) {
                localStorage.removeItem("auth_token");

                setUser(null);
                setPermissions([]);
            } finally {
                setLoading(false);
            }
        };

        initializeAuth();

    }, []);

    // =========================================
    // 6. CONTEXT VALUE
    // =========================================
    const value = {
        user,
        permissions,
        loading,

        isAuthenticated,
        isSuperAdmin,

        login,
        logout,
        fetchUser,

        hasPermission
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

// =========================================
// CUSTOM AUTH HOOK
// =========================================
export function useAuth() {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
}
