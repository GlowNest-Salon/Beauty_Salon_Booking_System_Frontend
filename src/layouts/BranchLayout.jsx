import { Outlet, Navigate } from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";
import { useAuth } from "../context/AuthContext";
import { useBranch } from "../context/BranchContext";

const BranchLayout = () => {
  const { user, loading } = useAuth();
  const { activeBranch } = useBranch();

  if (loading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Branch must be selected
  if (!activeBranch) {
    return <Navigate to="/select-branch" replace />;
  }

  return (
    <div className="flex min-h-screen bg-[#F8F7F4]">
      {/* Sidebar */}
      <Sidebar dashboardType="branch" />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <Header dashboardType="branch" branch={activeBranch} />

        {/* Page Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default BranchLayout;
