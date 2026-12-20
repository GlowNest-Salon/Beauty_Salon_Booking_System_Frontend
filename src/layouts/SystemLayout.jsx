import { Outlet, Navigate } from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";
import { useAuth } from "../context/AuthContext";

const SystemLayout = () => {
  const { user } = useAuth();

  if (
    user &&
    !["super-admin", "admin"].includes(user.role_slug || user.role?.slug)
  ) {
    return <Navigate to="/unauthorized" replace />;
  }

  return (
    <div className="min-h-screen bg-[#F8F7F4]">
      <Sidebar dashboardType="system" />

      <div className="ml-64 flex flex-col min-h-screen min-w-0">
        <Header dashboardType="system" />

        <main className="flex-1 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default SystemLayout;
