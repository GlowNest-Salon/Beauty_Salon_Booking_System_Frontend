import { useEffect, useState } from 'react';
import {
  createSalonPackage,
  getActiveServices,
  updateSalonPackage,
} from '../../../services/packageService.js';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

export default function SalonPackageForm({
  mode = 'create',
  initialData = null,
  ownerBranch = { id: 1, name: 'BKK Branch (Main)' },
  onCancel,
  onSuccess,
}) {
  const isEdit = mode === 'edit' && Boolean(initialData);
  const isServicesLocked = isEdit && Boolean(initialData?.has_external_assignments);

  const [name, setName] = useState(initialData?.name || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [imagePreview, setImagePreview] = useState(initialData?.image || null);
  const [imageFile, setImageFile] = useState(null);
  const [selectedServices, setSelectedServices] = useState(
    initialData?.services || []
  );
  const [isActive, setIsActive] = useState(
    isEdit ? Boolean(initialData?.is_active) : false
  );
  const [isShareable, setIsShareable] = useState(
    isEdit ? Boolean(initialData?.is_shareable) : false
  );

  const [availableServices, setAvailableServices] = useState([]);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Confirmation dialogs (FRD Figure 5.4(b) & 5.5(c))
  const [showUpdateConfirm, setShowUpdateConfirm] = useState(false);
  const [showDisableShareConfirm, setShowDisableShareConfirm] = useState(false);

  useEffect(() => {
    let active = true;
    getActiveServices()
      .then((list) => {
        if (active) setAvailableServices(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const totalDuration = selectedServices.reduce(
    (sum, s) => sum + Number(s.duration || 0),
    0
  );
  const pricePreview = selectedServices.reduce(
    (sum, s) => sum + Number(s.price || 0),
    0
  );

  const unselectedServices = availableServices.filter(
    (svc) => !selectedServices.some((selected) => selected.id === svc.id)
  );

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setFieldErrors((prev) => ({
        ...prev,
        image: 'Unsupported format. Please upload JPG, JPEG, PNG, or WebP.',
      }));
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setFieldErrors((prev) => ({
        ...prev,
        image: 'Image size must not exceed 2 MB.',
      }));
      return;
    }

    setFieldErrors((prev) => ({ ...prev, image: '' }));
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddService = () => {
    if (!selectedServiceId || isServicesLocked) return;
    const service = availableServices.find(
      (s) => String(s.id) === String(selectedServiceId)
    );
    if (!service) return;

    // Prevent duplicate service selection (FRD 5.1.2 / 6.3)
    if (selectedServices.some((s) => s.id === service.id)) {
      return;
    }

    setSelectedServices((prev) => [...prev, service]);
    setSelectedServiceId('');
    setFieldErrors((prev) => ({ ...prev, services: '' }));
  };

  const handleRemoveService = (serviceId) => {
    if (isServicesLocked) return;
    setSelectedServices((prev) => prev.filter((s) => s.id !== serviceId));
  };

  const handleMoveService = (index, direction) => {
    if (isServicesLocked) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= selectedServices.length) return;

    const updated = [...selectedServices];
    const [moved] = updated.splice(index, 1);
    updated.splice(targetIndex, 0, moved);
    setSelectedServices(updated);
  };

  const handleToggleShareable = () => {
    // FRD 5.1.6: Show confirmation dialog before disabling sharing on existing shareable package
    if (isEdit && initialData?.is_shareable && isShareable) {
      setShowDisableShareConfirm(true);
      return;
    }
    setIsShareable((prev) => !prev);
  };

  const validateForm = () => {
    const errors = {};
    const trimmedName = name.trim();

    if (!trimmedName) {
      errors.name = 'Package name is required.';
    } else if (trimmedName.length > 150) {
      errors.name = 'Package name must not exceed 150 characters.';
    }

    if (description.length > 255) {
      errors.description = 'Description must not exceed 255 characters.';
    }

    if (selectedServices.length < 2) {
      errors.services = 'Please select at least 2 distinct services.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const performSave = async () => {
    setSubmitting(true);
    setSubmitError('');

    try {
      const payload = {
        name,
        description,
        image: imagePreview,
        imageFile,
        owner_branch_id: initialData?.owner_branch_id || ownerBranch.id,
        services: selectedServices,
        is_active: isActive,
        is_shareable: isShareable,
      };

      const saved = isEdit
        ? await updateSalonPackage(initialData.id, payload)
        : await createSalonPackage(payload);

      setShowUpdateConfirm(false);
      onSuccess?.(
        saved,
        isEdit
          ? 'Salon package updated successfully.'
          : 'Salon package created successfully as Draft (Inactive).'
      );
    } catch (err) {
      setSubmitError(err.message || 'Unable to save package. Please try again.');
      setShowUpdateConfirm(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (isEdit) {
      setShowUpdateConfirm(true);
    } else {
      performSave();
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F4EF] text-[#1C1C1C] p-6">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Header */}
        <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#666666] font-semibold">
              Salon Packages &rsaquo; {isEdit ? 'Update Package' : 'Create Package'}
            </p>
            <h1 className="text-2xl font-bold text-[#1C1C1C] mt-1">
              {isEdit ? 'Update Salon Package' : 'Create Salon Package'}
            </h1>
            <p className="text-sm text-[#666666] mt-0.5">
              {isEdit
                ? 'Update package information, services, and publishing settings.'
                : 'Add a new predefined salon package with services and sequence.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 rounded-xl border border-[#E8E5E1] text-sm font-medium text-[#1C1C1C] hover:bg-[#F8F4EF] cursor-pointer self-start sm:self-auto"
          >
            &larr; Back to List
          </button>
        </div>

        {/* Submit Error */}
        {submitError && (
          <div className="bg-red-50 border border-[#DC4545] text-[#DC4545] rounded-xl px-4 py-3 text-sm">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left Column: Package Information */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-bold text-[#1C1C1C]">
                Package Information
              </h2>

              {/* Package Name */}
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-1">
                  Package Name <span className="text-[#DC4545]">*</span>
                </label>
                <input
                  type="text"
                  maxLength={150}
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) {
                      setFieldErrors((prev) => ({ ...prev, name: '' }));
                    }
                  }}
                  placeholder="e.g., Hair Care Package"
                  className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none ${
                    fieldErrors.name
                      ? 'border-[#DC4545]'
                      : 'border-[#E8E5E1] focus:border-[#1C1C1C]'
                  }`}
                />
                {fieldErrors.name && (
                  <p className="text-xs text-[#DC4545] mt-1">{fieldErrors.name}</p>
                )}
              </div>

              {/* Description */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-[#1C1C1C]">
                    Description
                  </label>
                  <span className="text-xs text-[#666666]">
                    {description.length} / 255
                  </span>
                </div>
                <textarea
                  rows={3}
                  maxLength={255}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Short description of included services..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E8E5E1] text-sm focus:outline-none focus:border-[#1C1C1C]"
                />
                {fieldErrors.description && (
                  <p className="text-xs text-[#DC4545] mt-1">
                    {fieldErrors.description}
                  </p>
                )}
              </div>

              {/* Package Image Upload & Preview */}
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-1">
                  Package Image
                </label>
                <div className="flex items-center gap-4">
                  <div className="w-28 h-16 rounded-xl bg-[#F1E7DC] border border-[#E8E5E1] overflow-hidden flex items-center justify-center text-xs text-[#666666] shrink-0">
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Package preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      '16:9 Preview'
                    )}
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <label className="inline-block px-3 py-1.5 rounded-lg border border-[#E8E5E1] text-xs font-medium text-[#1C1C1C] hover:bg-[#F8F4EF] cursor-pointer">
                      {imagePreview ? 'Replace Image' : 'Upload Image'}
                      <input
                        type="file"
                        accept=".jpg,.jpeg,.png,.webp"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </label>
                    {imagePreview && (
                      <button
                        type="button"
                        onClick={() => setImagePreview(null)}
                        className="ml-2 text-xs text-[#DC4545] hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                    <p className="text-xs text-[#666666]">
                      JPG, JPEG, PNG, WebP (Max 2 MB)
                    </p>
                  </div>
                </div>
                {fieldErrors.image && (
                  <p className="text-xs text-[#DC4545] mt-1">{fieldErrors.image}</p>
                )}
              </div>

              {/* Owner Branch (Read-only) */}
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-1">
                  Owner Branch
                </label>
                <div className="px-3.5 py-2.5 rounded-xl bg-[#F8F4EF] border border-[#E8E5E1] text-sm text-[#666666]">
                  {initialData?.owner_branch_name || ownerBranch.name}
                </div>
              </div>

              {/* Sequence Type (Fixed only, Flexible disabled Coming Soon) */}
              <div>
                <label className="block text-sm font-medium text-[#1C1C1C] mb-2">
                  Sequence Type <span className="text-[#DC4545]">*</span>
                </label>
                <div className="space-y-2">
                  <label className="flex items-start gap-2.5 p-3 rounded-xl border border-[#1C1C1C] bg-[#F8F4EF] cursor-pointer">
                    <input
                      type="radio"
                      name="sequence_type"
                      checked
                      readOnly
                      className="mt-0.5 accent-[#1C1C1C]"
                    />
                    <div>
                      <p className="text-sm font-semibold text-[#1C1C1C]">
                        Fixed Sequence
                      </p>
                      <p className="text-xs text-[#666666]">
                        Services will be performed in the order you set (1 &rarr; 2 &rarr; 3).
                      </p>
                    </div>
                  </label>

                  <div className="flex items-start gap-2.5 p-3 rounded-xl border border-[#E8E5E1] bg-stone-50 opacity-60 cursor-not-allowed">
                    <input
                      type="radio"
                      name="sequence_type"
                      disabled
                      className="mt-0.5"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-[#666666]">
                          Flexible Sequence
                        </p>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E8E5E1] text-[#666666] font-semibold">
                          Coming Soon
                        </span>
                      </div>
                      <p className="text-xs text-[#666666]">
                        Only Fixed Sequence is available in the current version.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Included Services & Publishing */}
          <div className="lg:col-span-7 space-y-5">
            {/* Included Services */}
            <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#1C1C1C]">
                    Included Services <span className="text-[#DC4545]">*</span>
                  </h2>
                  <p className="text-xs text-[#666666]">
                    Select at least 2 distinct services and arrange their order.
                  </p>
                </div>
              </div>

              {/* Lock Warning when external branch adopted (FRD 5.1.4) */}
              {isServicesLocked && (
                <div className="bg-amber-50 border border-[#E99A32] text-[#1C1C1C] rounded-xl p-3 text-xs">
                  <strong>Services &amp; Sequence Locked:</strong> This package has been adopted by other branches, so you cannot add, remove, or reorder services.
                </div>
              )}

              {/* Service Selector */}
              {!isServicesLocked && (
                <div className="flex gap-2">
                  <select
                    value={selectedServiceId}
                    onChange={(e) => setSelectedServiceId(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#E8E5E1] text-sm bg-white focus:outline-none focus:border-[#1C1C1C]"
                  >
                    <option value="">Select a service to add...</option>
                    {unselectedServices.map((svc) => (
                      <option key={svc.id} value={svc.id}>
                        {svc.name} ({svc.duration} min &bull; ${svc.price.toFixed(2)})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={!selectedServiceId}
                    onClick={handleAddService}
                    className="px-4 py-2.5 rounded-xl bg-[#1C1C1C] text-white text-sm font-semibold hover:bg-[#D8BFA5] hover:text-[#1C1C1C] disabled:opacity-40 transition-colors cursor-pointer"
                  >
                    + Add Service
                  </button>
                </div>
              )}

              {fieldErrors.services && (
                <p className="text-xs text-[#DC4545]">{fieldErrors.services}</p>
              )}

              {/* Selected Services List */}
              {selectedServices.length === 0 ? (
                <div className="p-8 text-center rounded-xl border border-dashed border-[#E8E5E1] text-sm text-[#666666]">
                  No services added yet. Please add at least 2 services.
                </div>
              ) : (
                <div className="divide-y divide-[#E8E5E1] border border-[#E8E5E1] rounded-xl overflow-hidden">
                  {selectedServices.map((svc, idx) => (
                    <div
                      key={svc.id}
                      className="px-4 py-3 flex items-center justify-between gap-3 bg-white"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-6 h-6 rounded-full bg-[#F1E7DC] text-[#1C1C1C] text-xs font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-[#1C1C1C]">
                            {svc.name}
                          </p>
                          <p className="text-xs text-[#666666]">
                            {svc.category_name} &bull; {svc.duration} min &bull; $
                            {svc.price.toFixed(2)}
                          </p>
                        </div>
                      </div>

                      {!isServicesLocked && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveService(idx, -1)}
                            title="Move Up"
                            className="px-2 py-1 rounded-lg border border-[#E8E5E1] text-xs disabled:opacity-30 hover:bg-[#F8F4EF] cursor-pointer"
                          >
                            &uarr;
                          </button>
                          <button
                            type="button"
                            disabled={idx === selectedServices.length - 1}
                            onClick={() => handleMoveService(idx, 1)}
                            title="Move Down"
                            className="px-2 py-1 rounded-lg border border-[#E8E5E1] text-xs disabled:opacity-30 hover:bg-[#F8F4EF] cursor-pointer"
                          >
                            &darr;
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemoveService(svc.id)}
                            title="Remove Service"
                            className="px-2 py-1 rounded-lg border border-red-200 text-xs text-[#DC4545] hover:bg-red-50 cursor-pointer ml-1"
                          >
                            Remove
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Price Preview & Total Duration */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-[#F8F4EF] border border-[#E8E5E1] rounded-xl p-4">
                <div>
                  <p className="text-xs text-[#666666]">
                    Price Preview (Reference Only)
                  </p>
                  <p className="text-xl font-bold text-[#1C1C1C] mt-0.5">
                    ${pricePreview.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#666666]">Estimated Total Duration</p>
                  <p className="text-xl font-bold text-[#1C1C1C] mt-0.5">
                    {totalDuration} minutes
                  </p>
                </div>
              </div>
            </div>

            {/* Publishing Information */}
            <div className="bg-white border border-[#E8E5E1] rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-bold text-[#1C1C1C]">
                Publishing &amp; Sharing
              </h2>

              {/* Active Status */}
              <div className="flex items-center justify-between p-3 rounded-xl border border-[#E8E5E1]">
                <div>
                  <p className="text-sm font-semibold text-[#1C1C1C]">
                    Package Status
                  </p>
                  <p className="text-xs text-[#666666]">
                    {isEdit
                      ? 'Control overall package active status.'
                      : 'Automatically set to Inactive (Draft) during creation.'}
                  </p>
                </div>
                {isEdit ? (
                  <button
                    type="button"
                    onClick={() => setIsActive((prev) => !prev)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[#2E9D58] text-white'
                        : 'bg-[#E8E5E1] text-[#666666]'
                    }`}
                  >
                    {isActive ? 'Active' : 'Inactive'}
                  </button>
                ) : (
                  <span className="px-3 py-1.5 rounded-full text-xs font-semibold bg-[#F8F4EF] border border-[#E8E5E1] text-[#666666]">
                    Inactive (Draft)
                  </span>
                )}
              </div>

              {/* Sharing Status */}
              <div className="flex items-center justify-between p-3 rounded-xl border border-[#E8E5E1]">
                <div>
                  <p className="text-sm font-semibold text-[#1C1C1C]">
                    Sharing Status
                  </p>
                  <p className="text-xs text-[#666666]">
                    Allow other branches to adopt this package.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleToggleShareable}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                    isShareable
                      ? 'bg-[#E99A32] text-white'
                      : 'bg-[#E8E5E1] text-[#666666]'
                  }`}
                >
                  {isShareable ? 'Shareable' : 'Not Shareable'}
                </button>
              </div>

              {/* Form Actions */}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={onCancel}
                  className="px-5 py-2.5 rounded-xl border border-[#E8E5E1] text-sm font-medium text-[#1C1C1C] hover:bg-[#F8F4EF] cursor-pointer"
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
                      : 'Save Draft'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>

      {/* Update Confirmation Dialog (FRD Figure 5.4(b)) */}
      {showUpdateConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-[#E8E5E1] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-lg">
            <h3 className="text-lg font-bold text-[#1C1C1C]">
              Update Salon Package?
            </h3>
            <p className="text-sm text-[#666666]">
              Are you sure you want to update{' '}
              <strong className="text-[#1C1C1C]">"{name}"</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowUpdateConfirm(false)}
                className="px-4 py-2 rounded-xl border border-[#E8E5E1] text-sm font-medium hover:bg-[#F8F4EF] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={performSave}
                className="px-4 py-2 rounded-xl bg-[#1C1C1C] text-white text-sm font-semibold hover:bg-[#D8BFA5] hover:text-[#1C1C1C] cursor-pointer"
              >
                {submitting ? 'Updating...' : 'Update'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Disable Sharing Confirmation Dialog (FRD Figure 5.5(c)) */}
      {showDisableShareConfirm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white border border-[#E8E5E1] rounded-2xl max-w-md w-full p-6 space-y-4 shadow-lg">
            <h3 className="text-lg font-bold text-[#1C1C1C]">
              Disable Package Sharing?
            </h3>
            <p className="text-sm text-[#666666]">
              New branches will no longer be able to adopt this package. Existing
              branch assignments will continue working unaffected.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDisableShareConfirm(false)}
                className="px-4 py-2 rounded-xl border border-[#E8E5E1] text-sm font-medium hover:bg-[#F8F4EF] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsShareable(false);
                  setShowDisableShareConfirm(false);
                }}
                className="px-4 py-2 rounded-xl bg-[#E99A32] text-white text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                Disable Sharing
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
