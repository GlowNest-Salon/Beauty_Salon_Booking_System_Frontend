import { createContext, useContext, useEffect, useState } from "react";

import { useAuth } from "./AuthContext";
import api from "../services/api";

// =========================================
// CREATE BRANCH CONTEXT
// =========================================

const BranchContext = createContext(null);

// =========================================
// BRANCH PROVIDER
// =========================================

export const BranchProvider = ({ children }) => {
  // =========================================
  // AUTH CONTEXT
  // =========================================

  const { user, isAuthenticated } = useAuth();

  // =========================================
  // STATES
  // =========================================

  const [branches, setBranches] = useState([]);

  const [selectedBranch, setSelectedBranch] = useState(null);

  const [branchLoading, setBranchLoading] = useState(false);

  const [branchError, setBranchError] = useState(null);

  // =========================================
  // LOAD BRANCH DATA FROM LOCAL STORAGE
  // =========================================

  const loadBranchData = () => {
    const availableBranches = localStorage.getItem("available_branches");

    const activeBranch = localStorage.getItem("active_branch");

    setBranches(availableBranches ? JSON.parse(availableBranches) : []);

    setSelectedBranch(activeBranch ? JSON.parse(activeBranch) : null);
  };

  // =========================================
  // FETCH BRANCHES
  // =========================================

  const fetchBranches = async () => {
    try {
      setBranchLoading(true);

      setBranchError(null);

      // Branch information comes from login response.
      // Reload it from localStorage.

      loadBranchData();
    } catch (error) {
      setBranchError(error.message || "Failed to load branches.");
    } finally {
      setBranchLoading(false);
    }
  };

  // =========================================
  // SELECT / SWITCH BRANCH
  // =========================================

  const switchBranch = async (branchId, password) => {
    try {
      setBranchLoading(true);

      setBranchError(null);

      const response = await api.post("/auth/select-branch", {
        branch_id: branchId,
        password: password,
      });

      const activeBranch = response.data.active_branch;

      // Save selected branch

      localStorage.setItem("active_branch", JSON.stringify(activeBranch));

      setSelectedBranch(activeBranch);

      return response.data;
    } catch (error) {
      setBranchError(
        error.response?.data?.message || "Failed to select branch.",
      );

      throw error;
    } finally {
      setBranchLoading(false);
    }
  };

  // =========================================
  // CUSTOMER BOOKING BRANCH
  // =========================================

  const selectBookingBranch = (branch) => {
    if (!branch) return;

    localStorage.setItem("booking_branch", JSON.stringify(branch));

    setSelectedBranch(branch);
  };

  // =========================================
  // CLEAR BRANCH DATA
  // =========================================

  const clearBranch = () => {
    localStorage.removeItem("available_branches");

    localStorage.removeItem("active_branch");

    localStorage.removeItem("booking_branch");

    setBranches([]);

    setSelectedBranch(null);

    setBranchError(null);
  };

  // =========================================
  // CHECK USER AUTHENTICATION
  // =========================================

  useEffect(() => {
    if (isAuthenticated && user) {
      loadBranchData();
    } else {
      clearBranch();
    }
  }, [isAuthenticated, user]);

  // =========================================
  // CONTEXT VALUES
  // =========================================

  const value = {
    // States
    branches,
    selectedBranch,
    branchLoading,
    branchError,

    // Functions
    fetchBranches,
    switchBranch,
    selectBookingBranch,
    clearBranch,
    setBranches,
    setSelectedBranch,
  };

  return (
    <BranchContext.Provider value={value}>{children}</BranchContext.Provider>
  );
};

// =========================================
// CUSTOM HOOK
// =========================================

export const useBranch = () => {
  const context = useContext(BranchContext);

  if (!context) {
    throw new Error("useBranch must be used inside BranchProvider");
  }

  return context;
};

export default BranchContext;
