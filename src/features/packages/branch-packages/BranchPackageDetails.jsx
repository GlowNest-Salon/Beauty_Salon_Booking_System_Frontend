import { useState } from 'react';
import { deleteBranchPackage } from '../../../services/packageService.js';

export default function BranchPackageDetails({
  assignment,
  canUpdate = false,
  canDelete = false,
  onBack,
  onEdit,
  onRemoved,
}) {
  const [showRemoveConfirm, setShowRemoveConfirm] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState('');

  if (!assignment) {
    return (
      <div className="min-h-screen bg-[#F8F4EF] flex items-center justify-center p-6">
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-8 max-w-md w-full text-center space-y-3">
          <p className="text-base font-bold text-[#1C1C1C]">
            Branch Package Not Found
          </p>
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

  const pkg = assignment.salon_package || assignment;
  const assignedBranchName =
    assignment.branch?.name || assignment.branch_name || '-';
  const ownerBranchName =
    pkg.owner_branch?.name || pkg.owner_branch_name || '-';
  const isOwned =
    assignment.source === 'owned' ||
    (assignment.branch_id && pkg.owner_branch_id === assignment.branch_id);
  const isReadOnly = !canUpdate && !canDelete;

  const services = [...(pkg.services || [])].sort(
    (a, b) => (a.sequence_order || 0) - (b.sequence_order || 0)
  );
  const totalDuration =
    Number(pkg.total_duration) ||
    services.reduce((sum, s) => sum + Number(s.duration || 0), 0);

  const handleConfirmRemove = async () => {
    setRemoving(true);
    setRemoveError('');
    try {
      await deleteBranchPackage(assignment.id);
      setShowRemoveConfirm(false);
      onRemoved?.('Branch package assignment removed successfully.');
    } catch (err) {
      setRemoveError(err.message || 'Cannot remove this branch package assignment.');
      setShowRemoveConfirm(false);
    } finally {
      setRemoving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F4EF] text-[#1C1C1C] p-6">
      <div className="max-w-5xl mx-auto space-y-5">
        {/* Header Bar */}
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#666666] font-semibold">
              Branch Packages &rsaquo; Package Details
            </p>
            <h1 className="text-2xl font-bold text-[#1C1C1C] mt-1">
              Branch Package Details
            </h1>
            <p className="text-sm text-[#666666] mt-0.5">
              View complete information of the assigned branch package.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2 rounded-xl border border-[#E8E5E1] text-sm font-medium hover:bg-[#F8F4EF] cursor-pointer"
            >
              &larr; Back to List
            </button>

            {isReadOnly ? (
              <span className="px-3.5 py-2 rounded-xl bg-[#F1E7DC] border border-[#D8BFA5] text-xs font-semibold">
                View Only
              </span>
            ) : (
              <>
                {canUpdate && (
                  <button
                    type="button"
                    onClick={() => onEdit?.(assignment)}
                    className="px-4 py-2 rounded-xl bg-[#1C1C1C] text-white text-sm font-semibold hover:bg-[#D8BFA5] hover:text-[#1C1C1C] transition-colors cursor-pointer"
                  >
                    Edit Assignment
                  </button>
                )}
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => setShowRemoveConfirm(true)}
                    className="px-4 py-2 rounded-xl border border-red-200 text-sm font-semibold text-[#DC4545] hover:bg-red-50 cursor-pointer"
                  >
                    Remove Assignment
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {removeError && (
          <div className="bg-red-50 border border-[#DC4545] text-[#DC4545] rounded-xl px-4 py-3 text-sm flex items-center justify-between">
            <span>{removeError}</span>
            <button
              type="button"
              onClick={() => setRemoveError('')}
              className="font-bold ml-4 cursor-pointer"
            >
              &times;
            </button>
          </div>
        )}

        {/* Branch Package Summary Card */}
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
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#1C1C1C]">{pkg.name}</h2>
                <p className="text-sm text-[#666666] mt-1">
                  {pkg.description || 'No description provided.'}
                </p>
              </div>
              <div className="bg-[#F8F4EF] border border-[#E8E5E1] rounded-xl px-4 py-2.5 text-right shrink-0">
                <p className="text-[11px] uppercase text-[#666666] font-semibold">
                  Selling Price (Branch)
                </p>
                <p className="text-xl font-bold text-[#1C1C1C]">
                  ${Number(assignment.price || 0).toFixed(2)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#F8F4EF] border border-[#E8E5E1] rounded-xl p-3">
                <p className="text-[11px] uppercase text-[#666666] font-semibold">
                  Assigned Branch
                </p>
                <p className="text-sm font-semibold mt-0.5">{assignedBranchName}</p>
              </div>

              <div className="bg-[#F8F4EF] border border-[#E8E5E1] rounded-xl p-3">
                <p className="text-[11px] uppercase text-[#666666] font-semibold">
                  Owner Branch
                </p>
                <p className="text-sm font-semibold mt-0.5">
                  {ownerBranchName} ({isOwned ? 'Owned' : 'Shared'})
                </p>
              </div>

              <div className="bg-[#F8F4EF] border border-[#E8E5E1] rounded-xl p-3">
                <p className="text-[11px] uppercase text-[#666666] font-semibold">
                  Package Status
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
                  Branch Availability
                </p>
                <p
                  className={`text-sm font-semibold mt-0.5 ${
                    assignment.is_available ? 'text-[#2E9D58]' : 'text-[#DC4545]'
                  }`}
                >
                  {assignment.is_available ? 'Available' : 'Unavailable'}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Included Services Table */}
        <div className="bg-white border border-[#E8E5E1] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E8E5E1] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <h3 className="text-base font-bold text-[#1C1C1C]">
              Included Services ({pkg.sequence_type || 'Fixed'} Sequence)
            </h3>
            <span className="text-sm text-[#666666]">
              Estimated Total Duration:{' '}
              <strong className="text-[#1C1C1C]">{totalDuration} minutes</strong>
            </span>
          </div>

          {services.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#666666]">
              No included services returned for this package.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F4EF] border-b border-[#E8E5E1] text-xs uppercase text-[#666666]">
                    <th className="py-3 px-4 font-semibold">#</th>
                    <th className="py-3 px-4 font-semibold">Service</th>
                    <th className="py-3 px-4 font-semibold">Duration</th>
                    <th className="py-3 px-4 font-semibold text-right">
                      Branch Service Price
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
                      <td className="py-3 px-4 text-[#666666]">
                        {svc.duration} minutes
                      </td>
                      <td className="py-3 px-4 text-right font-semibold">
                        ${Number(svc.price || 0).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Remove Assignment Confirmation Modal */}
      {showRemoveConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-[#E8E5E1] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-lg">
            <h3 className="text-lg font-bold text-[#1C1C1C]">
              Remove Branch Package Assignment?
            </h3>
            <p className="text-sm text-[#666666]">
              Are you sure you want to remove{' '}
              <strong className="text-[#1C1C1C]">"{pkg.name}"</strong> from{' '}
              <strong className="text-[#1C1C1C]">{assignedBranchName}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={removing}
                onClick={() => setShowRemoveConfirm(false)}
                className="px-4 py-2 rounded-xl border border-[#E8E5E1] text-sm font-medium hover:bg-[#F8F4EF] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={removing}
                onClick={handleConfirmRemove}
                className="px-4 py-2 rounded-xl bg-[#DC4545] text-white text-sm font-semibold hover:opacity-90 cursor-pointer"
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
