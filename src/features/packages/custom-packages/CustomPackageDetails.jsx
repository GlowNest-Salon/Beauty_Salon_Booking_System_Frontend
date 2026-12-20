import { useEffect, useState } from 'react';
import {
  deleteCustomPackage,
  getBranches,
  getCustomPackageById,
} from '../../../services/packageService.js';

export default function CustomPackageDetails({
  pkg,
  initialBranchId = 'all',
  canUpdate = true,
  canDelete = true,
  onBack,
  onEdit,
  onDeleted,
  onProceedToBooking,
}) {
  const [branches, setBranches] = useState([]);
  const [selectedBranchId, setSelectedBranchId] = useState(initialBranchId);
  const [detailData, setDetailData] = useState(pkg);
  const [loadingBranchCheck, setLoadingBranchCheck] = useState(false);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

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
    if (!pkg?.id || selectedBranchId === 'all') {
      return undefined;
    }

    let active = true;
    getCustomPackageById(pkg.id, selectedBranchId)
      .then((fresh) => {
        if (active && fresh) setDetailData(fresh);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingBranchCheck(false);
      });

    return () => {
      active = false;
    };
  }, [pkg, selectedBranchId]);

  if (!detailData) {
    return (
      <div className="min-h-screen bg-[#F8F4EF] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-8 max-w-md w-full text-center space-y-3">
          <p className="text-base font-bold text-[#1C1C1C]">
            Custom Package Not Found
          </p>
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 rounded-xl bg-[#1C1C1C] text-white text-sm font-semibold cursor-pointer"
          >
            &larr; Back to My Packages
          </button>
        </div>
      </div>
    );
  }

  const services = [...(detailData.services || [])].sort(
    (a, b) => (a.sequence_order || 0) - (b.sequence_order || 0)
  );
  const totalDuration =
    Number(detailData.total_duration) ||
    services.reduce((sum, s) => sum + Number(s.duration || 0), 0);
  const estimatedPrice =
    detailData.estimated_price ?? detailData.price_preview;
  const hasPrice =
    selectedBranchId !== 'all' &&
    estimatedPrice !== null &&
    estimatedPrice !== undefined;
  const isAvailable =
    selectedBranchId !== 'all' &&
    detailData.is_available !== false &&
    hasPrice;

  const handleConfirmDelete = async () => {
    setDeleting(true);
    setFeedback({ type: '', message: '' });
    try {
      await deleteCustomPackage(detailData.id);
      setShowDeleteConfirm(false);
      onDeleted?.('Custom package deleted successfully.');
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err.message || 'Unable to delete custom package.',
      });
      setShowDeleteConfirm(false);
    } finally {
      setDeleting(false);
    }
  };

  const handleBook = () => {
    if (!isAvailable) return;
    if (onProceedToBooking) {
      onProceedToBooking({
        packageId: detailData.id,
        branchId: Number(selectedBranchId),
        packageType: 'custom_package',
      });
    } else {
      setFeedback({
        type: 'success',
        message: `Ready for Appointment Booking: "${detailData.name || 'My Custom Package'}" at Branch #${selectedBranchId}.`,
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F4EF] text-[#1C1C1C] p-6">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Header Bar */}
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#666666] font-semibold">
              My Custom Packages &rsaquo; Package Details
            </p>
            <h1 className="text-2xl font-bold text-[#1C1C1C] mt-1">
              {detailData.name || 'My Custom Package'}
            </h1>
            <p className="text-sm text-[#666666] mt-0.5">
              {detailData.description || 'Personalized custom service package.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 rounded-xl border border-[#E8E5E1] text-sm font-medium hover:bg-[#F8F4EF] cursor-pointer"
            >
              &larr; Back to My Packages
            </button>
            {canUpdate && (
              <button
                type="button"
                onClick={() => onEdit?.(detailData)}
                className="px-4 py-2 rounded-xl bg-[#1C1C1C] text-white text-sm font-semibold hover:bg-[#D8BFA5] hover:text-[#1C1C1C] transition-colors cursor-pointer"
              >
                Edit
              </button>
            )}
            {canDelete && (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="px-4 py-2 rounded-xl border border-red-200 text-sm font-semibold text-[#DC4545] hover:bg-red-50 cursor-pointer"
              >
                Delete
              </button>
            )}
          </div>
        </div>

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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Included Services */}
          <div className="lg:col-span-8 space-y-5">
            <div className="bg-white border border-[#E8E5E1] rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-[#E8E5E1] flex items-center justify-between">
                <h2 className="text-base font-bold text-[#1C1C1C]">
                  Selected Services ({services.length})
                </h2>
                <span className="text-xs px-2.5 py-1 rounded-full bg-[#F1E7DC] font-medium">
                  Fixed Sequence
                </span>
              </div>

              {services.length === 0 ? (
                <div className="p-8 text-center text-sm text-[#666666]">
                  No services recorded in this custom package.
                </div>
              ) : (
                <div className="divide-y divide-[#E8E5E1]">
                  {services.map((svc, idx) => (
                    <div
                      key={svc.id || idx}
                      className="px-5 py-3.5 flex items-center justify-between text-sm bg-white"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-[#F1E7DC] text-xs font-bold flex items-center justify-center">
                          {svc.sequence_order || idx + 1}
                        </span>
                        <div>
                          <p className="font-semibold text-[#1C1C1C]">{svc.name}</p>
                          <p className="text-xs text-[#666666]">
                            Duration: {svc.duration} min
                          </p>
                        </div>
                      </div>
                      {svc.price !== undefined && (
                        <span className="font-semibold text-[#1C1C1C]">
                          ${Number(svc.price).toFixed(2)}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}

              <div className="px-5 py-3.5 bg-[#F8F4EF] border-t border-[#E8E5E1] text-sm text-[#666666] flex justify-between">
                <span>Estimated Total Duration</span>
                <strong className="text-[#1C1C1C]">
                  &approx; {totalDuration} minutes
                </strong>
              </div>
            </div>
          </div>

          {/* Right: Branch Price Check & Booking Handoff */}
          <div className="lg:col-span-4">
            <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 space-y-4">
              <h2 className="text-lg font-bold text-[#1C1C1C]">
                Check Branch &amp; Book
              </h2>

              <div>
                <label className="block text-xs font-semibold text-[#666666] mb-1">
                  Select Branch
                </label>
                <select
                  value={selectedBranchId}
                  onChange={(e) => {
                    const nextBranch = e.target.value;
                    setSelectedBranchId(nextBranch);
                    if (nextBranch === 'all') {
                      setDetailData(pkg);
                      setLoadingBranchCheck(false);
                    } else {
                      setLoadingBranchCheck(true);
                    }
                  }}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E5E1] text-sm bg-white focus:outline-none focus:border-[#1C1C1C]"
                >
                  <option value="all">Select a branch...</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center justify-between py-3 border-y border-[#E8E5E1]">
                <span className="text-sm text-[#666666]">Estimated Price</span>
                <span className="text-xl font-bold text-[#1C1C1C]">
                  {loadingBranchCheck
                    ? 'Checking...'
                    : hasPrice
                      ? `$${Number(estimatedPrice).toFixed(2)}`
                      : 'Select branch'}
                </span>
              </div>

              <div className="text-xs">
                <span className="text-[#666666]">Availability: </span>
                {selectedBranchId === 'all' ? (
                  <span className="font-semibold text-[#E99A32]">
                    Please select a branch
                  </span>
                ) : isAvailable ? (
                  <span className="font-semibold text-[#2E9D58]">
                    Available at selected branch
                  </span>
                ) : (
                  <span className="font-semibold text-[#DC4545]">
                    Unavailable at selected branch
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={!isAvailable || loadingBranchCheck}
                onClick={handleBook}
                className="w-full py-3 rounded-xl bg-[#1C1C1C] text-white text-sm font-semibold hover:bg-[#D8BFA5] hover:text-[#1C1C1C] disabled:opacity-40 transition-colors cursor-pointer"
              >
                {selectedBranchId === 'all'
                  ? 'Select Branch to Book'
                  : isAvailable
                    ? 'Proceed to Booking'
                    : 'Unavailable'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-[#E8E5E1] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-lg">
            <h3 className="text-lg font-bold text-[#1C1C1C]">
              Delete Custom Package?
            </h3>
            <p className="text-sm text-[#666666]">
              Are you sure you want to delete{' '}
              <strong className="text-[#1C1C1C]">
                "{detailData.name || 'My Custom Package'}"
              </strong>
              ? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setShowDeleteConfirm(false)}
                className="px-4 py-2 rounded-xl border border-[#E8E5E1] text-sm font-medium hover:bg-[#F8F4EF] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-[#DC4545] text-white text-sm font-semibold hover:opacity-90 cursor-pointer"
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
