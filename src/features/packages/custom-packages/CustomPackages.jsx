import { useCallback, useEffect, useState } from 'react';
import {
  CUSTOM_PACKAGE_PERMISSIONS,
  deleteCustomPackage,
  getBranches,
  getCustomPackages,
  hasPermission,
  ROLE_PRESET_PERMISSIONS,
} from '../../../services/packageService.js';
import CustomPackageDetails from './CustomPackageDetails.jsx';
import CustomPackageForm from './CustomPackageForm.jsx';

export default function CustomPackages({
  userPermissions = ROLE_PRESET_PERMISSIONS.customer,
  onCreatePackage,
  onViewPackage,
  onEditPackage,
  onProceedToBooking,
}) {
  const canView = hasPermission(userPermissions, CUSTOM_PACKAGE_PERMISSIONS.VIEW);
  const canCreate = hasPermission(userPermissions, CUSTOM_PACKAGE_PERMISSIONS.CREATE);
  const canShow = hasPermission(userPermissions, CUSTOM_PACKAGE_PERMISSIONS.SHOW);
  const canUpdate = hasPermission(userPermissions, CUSTOM_PACKAGE_PERMISSIONS.UPDATE);
  const canDelete = hasPermission(userPermissions, CUSTOM_PACKAGE_PERMISSIONS.DELETE);

  const [branches, setBranches] = useState([]);
  const [selectedBranchId, setSelectedBranchId] = useState('all');
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [activeView, setActiveView] = useState('list');
  const [selectedPackage, setSelectedPackage] = useState(null);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const reloadPackages = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getCustomPackages({ branchId: selectedBranchId });
      setPackages(data);
    } catch (err) {
      setError(err.message || 'Unable to load your custom packages.');
    } finally {
      setLoading(false);
    }
  }, [selectedBranchId]);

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
    getCustomPackages({ branchId: selectedBranchId })
      .then((data) => {
        if (active) {
          setPackages(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load your custom packages.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [canView, selectedBranchId]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget || !canDelete) return;
    setDeleting(true);
    setFeedback({ type: '', message: '' });

    try {
      await deleteCustomPackage(deleteTarget.id);
      setFeedback({
        type: 'success',
        message: 'Custom package deleted successfully.',
      });
      setDeleteTarget(null);
      await reloadPackages();
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Unable to delete custom package.',
      });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleBook = (pkg) => {
    if (selectedBranchId === 'all') {
      setFeedback({
        type: 'error',
        message: 'Please select a branch first to check availability and book.',
      });
      return;
    }

    if (onProceedToBooking) {
      onProceedToBooking({
        packageId: pkg.id,
        branchId: Number(selectedBranchId),
        packageType: 'custom_package',
      });
    } else {
      setFeedback({
        type: 'success',
        message: `Ready for Appointment Booking: "${pkg.name || 'My Custom Package'}" at Branch #${selectedBranchId}.`,
      });
    }
  };

  if (activeView === 'create' && canCreate) {
    return (
      <CustomPackageForm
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
      <CustomPackageForm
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
      <CustomPackageDetails
        pkg={selectedPackage}
        initialBranchId={selectedBranchId}
        canUpdate={canUpdate}
        canDelete={canDelete}
        onBack={() => {
          setSelectedPackage(null);
          setActiveView('list');
        }}
        onEdit={(target) => {
          setSelectedPackage(target);
          setActiveView('edit');
        }}
        onDeleted={async (msg) => {
          setSelectedPackage(null);
          setActiveView('list');
          setFeedback({ type: 'success', message: msg });
          await reloadPackages();
        }}
        onProceedToBooking={onProceedToBooking}
      />
    );
  }

  if (!canView) {
    return (
      <div className="min-h-screen bg-[#F8F4EF] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-8 max-w-md w-full text-center space-y-2">
          <h1 className="text-xl font-bold text-[#DC4545]">Access Denied</h1>
          <p className="text-sm text-[#666666]">
            Custom Package Management is only available for authorized customers.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F4EF] text-[#1C1C1C] p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header */}
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#C5A68A] font-semibold">
              Personalized Beauty Routines
            </p>
            <h1 className="text-2xl font-bold text-[#1C1C1C] mt-0.5">
              My Custom Packages
            </h1>
            <p className="text-sm text-[#666666] mt-0.5">
              Create and manage your own personalized service packages.
            </p>
          </div>

          {canCreate && (
            <button
              type="button"
              onClick={() => {
                if (onCreatePackage) {
                  onCreatePackage();
                } else {
                  setFeedback({ type: '', message: '' });
                  setActiveView('create');
                }
              }}
              className="px-4 py-2.5 rounded-xl bg-[#1C1C1C] text-white text-sm font-semibold hover:bg-[#D8BFA5] hover:text-[#1C1C1C] transition-colors cursor-pointer self-start sm:self-auto"
            >
              + Create Custom Package
            </button>
          )}
        </div>

        {/* Branch Selector for Estimated Price & Availability (FRD 5.3.1) */}
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center gap-3">
          <label className="text-sm font-semibold text-[#1C1C1C] shrink-0">
            Select Branch:
          </label>
          <select
            value={selectedBranchId}
            onChange={(e) => setSelectedBranchId(e.target.value)}
            className="sm:w-72 px-3.5 py-2 rounded-xl border border-[#E8E5E1] text-sm bg-white focus:outline-none focus:border-[#1C1C1C]"
          >
            <option value="all">Select branch to view estimated price...</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>
          <span className="text-xs text-[#666666]">
            Prices are estimated from service prices at the selected branch.
          </span>
        </div>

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

        {/* Content */}
        {loading ? (
          <div className="bg-white border border-[#E8E5E1] rounded-2xl p-12 text-center text-sm text-[#666666]">
            Loading your custom packages...
          </div>
        ) : error ? (
          <div className="bg-white border border-[#E8E5E1] rounded-2xl p-12 text-center text-sm text-[#DC4545]">
            {error}
          </div>
        ) : packages.length === 0 ? (
          <div className="bg-white border border-[#E8E5E1] rounded-2xl p-12 text-center space-y-3">
            <p className="text-base font-bold text-[#1C1C1C]">
              No Custom Packages Yet
            </p>
            <p className="text-sm text-[#666666]">
              Create your first personalized package by selecting your preferred services.
            </p>
            {canCreate && (
              <button
                type="button"
                onClick={() => onCreatePackage?.()}
                className="px-4 py-2 rounded-xl bg-[#1C1C1C] text-white text-sm font-semibold hover:bg-[#D8BFA5] hover:text-[#1C1C1C] cursor-pointer"
              >
                + Create Custom Package
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {packages.map((pkg) => {
              const services = pkg.services || [];
              const totalDuration =
                Number(pkg.total_duration) ||
                services.reduce((sum, s) => sum + Number(s.duration || 0), 0);
              const estimatedPrice = pkg.estimated_price ?? pkg.price_preview;
              const hasPrice =
                selectedBranchId !== 'all' &&
                estimatedPrice !== null &&
                estimatedPrice !== undefined;
              const isAvailable =
                selectedBranchId !== 'all' &&
                pkg.is_available !== false &&
                hasPrice;

              return (
                <div
                  key={pkg.id}
                  className="bg-white border border-[#E8E5E1] rounded-2xl overflow-hidden flex flex-col justify-between"
                >
                  <div className="p-5 space-y-4">
                    {/* Default Illustration Header (FRD 6.5 / 8.2) */}
                    <div className="h-28 rounded-xl bg-[#F1E7DC] border border-[#E8E5E1] flex flex-col items-center justify-center text-center px-3">
                      <span className="text-[11px] uppercase tracking-wider text-[#666666] font-semibold">
                        Custom Package
                      </span>
                      <h2 className="text-lg font-bold text-[#1C1C1C] mt-1">
                        {pkg.name || 'My Custom Package'}
                      </h2>
                    </div>

                    {pkg.description && (
                      <p className="text-xs text-[#666666] line-clamp-2">
                        {pkg.description}
                      </p>
                    )}

                    {/* Included Services */}
                    <div className="space-y-1.5">
                      <p className="text-xs font-semibold text-[#666666]">
                        Included Services (Fixed Sequence)
                      </p>
                      <div className="space-y-1">
                        {services.slice(0, 3).map((svc, idx) => (
                          <div
                            key={svc.id || idx}
                            className="flex items-center justify-between text-xs bg-[#F8F4EF] px-2.5 py-1.5 rounded-lg"
                          >
                            <span>
                              <strong>{idx + 1}.</strong> {svc.name}
                            </span>
                            <span className="text-[#666666]">
                              {svc.duration} min
                            </span>
                          </div>
                        ))}
                        {services.length > 3 && (
                          <p className="text-[11px] text-[#666666] pl-1">
                            +{services.length - 3} more services
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Price & Availability Summary */}
                    <div className="pt-2 border-t border-[#E8E5E1] flex items-center justify-between text-xs">
                      <div>
                        <span className="text-[#666666]">
                          {services.length} Services &bull; {totalDuration} min
                        </span>
                        <p className="text-base font-bold text-[#1C1C1C] mt-0.5">
                          {hasPrice
                            ? `$${Number(estimatedPrice).toFixed(2)}`
                            : 'Select branch'}
                        </p>
                      </div>
                      {selectedBranchId !== 'all' && (
                        <span
                          className={`px-2.5 py-1 rounded-full font-semibold ${
                            isAvailable
                              ? 'bg-emerald-50 text-[#2E9D58]'
                              : 'bg-red-50 text-[#DC4545]'
                          }`}
                        >
                          {isAvailable ? 'Available' : 'Unavailable'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="px-5 py-3.5 bg-[#F8F4EF]/60 border-t border-[#E8E5E1] space-y-2">
                    <div className="flex items-center justify-between gap-2">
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
                          className="flex-1 py-1.5 rounded-lg border border-[#E8E5E1] bg-white text-xs font-medium hover:bg-[#F1E7DC] cursor-pointer"
                        >
                          View Details
                        </button>
                      )}
                      {canUpdate && (
                        <button
                          type="button"
                          onClick={() => {
                            if (onEditPackage) {
                              onEditPackage(pkg);
                            } else {
                              setFeedback({ type: '', message: '' });
                              setSelectedPackage(pkg);
                              setActiveView('edit');
                            }
                          }}
                          className="flex-1 py-1.5 rounded-lg border border-[#E8E5E1] bg-white text-xs font-medium hover:bg-[#D8BFA5] cursor-pointer"
                        >
                          Edit
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(pkg)}
                          className="py-1.5 px-3 rounded-lg border border-red-200 bg-white text-xs font-medium text-[#DC4545] hover:bg-red-50 cursor-pointer"
                        >
                          Delete
                        </button>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => handleBook(pkg)}
                      className="w-full py-2 rounded-xl bg-[#1C1C1C] text-white text-xs font-semibold hover:bg-[#D8BFA5] hover:text-[#1C1C1C] disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      {selectedBranchId === 'all'
                        ? 'Select Branch to Book'
                        : isAvailable
                          ? 'Proceed to Booking'
                          : 'Unavailable'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal (FRD 5.3.5) */}
      {deleteTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-[#E8E5E1] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-lg">
            <h2 className="text-lg font-bold text-[#1C1C1C]">
              Delete Custom Package?
            </h2>
            <p className="text-sm text-[#666666]">
              Are you sure you want to delete{' '}
              <strong className="text-[#1C1C1C]">
                "{deleteTarget.name || 'My Custom Package'}"
              </strong>
              ? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#E8E5E1] text-sm font-medium hover:bg-[#F8F4EF] cursor-pointer"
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
