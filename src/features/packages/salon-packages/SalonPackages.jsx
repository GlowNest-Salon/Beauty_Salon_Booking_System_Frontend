import { useCallback, useEffect, useState } from 'react';
import {
  deleteSalonPackage,
  getBranches,
  getSalonPackages,
  hasPermission,
  ROLE_PRESET_PERMISSIONS,
  SALON_PACKAGE_PERMISSIONS,
} from '../../../services/packageService.js';
import SalonPackageDetails from './SalonPackageDetails.jsx';
import SalonPackageForm from './SalonPackageForm.jsx';

const ITEMS_PER_PAGE = 5;

export default function SalonPackages({
  userRole = 'admin',
  userPermissions,
  onViewPackage,
}) {
  // Temporary role preview state so Admin vs Receptionist (read-only) can be tested
  const [previewRole, setPreviewRole] = useState(userRole);
  const activePermissions =
    userPermissions || ROLE_PRESET_PERMISSIONS[previewRole] || [];

  const canView = hasPermission(activePermissions, SALON_PACKAGE_PERMISSIONS.VIEW);
  const canCreate = hasPermission(activePermissions, SALON_PACKAGE_PERMISSIONS.CREATE);
  const canShow = hasPermission(activePermissions, SALON_PACKAGE_PERMISSIONS.SHOW);
  const canUpdate = hasPermission(activePermissions, SALON_PACKAGE_PERMISSIONS.UPDATE);
  const canDelete = hasPermission(activePermissions, SALON_PACKAGE_PERMISSIONS.DELETE);
  const isReadOnly = canView && !canCreate && !canUpdate && !canDelete;

  const [packages, setPackages] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  // Active sub-view: 'list' | 'create' | 'edit' | 'details'
  const [activeView, setActiveView] = useState('list');
  const [selectedPackage, setSelectedPackage] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [branchId, setBranchId] = useState('all');
  const [status, setStatus] = useState('all');
  const [shareable, setShareable] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Delete confirmation modal state
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const reloadPackages = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getSalonPackages({ search, branchId, status, shareable });
      setPackages(data);
      setCurrentPage(1);
    } catch (err) {
      setError(err.message || 'Unable to load salon packages.');
    } finally {
      setLoading(false);
    }
  }, [search, branchId, status, shareable]);

  useEffect(() => {
    let active = true;
    getBranches()
      .then((branchList) => {
        if (active) setBranches(branchList);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!canView) return undefined;
    let active = true;
    getSalonPackages({ search, branchId, status, shareable })
      .then((data) => {
        if (active) {
          setPackages(data);
          setCurrentPage(1);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load salon packages.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [canView, search, branchId, status, shareable]);

  const handleResetFilters = () => {
    setSearch('');
    setBranchId('all');
    setStatus('all');
    setShareable('all');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !canDelete) return;
    setDeleting(true);
    setFeedback({ type: '', message: '' });

    try {
      await deleteSalonPackage(deleteTarget.id);
      setFeedback({
        type: 'success',
        message: 'Salon package deleted successfully.',
      });
      setDeleteTarget(null);
      await reloadPackages();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Cannot delete this salon package.',
      });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  // Show Create or Edit form when permitted
  if (activeView === 'create' && canCreate) {
    return (
      <SalonPackageForm
        mode="create"
        onCancel={() => setActiveView('list')}
        onSuccess={async (_, msg) => {
          setActiveView('list');
          setFeedback({ type: 'success', message: msg });
          await reloadPackages();
        }}
      />
    );
  }

  if (activeView === 'edit' && selectedPackage && canUpdate) {
    return (
      <SalonPackageForm
        mode="edit"
        initialData={selectedPackage}
        onCancel={() => {
          setSelectedPackage(null);
          setActiveView('list');
        }}
        onSuccess={async (_, msg) => {
          setSelectedPackage(null);
          setActiveView('list');
          setFeedback({ type: 'success', message: msg });
          await reloadPackages();
        }}
      />
    );
  }

  if (activeView === 'details' && selectedPackage && canShow) {
    return (
      <SalonPackageDetails
        pkg={selectedPackage}
        canUpdate={canUpdate}
        canDelete={canDelete}
        onBack={() => {
          setSelectedPackage(null);
          setActiveView('list');
        }}
        onEdit={(targetPkg) => {
          setSelectedPackage(targetPkg);
          setActiveView('edit');
        }}
        onDeleted={async (msg) => {
          setSelectedPackage(null);
          setActiveView('list');
          setFeedback({ type: 'success', message: msg });
          await reloadPackages();
        }}
      />
    );
  }

  // Access Denied guard (FRD Section 3.6)
  if (!canView) {
    return (
      <div className="min-h-screen bg-[#F8F4EF] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-8 max-w-md w-full text-center space-y-2">
          <h1 className="text-xl font-bold text-[#DC4545]">Access Denied</h1>
          <p className="text-sm text-[#666666]">
            You do not have permission ({SALON_PACKAGE_PERMISSIONS.VIEW}) to view
            Salon Packages.
          </p>
        </div>
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(packages.length / ITEMS_PER_PAGE));
  const paginatedPackages = packages.slice(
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
              Package Management &rsaquo; Salon Packages
            </p>
            <h1 className="text-2xl font-bold text-[#1C1C1C] mt-1">
              Salon Packages
            </h1>
            <p className="text-sm text-[#666666] mt-0.5">
              {isReadOnly
                ? 'View salon packages and package details for your authorized branch.'
                : 'Manage predefined salon packages, services, and sharing settings.'}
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
                  setFeedback({ type: '', message: '' });
                  setActiveView('create');
                }}
                className="px-4 py-2.5 rounded-xl bg-[#1C1C1C] text-white text-sm font-semibold hover:bg-[#D8BFA5] hover:text-[#1C1C1C] transition-colors cursor-pointer"
              >
                + Create Package
              </button>
            )}
          </div>
        </div>

        {/* Receptionist Read-Only Banner (FRD Section 3.7 / 5.1.1) */}
        {isReadOnly && (
          <div className="bg-[#F1E7DC] border border-[#D8BFA5] text-[#1C1C1C] rounded-xl px-4 py-3 text-sm flex items-center justify-between">
            <span>
              You are viewing salon packages in <strong>Read-only mode</strong>.
            </span>
            <span className="text-xs px-2.5 py-1 rounded-full bg-white border border-[#E8E5E1] font-medium">
              Read-only access
            </span>
          </div>
        )}

        {/* Success / Error Feedback Banner */}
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
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search packages..."
            className="lg:col-span-2 px-3.5 py-2 rounded-xl border border-[#E8E5E1] text-sm focus:outline-none focus:border-[#1C1C1C]"
          />

          <select
            value={branchId}
            onChange={(e) => setBranchId(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#E8E5E1] text-sm bg-white focus:outline-none focus:border-[#1C1C1C]"
          >
            <option value="all">All Branches</option>
            {branches.map((branch) => (
              <option key={branch.id} value={branch.id}>
                {branch.name}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#E8E5E1] text-sm bg-white focus:outline-none focus:border-[#1C1C1C]"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <div className="flex gap-2">
            <select
              value={shareable}
              onChange={(e) => setShareable(e.target.value)}
              className="flex-1 px-3.5 py-2 rounded-xl border border-[#E8E5E1] text-sm bg-white focus:outline-none focus:border-[#1C1C1C]"
            >
              <option value="all">All Sharing</option>
              <option value="shareable">Shareable</option>
              <option value="not_shareable">Not Shareable</option>
            </select>

            <button
              type="button"
              onClick={handleResetFilters}
              title="Reset filters"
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
              Loading packages...
            </div>
          ) : error ? (
            <div className="p-12 text-center text-sm text-[#DC4545]">
              {error}
            </div>
          ) : paginatedPackages.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <p className="text-base font-semibold text-[#1C1C1C]">
                No packages found
              </p>
              <p className="text-sm text-[#666666]">
                Try adjusting your search or filter criteria.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F4EF] border-b border-[#E8E5E1] text-xs uppercase text-[#666666]">
                    <th className="py-3.5 px-4 font-semibold">#</th>
                    <th className="py-3.5 px-4 font-semibold">Package</th>
                    <th className="py-3.5 px-4 font-semibold">Owner Branch</th>
                    <th className="py-3.5 px-4 font-semibold">Services</th>
                    <th className="py-3.5 px-4 font-semibold">Sequence</th>
                    <th className="py-3.5 px-4 font-semibold">Status</th>
                    <th className="py-3.5 px-4 font-semibold">Sharing</th>
                    <th className="py-3.5 px-4 font-semibold">Created At</th>
                    <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E5E1] text-sm">
                  {paginatedPackages.map((pkg, idx) => (
                    <tr key={pkg.id} className="hover:bg-[#F8F4EF]/50 transition-colors">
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
                            <p className="text-xs text-[#666666] line-clamp-1 max-w-xs">
                              {pkg.description || 'No description'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#1C1C1C]">
                        {pkg.owner_branch_name}
                      </td>
                      <td className="py-3.5 px-4 text-[#1C1C1C]">
                        <div>{pkg.services_count} Services</div>
                        <div className="text-xs text-[#666666]">
                          {pkg.total_duration} min &bull; ${pkg.price_preview.toFixed(2)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#F1E7DC] text-[#1C1C1C] capitalize">
                          {pkg.sequence_type}
                        </span>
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
                            pkg.is_shareable
                              ? 'bg-amber-50 text-[#E99A32]'
                              : 'bg-[#F8F4EF] text-[#666666]'
                          }`}
                        >
                          {pkg.is_shareable ? 'Shareable' : 'Not Shareable'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#666666]">
                        {pkg.created_at}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {canShow && (
                            <button
                              type="button"
                              onClick={() => {
                                if (onViewPackage) {
                                  onViewPackage(pkg);
                                } else {
                                  setFeedback({ type: '', message: '' });
                                  setSelectedPackage(pkg);
                                  setActiveView('details');
                                }
                              }}
                              className="px-2.5 py-1.5 rounded-lg border border-[#E8E5E1] text-xs font-medium text-[#1C1C1C] hover:bg-[#F1E7DC] cursor-pointer"
                            >
                              View
                            </button>
                          )}

                          {canUpdate && (
                            <button
                              type="button"
                              onClick={() => {
                                setFeedback({ type: '', message: '' });
                                setSelectedPackage(pkg);
                                setActiveView('edit');
                              }}
                              className="px-2.5 py-1.5 rounded-lg border border-[#E8E5E1] text-xs font-medium text-[#1C1C1C] hover:bg-[#D8BFA5] cursor-pointer"
                            >
                              Edit
                            </button>
                          )}

                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(pkg)}
                              className="px-2.5 py-1.5 rounded-lg border border-red-200 text-xs font-medium text-[#DC4545] hover:bg-red-50 cursor-pointer"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination Footer */}
          {!loading && packages.length > 0 && (
            <div className="px-4 py-3 border-t border-[#E8E5E1] flex items-center justify-between text-xs text-[#666666]">
              <span>
                Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{' '}
                {Math.min(currentPage * ITEMS_PER_PAGE, packages.length)} of{' '}
                {packages.length} entries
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

      {/* Delete Confirmation Modal (FRD Section 5.1.5) */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-[#E8E5E1] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-lg">
            <h2 className="text-lg font-bold text-[#1C1C1C]">
              Delete Salon Package?
            </h2>
            <p className="text-sm text-[#666666]">
              Are you sure you want to delete{' '}
              <strong className="text-[#1C1C1C]">"{deleteTarget.name}"</strong>?
              This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#E8E5E1] text-sm font-medium text-[#1C1C1C] hover:bg-[#F8F4EF] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-[#DC4545] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
