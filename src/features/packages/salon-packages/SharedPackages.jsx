import { useEffect, useState } from 'react';
import {
  getBranches,
  getSharedPackages,
} from '../../../services/packageService.js';
import SalonPackageDetails from './SalonPackageDetails.jsx';

export default function SharedPackages({
  currentBranchId = 1,
  canAdopt = true,
  onAdoptPackage,
}) {
  const [packages, setPackages] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const [search, setSearch] = useState('');
  const [ownerBranchId, setOwnerBranchId] = useState('all');
  const [status, setStatus] = useState('all');
  const [selectedPackage, setSelectedPackage] = useState(null);

  useEffect(() => {
    let active = true;
    getBranches()
      .then((list) => {
        if (active) {
          setBranches(list.filter((b) => b.id !== currentBranchId));
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [currentBranchId]);

  useEffect(() => {
    let active = true;
    getSharedPackages({ currentBranchId, search, ownerBranchId, status })
      .then((data) => {
        if (active) {
          setPackages(data);
          setError('');
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load shared packages.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [currentBranchId, search, ownerBranchId, status]);

  const handleReset = () => {
    setSearch('');
    setOwnerBranchId('all');
    setStatus('all');
  };

  // FRD 5.1.7: View Details is read-only (no Edit/Delete for shared packages)
  if (selectedPackage) {
    return (
      <SalonPackageDetails
        pkg={selectedPackage}
        canUpdate={false}
        canDelete={false}
        onBack={() => setSelectedPackage(null)}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F4EF] text-[#1C1C1C] p-6">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Header */}
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#666666] font-semibold">
              Salon Packages &rsaquo; Shared Packages
            </p>
            <h1 className="text-2xl font-bold text-[#1C1C1C] mt-1">
              Shared Packages
            </h1>
            <p className="text-sm text-[#666666] mt-0.5">
              Browse salon packages shared by other branches and adopt them to your branch.
            </p>
          </div>
          <span className="text-xs px-3 py-1.5 rounded-xl bg-[#F1E7DC] border border-[#D8BFA5] font-medium self-start sm:self-auto">
            External Shared Packages Only
          </span>
        </div>

        {/* Feedback Banner */}
        {feedback.message && (
          <div className="rounded-xl px-4 py-3 text-sm border bg-emerald-50 border-[#2E9D58] text-[#2E9D58] flex items-center justify-between">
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
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search shared packages..."
            className="px-3.5 py-2 rounded-xl border border-[#E8E5E1] text-sm focus:outline-none focus:border-[#1C1C1C]"
          />

          <select
            value={ownerBranchId}
            onChange={(e) => setOwnerBranchId(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#E8E5E1] text-sm bg-white focus:outline-none focus:border-[#1C1C1C]"
          >
            <option value="all">All Owner Branches</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-[#E8E5E1] text-sm bg-white focus:outline-none focus:border-[#1C1C1C]"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 rounded-xl border border-[#E8E5E1] text-sm text-[#666666] hover:bg-[#F8F4EF] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>

        {/* Table Card */}
        <div className="bg-white border border-[#E8E5E1] rounded-2xl overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-sm text-[#666666]">
              Loading shared packages...
            </div>
          ) : error ? (
            <div className="p-12 text-center text-sm text-[#DC4545]">{error}</div>
          ) : packages.length === 0 ? (
            <div className="p-12 text-center space-y-1">
              <p className="text-base font-semibold text-[#1C1C1C]">
                No shared packages available
              </p>
              <p className="text-sm text-[#666666]">
                Other branches have not shared any matching packages yet.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F8F4EF] border-b border-[#E8E5E1] text-xs uppercase text-[#666666]">
                    <th className="py-3.5 px-4 font-semibold">#</th>
                    <th className="py-3.5 px-4 font-semibold">Package Name</th>
                    <th className="py-3.5 px-4 font-semibold">Owner Branch</th>
                    <th className="py-3.5 px-4 font-semibold">Services</th>
                    <th className="py-3.5 px-4 font-semibold">Sequence</th>
                    <th className="py-3.5 px-4 font-semibold">Status</th>
                    <th className="py-3.5 px-4 font-semibold text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8E5E1] text-sm">
                  {packages.map((pkg, idx) => (
                    <tr key={pkg.id} className="hover:bg-[#F8F4EF]/50 transition-colors">
                      <td className="py-3.5 px-4 text-[#666666]">{idx + 1}</td>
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
                            <span className="inline-block text-[11px] px-2 py-0.5 rounded-full bg-[#F1E7DC] text-[#1C1C1C] font-medium mt-0.5">
                              Shared
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#1C1C1C]">
                        {pkg.owner_branch_name}
                      </td>
                      <td className="py-3.5 px-4 text-[#1C1C1C]">
                        {pkg.services_count} Services ({pkg.total_duration} min)
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-[#F1E7DC] text-[#1C1C1C] capitalize">
                          {pkg.sequence_type} Sequence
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
                      <td className="py-3.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedPackage(pkg)}
                            className="px-3 py-1.5 rounded-lg border border-[#E8E5E1] text-xs font-medium text-[#1C1C1C] hover:bg-[#F1E7DC] cursor-pointer"
                          >
                            View Details
                          </button>
                          {canAdopt && (
                            <button
                              type="button"
                              disabled={!pkg.is_active}
                              onClick={() =>
                                onAdoptPackage
                                  ? onAdoptPackage(pkg)
                                  : setFeedback({
                                      type: 'success',
                                      message: `"${pkg.name}" selected for Branch Assignment (Sub-issue 02).`,
                                    })
                              }
                              title={
                                pkg.is_active
                                  ? 'Assign this shared package to your branch'
                                  : 'Only active packages can be adopted'
                              }
                              className="px-3 py-1.5 rounded-lg bg-[#1C1C1C] text-white text-xs font-semibold hover:bg-[#D8BFA5] hover:text-[#1C1C1C] disabled:opacity-40 transition-colors cursor-pointer"
                            >
                              + Adopt Package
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
        </div>
      </div>
    </div>
  );
}
