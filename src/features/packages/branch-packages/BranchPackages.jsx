import { useCallback, useEffect, useState } from 'react';
import {
  BRANCH_PACKAGE_PERMISSIONS,
  deleteBranchPackage,
  getBranches,
  getBranchPackages,
  hasPermission,
  ROLE_PRESET_PERMISSIONS,
} from '../../../services/packageService.js';
import BranchPackageDetails from './BranchPackageDetails.jsx';
import BranchPackageForm from './BranchPackageForm.jsx';

const ITEMS_PER_PAGE = 5;

export default function BranchPackages({
  userRole = 'admin',
  userPermissions,
  onAssignPackage,
  onViewPackage,
  onEditPackage,
}) {
  const [previewRole, setPreviewRole] = useState(userRole);
  const activePermissions =
    userPermissions || ROLE_PRESET_PERMISSIONS[previewRole] || [];

  const canView = hasPermission(activePermissions, BRANCH_PACKAGE_PERMISSIONS.VIEW);
  const canCreate = hasPermission(activePermissions, BRANCH_PACKAGE_PERMISSIONS.CREATE);
  const canShow = hasPermission(activePermissions, BRANCH_PACKAGE_PERMISSIONS.SHOW);
  const canUpdate = hasPermission(activePermissions, BRANCH_PACKAGE_PERMISSIONS.UPDATE);
  const canDelete = hasPermission(activePermissions, BRANCH_PACKAGE_PERMISSIONS.DELETE);
  const isReadOnly = canView && !canCreate && !canUpdate && !canDelete;

  const [assignments, setAssignments] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Filters (FRD 5.2.1)
  const [search, setSearch] = useState('');
  const [branchId, setBranchId] = useState('all');
  const [source, setSource] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [status, setStatus] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Sub-view: 'list' | 'assign' | 'edit'
  const [activeView, setActiveView] = useState('list');
  const [selectedAssignment, setSelectedAssignment] = useState(null);

  // Remove Assignment confirmation modal (FRD 5.2.5)
  const [removeTarget, setRemoveTarget] = useState(null);
  const [removing, setRemoving] = useState(false);

  const reloadAssignments = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getBranchPackages({
        search,
        branchId,
        source,
        availability,
        status,
      });
      setAssignments(data);
      setCurrentPage(1);
    } catch (err) {
      setError(err.message || 'Unable to load branch packages.');
    } finally {
      setLoading(false);
    }
  }, [search, branchId, source, availability, status]);

  useEffect(() => {
    let active = true;
    getBranches()
      .then((list) => {
        if (active) setBranches(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!canView) return undefined;
    let active = true;
    getBranchPackages({ search, branchId, source, availability, status })
      .then((data) => {
        if (active) {
          setAssignments(data);
          setCurrentPage(1);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load branch packages.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [canView, search, branchId, source, availability, status]);

  const handleResetFilters = () => {
    setSearch('');
    setBranchId('all');
    setSource('all');
    setAvailability('all');
    setStatus('all');
  };

  const handleConfirmRemove = async () => {
    if (!removeTarget || !canDelete) return;
    setRemoving(true);
    setFeedback({ type: '', message: '' });

    try {
      await deleteBranchPackage(removeTarget.id);
      setFeedback({
        type: 'success',
        message: 'Branch package assignment removed successfully.',
      });
      setRemoveTarget(null);
      await reloadAssignments();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Cannot remove this branch package assignment.',
      });
      setRemoveTarget(null);
    } finally {
      setRemoving(false);
    }
  };

  if (activeView === 'assign' && canCreate) {
    return (
      <BranchPackageForm
        mode="create"
        onCancel={() => setActiveView('list')}
        onSuccess={async (_, msg) => {
          setActiveView('list');
          setFeedback({ type: 'success', message: msg });
          await reloadAssignments();
        }}
      />
    );
  }

  if (activeView === 'edit' && selectedAssignment && canUpdate) {
    return (
      <BranchPackageForm
        mode="edit"
        initialData={selectedAssignment}
        onCancel={() => {
          setSelectedAssignment(null);
          setActiveView('list');
        }}
        onSuccess={async (_, msg) => {
          setSelectedAssignment(null);
          setActiveView('list');
          setFeedback({ type: 'success', message: msg });
          await reloadAssignments();
        }}
      />
    );
  }

  if (activeView === 'details' && selectedAssignment && canShow) {
    return (
      <BranchPackageDetails
        assignment={selectedAssignment}
        canUpdate={canUpdate}
        canDelete={canDelete}
        onBack={() => {
          setSelectedAssignment(null);
          setActiveView('list');
        }}
        onEdit={(target) => {
          setSelectedAssignment(target);
          setActiveView('edit');
        }}
        onRemoved={async (msg) => {
          setSelectedAssignment(null);
          setActiveView('list');
          setFeedback({ type: 'success', message: msg });
          await reloadAssignments();
        }}
      />
    );
  }

  if (!canView) {
    return (
      <div className="min-h-screen bg-[#F8F4EF] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-8 max-w-md w-full text-center space-y-2">
          <h1 className="text-xl font-bold text-[#DC4545]">Access Denied</h1>
          <p className="text-sm text-[#666666]">
            You do not have permission ({BRANCH_PACKAGE_PERMISSIONS.VIEW}) to view
            Branch Packages.
          </p>
        </div>
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(assignments.length / ITEMS_PER_PAGE));
  const paginated = assignments.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <div className="min-h-screen bg-[#F8F4EF] text-[#1C1C1C] p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header */}
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#666666] font-semibold">
              Branch Packages &rsaquo; Branch Package List
            </p>
            <h1 className="text-2xl font-bold text-[#1C1C1C] mt-1">
              Branch Package List
            </h1>
            <p className="text-sm text-[#666666] mt-0.5">
              {isReadOnly
                ? 'View available salon packages and selling prices for your branch.'
                : 'Manage salon package assignments, selling prices, and availability for each branch.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Temporary Role Switcher for Testing RBAC */}
            <div className="flex items-center gap-2 bg-[#F8F4EF] border border-[#E8E5E1] rounded-xl px-3 py-1.5 text-xs">
              <span className="text-[#666666] font-medium">View as:</span>
              <button
                type="button"
                onClick={() => setPreviewRole('admin')}
                className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer transition-colors ${
                  previewRole === 'admin'
                    ? 'bg-[#1C1C1C] text-white'
                    : 'text-[#666666] hover:bg-white'
                }`}
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => setPreviewRole('receptionist')}
                className={`px-2.5 py-1 rounded-lg font-medium cursor-pointer transition-colors ${
                  previewRole === 'receptionist'
                    ? 'bg-[#1C1C1C] text-white'
                    : 'text-[#666666] hover:bg-white'
                }`}
              >
                Receptionist
              </button>
            </div>

            {canCreate && (
              <button
                type="button"
                onClick={() => {
                  if (onAssignPackage) {
                    onAssignPackage();
                  } else {
                    setFeedback({ type: '', message: '' });
                    setActiveView('assign');
                  }
                }}
                className="px-4 py-2.5 rounded-xl bg-[#1C1C1C] text-white text-sm font-semibold hover:bg-[#D8BFA5] hover:text-[#1C1C1C] transition-colors cursor-pointer"
              >
                + Assign Package
              </button>
            )}
          </div>
        </div>

        {/* Receptionist Read-Only Banner */}
        {isReadOnly && (
          <div className="bg-[#F1E7DC] border border-[#D8BFA5] text-[#1C1C1C] rounded-xl px-4 py-3 text-sm flex items-center justify-between">
            <span>
              Receptionists can only view branch packages and package details (Read-only).
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-white border border-[#E8E5E1] font-medium">
              Read-only access
            </span>
          </div>
        )}

        {/* Feedback Banner */}
        {feedback.message && (
          <div
            className={`rounded-xl px-4 py-3 text-sm border flex items-center justify-between ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-[#2E9D58] text-[#2E9D58]'
                : 'bg-red-50 border-[#DC4545] text-[#DC4545]'
            }`}
          >
            <span>{feedback.message}</span>
            <button
              type="button"
              onClick={() => setFeedback({ type: '', message: '' })}
              className="font-bold ml-4 cursor-pointer"
            >
              &times;
            </button>
          </div>
        )}

        {/* Filter Bar */}
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by package name..."
            className="lg:col-span-2 px-3.5 py-2 rounded-xl border border-[#E8E5E1] text-sm focus:outline-none focus:border-[#1C1C1C]"
          />

          <select
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#E8E5E1] text-sm bg-white focus:outline-none focus:border-[#1C1C1C]"
          >
            <option value="all">All Assigned Branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            value={source}
            onChange={(e) => setSource(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#E8E5E1] text-sm bg-white focus:outline-none focus:border-[#1C1C1C]"
          >
            <option value="all">All (Owned &amp; Shared)</option>
            <option value="owned">Owned</option>
            <option value="shared">Shared</option>
          </select>

          <select
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#E8E5E1] text-sm bg-white focus:outline-none focus:border-[#1C1C1C]"
          >
            <option value="all">All Availability</option>
            <option value="available">Available</option>
            <option value="unavailable">Unavailable</option>
          </select>

          <div className="flex gap-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="flex-1 px-3 py-2 rounded-xl border border-[#E8E5E1] text-sm bg-white focus:outline-none focus:border-[#1C1C1C]"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-3 py-2 rounded-xl border border-[#E8E5E1] text-sm text-[#666666] hover:bg-[#F8F4EF] cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Table Card */}
        <div className="bg-white border border-[#E8E5E1] rounded-2xl overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-sm text-[#666666]">
              Loading branch packages...
            </div>
          ) : error ? (
            <div className="p-12 text-center text-sm text-[#DC4545]">{error}</div>
          ) : paginated.length === 0 ? (
            <div className="p-12 text-center space-y-1">
              <p className="text-base font-semibold text-[#1C1C1C]">
                No branch packages found
              </p>
              <p className="text-sm text-[#666666]">
                Assign a salon package to a branch or adjust your filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F4EF] border-b border-[#E8E5E1] text-xs uppercase text-[#666666]">
                    <th className="py-3.5 px-4 font-semibold">#</th>
                    <th className="py-3.5 px-4 font-semibold">Package Name</th>
                    <th className="py-3.5 px-4 font-semibold">Assigned Branch</th>
                    <th className="py-3.5 px-4 font-semibold">Owner Branch</th>
                    <th className="py-3.5 px-4 font-semibold">Source</th>
                    <th className="py-3.5 px-4 font-semibold">Selling Price</th>
                    <th className="py-3.5 px-4 font-semibold">Package Status</th>
                    <th className="py-3.5 px-4 font-semibold">Branch Availability</th>
                    <th className="py-3.5 px-4 font-semibold text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E5E1] text-sm">
                  {paginated.map((item, idx) => {
                    const pkg = item.salon_package || item;
                    const assignedBranchName =
                      item.branch?.name || item.branch_name || '-';
                    const ownerBranchName =
                      pkg.owner_branch?.name || pkg.owner_branch_name || '-';
                    const isOwned =
                      item.source === 'owned' ||
                      (item.branch_id && pkg.owner_branch_id === item.branch_id);

                    return (
                      <tr key={item.id} className="hover:bg-[#F8F4EF]/50">
                        <td className="py-3.5 px-4 text-[#666666]">
                          {(currentPage - 1) * ITEMS_PER_PAGE + idx + 1}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-9 rounded-lg bg-[#F1E7DC] border border-[#E8E5E1] flex items-center justify-center text-xs font-semibold text-[#666666] shrink-0 overflow-hidden">
                              {pkg.image ? (
                                <img
                                  src={pkg.image}
                                  alt={pkg.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                'IMG'
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-[#1C1C1C]">
                                {pkg.name}
                              </p>
                              <p className="text-xs text-[#666666]">
                                {pkg.services_count || pkg.services?.length || 0}{' '}
                                Services &bull; Fixed Sequence
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-[#1C1C1C]">
                          {assignedBranchName}
                        </td>
                        <td className="py-3.5 px-4 text-[#666666]">
                          {ownerBranchName}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                              isOwned
                                ? 'bg-[#F8F4EF] text-[#1C1C1C] border border-[#E8E5E1]'
                                : 'bg-[#F1E7DC] text-[#1C1C1C]'
                            }`}
                          >
                            {isOwned ? 'Owned' : 'Shared'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-[#1C1C1C]">
                          ${Number(item.price || 0).toFixed(2)}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                              pkg.is_active
                                ? 'bg-emerald-50 text-[#2E9D58]'
                                : 'bg-[#F8F4EF] text-[#666666]'
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                pkg.is_active ? 'bg-[#2E9D58]' : 'bg-[#666666]'
                              }`}
                            />
                            {pkg.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                              item.is_available
                                ? 'bg-emerald-50 text-[#2E9D58]'
                                : 'bg-red-50 text-[#DC4545]'
                            }`}
                          >
                            {item.is_available ? 'Available' : 'Unavailable'}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {canShow && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (onViewPackage) {
                                    onViewPackage(item);
                                  } else {
                                    setFeedback({ type: '', message: '' });
                                    setSelectedAssignment(item);
                                    setActiveView('details');
                                  }
                                }}
                                className="px-2.5 py-1.5 rounded-lg border border-[#E8E5E1] text-xs font-medium hover:bg-[#F1E7DC] cursor-pointer"
                              >
                                View
                              </button>
                            )}
                            {canUpdate && (
                              <button
                                type="button"
                                onClick={() => {
                                  if (onEditPackage) {
                                    onEditPackage(item);
                                  } else {
                                    setFeedback({ type: '', message: '' });
                                    setSelectedAssignment(item);
                                    setActiveView('edit');
                                  }
                                }}
                                className="px-2.5 py-1.5 rounded-lg border border-[#E8E5E1] text-xs font-medium hover:bg-[#D8BFA5] cursor-pointer"
                              >
                                Edit
                              </button>
                            )}
                            {canDelete && (
                              <button
                                type="button"
                                onClick={() => setRemoveTarget(item)}
                                className="px-2.5 py-1.5 rounded-lg border border-red-200 text-xs font-medium text-[#DC4545] hover:bg-red-50 cursor-pointer"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && assignments.length > 0 && (
            <div className="px-4 py-3 border-t border-[#E8E5E1] flex items-center justify-between text-xs text-[#666666]">
              <span>
                Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
                {Math.min(currentPage * ITEMS_PER_PAGE, assignments.length)} of{' '}
                {assignments.length} packages
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                  className="px-3 py-1.5 rounded-lg border border-[#E8E5E1] disabled:opacity-40 hover:bg-[#F8F4EF] cursor-pointer"
                >
                  Previous
                </button>
                <span className="px-3 py-1.5 rounded-lg bg-[#1C1C1C] text-white font-semibold">
                  {currentPage}
                </span>
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((p) => p + 1)}
                  className="px-3 py-1.5 rounded-lg border border-[#E8E5E1] disabled:opacity-40 hover:bg-[#F8F4EF] cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Remove Branch Package Assignment Modal (FRD 5.2.5) */}
      {removeTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-[#E8E5E1] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-lg">
            <h2 className="text-lg font-bold text-[#1C1C1C]">
              Remove Branch Package Assignment?
            </h2>
            <p className="text-sm text-[#666666]">
              Are you sure you want to remove{' '}
              <strong className="text-[#1C1C1C]">
                "{removeTarget.salon_package?.name || removeTarget.name}"
              </strong>{' '}
              from{' '}
              <strong className="text-[#1C1C1C]">
                {removeTarget.branch?.name || removeTarget.branch_name || 'this branch'}
              </strong>
              ? The original salon package and other branch assignments will remain unaffected.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={removing}
                onClick={() => setRemoveTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#E8E5E1] text-sm font-medium hover:bg-[#F8F4EF] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={removing}
                onClick={handleConfirmRemove}
                className="px-4 py-2 rounded-xl bg-[#DC4545] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {removing ? 'Removing...' : 'Remove Assignment'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
