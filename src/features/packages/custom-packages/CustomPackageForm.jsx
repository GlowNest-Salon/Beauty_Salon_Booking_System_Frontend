import { useEffect, useState } from 'react';
import {
  createCustomPackage,
  getActiveServices,
  getBranches,
  updateCustomPackage,
} from '../../../services/packageService.js';

const MAX_CUSTOM_SERVICES = 10;

export default function CustomPackageForm({
  mode = 'create',
  initialData = null,
  onCancel,
  onSuccess,
}) {
  const isEdit = mode === 'edit' && Boolean(initialData);

  const [name, setName] = useState(initialData?.name || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [branchId, setBranchId] = useState(
    initialData?.branch_id ? String(initialData.branch_id) : ''
  );
  const [selectedServices, setSelectedServices] = useState(
    initialData?.services || []
  );

  const [branches, setBranches] = useState([]);
  const [services, setServices] = useState([]);
  const [serviceSearch, setServiceSearch] = useState('');
  const [loadingOptions, setLoadingOptions] = useState(!isEdit);

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isEdit) return undefined;
    let active = true;

    Promise.all([
      getBranches().catch(() => []),
      getActiveServices().catch(() => []),
    ])
      .then(([branchList, serviceList]) => {
        if (!active) return;
        setBranches(branchList);
        setServices(serviceList);
      })
      .finally(() => {
        if (active) setLoadingOptions(false);
      });

    return () => {
      active = false;
    };
  }, [isEdit]);

  const filteredServices = services.filter((svc) => {
    const keyword = serviceSearch.trim().toLowerCase();
    return !keyword || svc.name.toLowerCase().includes(keyword);
  });

  const totalDuration = selectedServices.reduce(
    (sum, s) => sum + Number(s.duration || 0),
    0
  );
  const estimatedPrice = selectedServices.reduce(
    (sum, s) => sum + Number(s.price || 0),
    0
  );

  const handleToggleService = (svc) => {
    if (isEdit) return;
    const exists = selectedServices.some((item) => item.id === svc.id);
    if (exists) {
      setSelectedServices((prev) => prev.filter((item) => item.id !== svc.id));
      setFieldErrors((prev) => ({ ...prev, services: '' }));
      return;
    }

    if (selectedServices.length >= MAX_CUSTOM_SERVICES) {
      setFieldErrors((prev) => ({
        ...prev,
        services: `You can select up to ${MAX_CUSTOM_SERVICES} services.`,
      }));
      return;
    }

    setSelectedServices((prev) => [...prev, svc]);
    setFieldErrors((prev) => ({ ...prev, services: '' }));
  };

  const handleMoveService = (index, direction) => {
    if (isEdit) return;
    const target = index + direction;
    if (target < 0 || target >= selectedServices.length) return;
    const next = [...selectedServices];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setSelectedServices(next);
  };

  const validateForm = () => {
    const errors = {};
    if (name.trim().length > 150) {
      errors.name = 'Package name must not exceed 150 characters.';
    }
    if (description.length > 255) {
      errors.description = 'Description must not exceed 255 characters.';
    }
    if (!isEdit) {
      if (selectedServices.length < 1) {
        errors.services = 'Please select at least 1 service.';
      } else if (selectedServices.length > MAX_CUSTOM_SERVICES) {
        errors.services = `Maximum ${MAX_CUSTOM_SERVICES} unique services allowed.`;
      }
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
        ? await updateCustomPackage(initialData.id, { name, description })
        : await createCustomPackage({
            name,
            description,
            branch_id: branchId || undefined,
            services: selectedServices,
          });

      onSuccess?.(
        saved,
        isEdit
          ? 'Custom package updated successfully.'
          : 'Custom package created successfully.'
      );
    } catch (err) {
      setSubmitError(err.message || 'Unable to save custom package.');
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
              My Custom Packages &rsaquo; {isEdit ? 'Edit Custom Package' : 'Create Custom Package'}
            </p>
            <h1 className="text-2xl font-bold text-[#1C1C1C] mt-1">
              {isEdit ? 'Edit Custom Package' : 'Create Custom Package'}
            </h1>
            <p className="text-sm text-[#666666] mt-0.5">
              {isEdit
                ? 'Update your custom package name and description.'
                : 'Build your own package by selecting 1 to 10 preferred services.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-[#E8E5E1] text-sm font-medium hover:bg-[#F8F4EF] cursor-pointer self-start sm:self-auto"
          >
            &larr; Back to My Packages
          </button>
        </div>

        {submitError && (
          <div className="bg-red-50 border border-[#DC4545] text-[#DC4545] rounded-xl px-4 py-3 text-sm">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Package Info & Service Selector */}
          <div className="lg:col-span-7 space-y-5">
            <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-bold text-[#1C1C1C]">
                Package Information
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    Package Name <span className="text-xs text-[#666666]">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    maxLength={150}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., My Hair Care Routine"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E5E1] text-sm focus:outline-none focus:border-[#1C1C1C]"
                  />
                  {fieldErrors.name && (
                    <p className="text-xs text-[#DC4545] mt-1">{fieldErrors.name}</p>
                  )}
                </div>

                {!isEdit && (
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Branch <span className="text-xs text-[#666666]">(for price preview)</span>
                    </label>
                    <select
                      disabled={loadingOptions}
                      value={branchId}
                      onChange={(e) => setBranchId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E5E1] text-sm bg-white focus:outline-none focus:border-[#1C1C1C]"
                    >
                      <option value="">Select a branch...</option>
                      {branches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium">
                    Description <span className="text-xs text-[#666666]">(Optional)</span>
                  </label>
                  <span className="text-xs text-[#666666]">
                    {description.length} / 255
                  </span>
                </div>
                <textarea
                  rows={2}
                  maxLength={255}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your personalized beauty routine..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E5E1] text-sm focus:outline-none focus:border-[#1C1C1C]"
                />
                {fieldErrors.description && (
                  <p className="text-xs text-[#DC4545] mt-1">
                    {fieldErrors.description}
                  </p>
                )}
              </div>
            </div>

            {/* Service Selection (Create Mode) or Read-Only Notice (Edit Mode) */}
            {!isEdit ? (
              <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-[#1C1C1C]">
                      Select Services (1&ndash;10)
                    </h2>
                    <p className="text-xs text-[#666666]">
                      Choose your preferred services. Duplicate selection is not allowed.
                    </p>
                  </div>
                  <input
                    type="text"
                    value={serviceSearch}
                    onChange={(e) => setServiceSearch(e.target.value)}
                    placeholder="Search services..."
                    className="px-3 py-1.5 rounded-xl border border-[#E8E5E1] text-xs focus:outline-none focus:border-[#1C1C1C]"
                  />
                </div>

                {fieldErrors.services && (
                  <p className="text-xs text-[#DC4545]">{fieldErrors.services}</p>
                )}

                {loadingOptions ? (
                  <div className="p-8 text-center text-sm text-[#666666]">
                    Loading services...
                  </div>
                ) : filteredServices.length === 0 ? (
                  <div className="p-8 text-center text-sm text-[#666666]">
                    No services found.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pr-1">
                    {filteredServices.map((svc) => {
                      const isSelected = selectedServices.some(
                        (item) => item.id === svc.id
                      );
                      return (
                        <button
                          key={svc.id}
                          type="button"
                          onClick={() => handleToggleService(svc)}
                          className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-[#1C1C1C] bg-[#F1E7DC]'
                              : 'border-[#E8E5E1] bg-white hover:bg-[#F8F4EF]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold text-[#1C1C1C]">
                              {svc.name}
                            </p>
                            <span
                              className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] shrink-0 ${
                                isSelected
                                  ? 'bg-[#1C1C1C] border-[#1C1C1C] text-white'
                                  : 'border-[#E8E5E1]'
                              }`}
                            >
                              {isSelected ? '✓' : ''}
                            </span>
                          </div>
                          <p className="text-xs text-[#666666] mt-1">
                            {svc.duration} min &bull; ${Number(svc.price || 0).toFixed(2)}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-[#F1E7DC] border border-[#D8BFA5] rounded-2xl p-4 text-xs text-[#1C1C1C]">
                <strong>Services Locked (Read-only):</strong> Selected services and
                their order cannot be modified after creation. Only Package Name and
                Description can be updated.
              </div>
            )}
          </div>

          {/* Right Column: Selected Services & Estimate Summary */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#1C1C1C]">
                  Selected Services ({selectedServices.length})
                </h2>
                <span className="text-xs text-[#666666]">Fixed Sequence</span>
              </div>

              {selectedServices.length === 0 ? (
                <div className="p-8 text-center rounded-xl border border-dashed border-[#E8E5E1] text-sm text-[#666666]">
                  No services selected yet.
                </div>
              ) : (
                <div className="divide-y divide-[#E8E5E1] border border-[#E8E5E1] rounded-xl overflow-hidden">
                  {selectedServices.map((svc, idx) => (
                    <div
                      key={svc.id || idx}
                      className="px-3.5 py-2.5 flex items-center justify-between gap-2 bg-white text-sm"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="w-6 h-6 rounded-full bg-[#F1E7DC] text-xs font-bold flex items-center justify-center shrink-0">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="font-semibold text-[#1C1C1C]">{svc.name}</p>
                          <p className="text-xs text-[#666666]">
                            {svc.duration} min &bull; ${Number(svc.price || 0).toFixed(2)}
                          </p>
                        </div>
                      </div>

                      {!isEdit && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveService(idx, -1)}
                            className="px-2 py-1 rounded border border-[#E8E5E1] text-xs disabled:opacity-30 cursor-pointer"
                          >
                            &uarr;
                          </button>
                          <button
                            type="button"
                            disabled={idx === selectedServices.length - 1}
                            onClick={() => handleMoveService(idx, 1)}
                            className="px-2 py-1 rounded border border-[#E8E5E1] text-xs disabled:opacity-30 cursor-pointer"
                          >
                            &darr;
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleService(svc)}
                            className="px-2 py-1 rounded border border-red-200 text-xs text-[#DC4545] cursor-pointer"
                          >
                            &times;
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Estimate Summary */}
              <div className="bg-[#F8F4EF] border border-[#E8E5E1] rounded-xl p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#666666]">Total Services</span>
                  <span className="font-semibold">{selectedServices.length} Services</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#666666]">Estimated Duration</span>
                  <span className="font-semibold">&approx; {totalDuration} minutes</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E8E5E1]">
                  <span className="font-semibold">Estimated Total Price</span>
                  <span className="text-lg font-bold text-[#1C1C1C]">
                    ${estimatedPrice.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={onCancel}
                  className="px-4 py-2.5 rounded-xl border border-[#E8E5E1] text-sm font-medium hover:bg-[#F8F4EF] cursor-pointer"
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
                      : 'Save Custom Package'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
