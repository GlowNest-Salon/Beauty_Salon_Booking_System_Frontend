import { useState } from 'react';
import { deleteSalonPackage } from '../../../services/packageService.js';

export default function SalonPackageDetails({
  pkg,
  canUpdate = false,
  canDelete = false,
  onBack,
  onEdit,
  onDeleted,
}) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  if (!pkg) {
    return (
      <div className="min-h-screen bg-[#F8F4EF] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-8 max-w-md w-full text-center space-y-3">
          <p className="text-base font-bold text-[#1C1C1C]">Package Not Found</p>
          <button
            type="button"
            onClick={onBack}
            className="px-4 py-2 rounded-xl bg-[#1C1C1C] text-white text-sm font-semibold cursor-pointer"
          >
            &larr; Back to List
          </button>
        </div>
      </div>
    );
  }

  const isReadOnly = !canUpdate && !canDelete;
  const services = [...(pkg.services || [])].sort(
    (a, b) => (a.sequence_order || 0) - (b.sequence_order || 0)
  );

  const handleConfirmDelete = async () => {
    setDeleting(true);
    setDeleteError('');
    try {
      await deleteSalonPackage(pkg.id);
      setShowDeleteConfirm(false);
      onDeleted?.('Salon package deleted successfully.');
    } catch (err) {
      setDeleteError(err.message || 'Cannot delete this salon package.');
      setShowDeleteConfirm(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F4EF] text-[#1C1C1C] p-6">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Header Bar */}
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#666666] font-semibold">
              Salon Packages &rsaquo; Package Details
            </p>
            <h1 className="text-2xl font-bold text-[#1C1C1C] mt-1">
              Salon Package Details
            </h1>
            <p className="text-sm text-[#666666] mt-0.5">
              View complete information about the salon package.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 rounded-xl border border-[#E8E5E1] text-sm font-medium text-[#1C1C1C] hover:bg-[#F8F4EF] cursor-pointer"
            >
              &larr; Back to List
            </button>

            {isReadOnly ? (
              <span className="px-3.5 py-2 rounded-xl bg-[#F1E7DC] border border-[#D8BFA5] text-xs font-semibold text-[#1C1C1C]">
                View Only
              </span>
            ) : (
              <>
                {canUpdate && (
                  <button
                    type="button"
                    onClick={() => onEdit?.(pkg)}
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
              </>
            )}
          </div>
        </div>

        {/* Delete Restriction Error */}
        {deleteError && (
          <div className="bg-red-50 border border-[#DC4545] text-[#DC4545] rounded-xl px-4 py-3 text-sm flex items-center justify-between">
            <span>{deleteError}</span>
            <button
              type="button"
              onClick={() => setDeleteError('')}
              className="font-bold ml-4 cursor-pointer"
            >
              &times;
            </button>
          </div>
        )}

        {/* Package Summary Card */}
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 flex flex-col md:flex-row gap-5">
          <div className="w-full md:w-64 h-40 rounded-xl bg-[#F1E7DC] border border-[#E8E5E1] overflow-hidden flex items-center justify-center text-sm font-semibold text-[#666666] shrink-0">
            {pkg.image ? (
              <img
                src={pkg.image}
                alt={pkg.name}
                className="w-full h-full object-cover"
              />
            ) : (
              'No Package Image'
            )}
          </div>

          <div className="flex-1 flex flex-col justify-between space-y-4">
            <div>
              <h2 className="text-xl font-bold text-[#1C1C1C]">{pkg.name}</h2>
              <p className="text-sm text-[#666666] mt-1">
                {pkg.description || 'No description provided.'}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="bg-[#F8F4EF] border border-[#E8E5E1] rounded-xl p-3">
                <p className="text-[11px] uppercase text-[#666666] font-semibold">
                  Owner Branch
                </p>
                <p className="text-sm font-semibold text-[#1C1C1C] mt-0.5">
                  {pkg.owner_branch_name}
                </p>
              </div>

              <div className="bg-[#F8F4EF] border border-[#E8E5E1] rounded-xl p-3">
                <p className="text-[11px] uppercase text-[#666666] font-semibold">
                  Sequence Type
                </p>
                <p className="text-sm font-semibold text-[#1C1C1C] mt-0.5 capitalize">
                  {pkg.sequence_type} Sequence
                </p>
              </div>

              <div className="bg-[#F8F4EF] border border-[#E8E5E1] rounded-xl p-3">
                <p className="text-[11px] uppercase text-[#666666] font-semibold">
                  Active Status
                </p>
                <p
                  className={`text-sm font-semibold mt-0.5 ${
                    pkg.is_active ? 'text-[#2E9D58]' : 'text-[#666666]'
                  }`}
                >
                  {pkg.is_active ? 'Active' : 'Inactive'}
                </p>
              </div>

              <div className="bg-[#F8F4EF] border border-[#E8E5E1] rounded-xl p-3">
                <p className="text-[11px] uppercase text-[#666666] font-semibold">
                  Sharing Status
                </p>
                <p
                  className={`text-sm font-semibold mt-0.5 ${
                    pkg.is_shareable ? 'text-[#E99A32]' : 'text-[#666666]'
                  }`}
                >
                  {pkg.is_shareable ? 'Shareable' : 'Not Shareable'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Included Services Table */}
        <div className="bg-white border border-[#E8E5E1] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E8E5E1] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <h3 className="text-base font-bold text-[#1C1C1C]">
              Included Services ({services.length})
            </h3>
            <div className="text-sm text-[#666666]">
              Estimated Total Duration:{' '}
              <strong className="text-[#1C1C1C]">
                {pkg.total_duration} minutes
              </strong>
            </div>
          </div>

          {services.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#666666]">
              No included services recorded for this package.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F4EF] border-b border-[#E8E5E1] text-xs uppercase text-[#666666]">
                    <th className="py-3 px-4 font-semibold">#</th>
                    <th className="py-3 px-4 font-semibold">Service</th>
                    <th className="py-3 px-4 font-semibold">Service Category</th>
                    <th className="py-3 px-4 font-semibold">Sequence Order</th>
                    <th className="py-3 px-4 font-semibold">Duration</th>
                    <th className="py-3 px-4 font-semibold text-right">
                      Branch Price
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E5E1] text-sm">
                  {services.map((svc, idx) => (
                    <tr key={svc.id || idx} className="hover:bg-[#F8F4EF]/50">
                      <td className="py-3 px-4 text-[#666666]">{idx + 1}</td>
                      <td className="py-3 px-4 font-semibold text-[#1C1C1C]">
                        {svc.name}
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#F1E7DC] text-[#1C1C1C]">
                          {svc.category_name || 'General'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-[#666666]">
                        {svc.sequence_order || idx + 1}
                      </td>
                      <td className="py-3 px-4 text-[#1C1C1C]">
                        {svc.duration} minutes
                      </td>
                      <td className="py-3 px-4 text-right font-semibold text-[#1C1C1C]">
                        ${Number(svc.price || 0).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="px-5 py-3.5 bg-[#F8F4EF] border-t border-[#E8E5E1] flex flex-wrap justify-end gap-6 text-sm">
            <span>
              Total Duration:{' '}
              <strong className="text-[#1C1C1C]">
                {pkg.total_duration} minutes
              </strong>
            </span>
            <span>
              Price Preview:{' '}
              <strong className="text-[#1C1C1C]">
                ${Number(pkg.price_preview || 0).toFixed(2)}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-[#E8E5E1] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-lg">
            <h3 className="text-lg font-bold text-[#1C1C1C]">
              Delete Salon Package?
            </h3>
            <p className="text-sm text-[#666666]">
              Are you sure you want to delete{' '}
              <strong className="text-[#1C1C1C]">"{pkg.name}"</strong>? This
              action cannot be undone.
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
