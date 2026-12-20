import { useEffect, useState } from 'react';
import {
  assignBranchPackage,
  getBranches,
  getSalonPackages,
  getSharedPackages,
  updateBranchPackage,
} from '../../../services/packageService.js';

export default function BranchPackageForm({
  mode = 'create',
  initialData = null,
  onCancel,
  onSuccess,
}) {
  const isEdit = mode === 'edit' && Boolean(initialData);
  const initialPkg = initialData?.salon_package || initialData;

  const [branches, setBranches] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(!isEdit);

  const [branchId, setBranchId] = useState(
    initialData?.branch_id ? String(initialData.branch_id) : ''
  );
  const [packageSource, setPackageSource] = useState('all');
  const [salonPackageId, setSalonPackageId] = useState(
    initialData?.salon_package_id ? String(initialData.salon_package_id) : ''
  );
  const [price, setPrice] = useState(
    isEdit && initialData?.price !== undefined ? String(initialData.price) : ''
  );
  // FRD Figure 5.8: Assignments are created as unavailable by default
  const [isAvailable, setIsAvailable] = useState(
    isEdit ? Boolean(initialData?.is_available) : false
  );

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isEdit) return undefined;
    let active = true;

    Promise.all([
      getBranches().catch(() => []),
      getSalonPackages().catch(() => []),
      getSharedPackages().catch(() => []),
    ])
      .then(([branchList, ownedList, sharedList]) => {
        if (!active) return;
        setBranches(branchList);

        const merged = [...ownedList];
        sharedList.forEach((shared) => {
          if (!merged.some((item) => item.id === shared.id)) {
            merged.push(shared);
          }
        });
        setPackages(merged);
      })
      .finally(() => {
        if (active) setLoadingOptions(false);
      });

    return () => {
      active = false;
    };
  }, [isEdit]);

  const filteredPackages = packages.filter((pkg) => {
    if (packageSource === 'all' || !branchId) return true;
    const isOwned = String(pkg.owner_branch_id) === String(branchId);
    return packageSource === 'owned' ? isOwned : !isOwned;
  });

  const selectedPackage = isEdit
    ? initialPkg
    : packages.find((pkg) => String(pkg.id) === String(salonPackageId)) || null;

  const services = selectedPackage?.services || [];
  const totalServicePrice =
    Number(selectedPackage?.price_preview) ||
    services.reduce((sum, s) => sum + Number(s.price || 0), 0);
  const totalDuration =
    Number(selectedPackage?.total_duration) ||
    services.reduce((sum, s) => sum + Number(s.duration || 0), 0);

  const numericPrice = Number(price);
  const hasValidPrice = price !== '' && !Number.isNaN(numericPrice) && numericPrice > 0;
  const savings =
    hasValidPrice && totalServicePrice > numericPrice
      ? totalServicePrice - numericPrice
      : 0;
  const savingsPercent =
    savings > 0 && totalServicePrice > 0
      ? ((savings / totalServicePrice) * 100).toFixed(1)
      : '0';

  const validateForm = () => {
    const errors = {};

    if (!isEdit) {
      if (!branchId) errors.branchId = 'Please select an authorized branch.';
      if (!salonPackageId) errors.salonPackageId = 'Please select a salon package.';
    }

    if (price === '' || Number.isNaN(numericPrice) || numericPrice <= 0) {
      errors.price = 'Selling price must be greater than 0.';
    } else if (
      isAvailable &&
      totalServicePrice > 0 &&
      numericPrice >= totalServicePrice
    ) {
      errors.price =
        'When enabling availability, selling price must be lower than total service price.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setSubmitting(true);
    setSubmitError('');

    try {
      const saved = isEdit
        ? await updateBranchPackage(initialData.id, {
            price: numericPrice,
            is_available: isAvailable,
          })
        : await assignBranchPackage({
            branch_id: Number(branchId),
            salon_package_id: Number(salonPackageId),
            price: numericPrice,
            is_available: isAvailable,
          });

      onSuccess?.(
        saved,
        isEdit
          ? 'Branch package updated successfully.'
          : 'Salon package assigned to branch successfully.'
      );
    } catch (err) {
      setSubmitError(err.message || 'Unable to save branch package.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F4EF] text-[#1C1C1C] p-6">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Header */}
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#666666] font-semibold">
              Branch Packages &rsaquo; {isEdit ? 'Update Branch Package' : 'Assign Package to Branch'}
            </p>
            <h1 className="text-2xl font-bold text-[#1C1C1C] mt-1">
              {isEdit ? 'Update Branch Package' : 'Assign Package to Branch'}
            </h1>
            <p className="text-sm text-[#666666] mt-0.5">
              {isEdit
                ? 'Update the selling price and availability for this branch assignment.'
                : 'Assign an owned or shared salon package to an authorized branch and configure its selling price.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-[#E8E5E1] text-sm font-medium hover:bg-[#F8F4EF] cursor-pointer self-start sm:self-auto"
          >
            &larr; Back to List
          </button>
        </div>

        {submitError && (
          <div className="bg-red-50 border border-[#DC4545] text-[#DC4545] rounded-xl px-4 py-3 text-sm">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Assignment & Price Configuration */}
          <div className="lg:col-span-6 space-y-5">
            {!isEdit && (
              <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 space-y-4">
                <h2 className="text-base font-bold text-[#1C1C1C]">
                  Assignment Settings
                </h2>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Branch <span className="text-[#DC4545]">*</span>
                  </label>
                  <select
                    disabled={loadingOptions}
                    value={branchId}
                    onChange={(e) => {
                      setBranchId(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, branchId: '' }));
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E5E1] text-sm bg-white focus:outline-none focus:border-[#1C1C1C]"
                  >
                    <option value="">
                      {loadingOptions ? 'Loading branches...' : 'Select an authorized branch...'}
                    </option>
                    {branches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  {fieldErrors.branchId && (
                    <p className="text-xs text-[#DC4545] mt-1">
                      {fieldErrors.branchId}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Package Source Filter
                  </label>
                  <div className="flex gap-2">
                    {['all', 'owned', 'shared'].map((src) => (
                      <button
                        key={src}
                        type="button"
                        onClick={() => setPackageSource(src)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize cursor-pointer border ${
                          packageSource === src
                            ? 'bg-[#1C1C1C] text-white border-[#1C1C1C]'
                            : 'bg-[#F8F4EF] text-[#666666] border-[#E8E5E1]'
                        }`}
                      >
                        {src}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    Salon Package <span className="text-[#DC4545]">*</span>
                  </label>
                  <select
                    disabled={loadingOptions}
                    value={salonPackageId}
                    onChange={(e) => {
                      setSalonPackageId(e.target.value);
                      setFieldErrors((prev) => ({ ...prev, salonPackageId: '' }));
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E5E1] text-sm bg-white focus:outline-none focus:border-[#1C1C1C]"
                  >
                    <option value="">
                      {loadingOptions ? 'Loading packages...' : 'Select a salon package...'}
                    </option>
                    {filteredPackages.map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.name} ({pkg.owner_branch?.name || pkg.owner_branch_name || 'Branch'})
                      </option>
                    ))}
                  </select>
                  {fieldErrors.salonPackageId && (
                    <p className="text-xs text-[#DC4545] mt-1">
                      {fieldErrors.salonPackageId}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Price Configuration */}
            <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-bold text-[#1C1C1C]">
                Price Configuration
              </h2>

              <div className="flex justify-between items-center p-3 rounded-xl bg-[#F8F4EF] border border-[#E8E5E1] text-sm">
                <span className="text-[#666666]">Total Service Price</span>
                <span className="font-bold text-[#1C1C1C]">
                  ${totalServicePrice.toFixed(2)}
                </span>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Selling Price (Branch) <span className="text-[#DC4545]">*</span>
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    if (fieldErrors.price) {
                      setFieldErrors((prev) => ({ ...prev, price: '' }));
                    }
                  }}
                  placeholder="0.00"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none ${
                    fieldErrors.price
                      ? 'border-[#DC4545]'
                      : 'border-[#E8E5E1] focus:border-[#1C1C1C]'
                  }`}
                />
                {fieldErrors.price && (
                  <p className="text-xs text-[#DC4545] mt-1">{fieldErrors.price}</p>
                )}
              </div>

              {savings > 0 && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-[#2E9D58]/40 text-xs text-[#2E9D58] flex items-center justify-between">
                  <span>Customer Savings</span>
                  <strong>
                    ${savings.toFixed(2)} (Save {savingsPercent}%)
                  </strong>
                </div>
              )}
            </div>

            {/* Branch Availability */}
            <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-bold text-[#1C1C1C]">
                Branch Availability
              </h2>

              <div className="flex items-center justify-between p-3 rounded-xl border border-[#E8E5E1]">
                <div>
                  <p className="text-sm font-semibold">Availability</p>
                  <p className="text-xs text-[#666666]">
                    {isEdit
                      ? 'Changes apply only to this branch assignment.'
                      : 'Assignments are created as unavailable by default.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAvailable((prev) => !prev)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                    isAvailable
                      ? 'bg-[#2E9D58] text-white'
                      : 'bg-[#E8E5E1] text-[#666666]'
                  }`}
                >
                  {isAvailable ? 'Available' : 'Unavailable'}
                </button>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={onCancel}
                  className="px-5 py-2.5 rounded-xl border border-[#E8E5E1] text-sm font-medium hover:bg-[#F8F4EF] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-[#1C1C1C] text-white text-sm font-semibold hover:bg-[#D8BFA5] hover:text-[#1C1C1C] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {submitting
                    ? 'Saving...'
                    : isEdit
                      ? 'Save Changes'
                      : '+ Assign Package'}
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Read-Only Original Package Information */}
          <div className="lg:col-span-6 space-y-5">
            <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-bold text-[#1C1C1C]">
                Package Information (Read-only)
              </h2>

              {!selectedPackage ? (
                <div className="p-8 text-center rounded-xl border border-dashed border-[#E8E5E1] text-sm text-[#666666]">
                  Select a salon package to preview its details and included services.
                </div>
              ) : (
                <>
                  <div className="flex gap-4 items-center">
                    <div className="w-24 h-16 rounded-xl bg-[#F1E7DC] border border-[#E8E5E1] flex items-center justify-center text-xs text-[#666666] overflow-hidden shrink-0">
                      {selectedPackage.image ? (
                        <img
                          src={selectedPackage.image}
                          alt={selectedPackage.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        'IMG'
                      )}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-[#1C1C1C]">
                        {selectedPackage.name}
                      </h3>
                      <p className="text-xs text-[#666666] mt-0.5">
                        Owner Branch:{' '}
                        {selectedPackage.owner_branch?.name ||
                          selectedPackage.owner_branch_name ||
                          '-'}
                      </p>
                      <p className="text-xs text-[#666666]">
                        Sequence: {selectedPackage.sequence_type || 'fixed'}
                      </p>
                    </div>
                  </div>

                  <div className="border-t border-[#E8E5E1] pt-3">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-semibold">
                        Included Services ({services.length})
                      </span>
                      <span className="text-xs text-[#666666]">
                        Total Duration: {totalDuration} min
                      </span>
                    </div>

                    {services.length === 0 ? (
                      <p className="text-xs text-[#666666]">
                        Service details will appear here once loaded from backend.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#E8E5E1] border border-[#E8E5E1] rounded-xl overflow-hidden text-xs">
                        {services.map((svc, idx) => (
                          <div
                            key={svc.id || idx}
                            className="px-3.5 py-2.5 flex items-center justify-between bg-[#F8F4EF]/40"
                          >
                            <span>
                              <strong>{idx + 1}.</strong> {svc.name} (
                              {svc.duration} min)
                            </span>
                            <span className="font-semibold">
                              ${Number(svc.price || 0).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
