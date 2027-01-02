import { useEffect, useState } from 'react'

const INITIAL_FORM = {
  name: '',
  code: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  description: '',
  status: 'active',
}

function normalizeStatusValue(status) {
  if (typeof status === 'string') {
    return status.toLowerCase() === 'inactive' ? 'inactive' : 'active'
  }
  if (typeof status === 'boolean') {
    return status ? 'active' : 'inactive'
  }
  if (typeof status === 'number') {
    return status === 0 ? 'inactive' : 'active'
  }
  return 'active'
}

function getFieldError(fieldErrors, field) {
  const err = fieldErrors?.[field]
  if (!err) return null
  return Array.isArray(err) ? err[0] : String(err)
}

function buildInitialForm(isEdit, initialData) {
  if (isEdit && initialData) {
    return {
      name: initialData.name ?? '',
      code: initialData.code ?? '',
      phone: initialData.phone ?? '',
      email: initialData.email ?? '',
      address: initialData.address ?? '',
      city: initialData.city ?? '',
      description: initialData.description ?? '',
      status: normalizeStatusValue(initialData.status),
    }
  }
  return INITIAL_FORM
}

export default function BranchModal({ isOpen, mode = 'create', initialData = null, onClose, onSubmit }) {
  const isEdit = mode === 'edit'
  const [formData, setFormData] = useState(() => buildInitialForm(isEdit, initialData))
  const [fieldErrors, setFieldErrors] = useState({})
  const [generalError, setGeneralError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isSubmitting, onClose])

  if (!isOpen) return null

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
    if (generalError) {
      setGeneralError('')
    }
  }

  const validateClient = () => {
    const errors = {}
    if (!formData.name.trim()) {
      errors.name = ['The branch name field is required.']
    }
    if (!formData.code.trim()) {
      errors.code = ['The branch code field is required.']
    }
    if (formData.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      errors.email = ['Please enter a valid email address.']
    }
    return errors
  }

  const handleSubmit = async (event) => {
    event.preventDefault()

    const clientErrors = validateClient()
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors)
      return
    }

    setIsSubmitting(true)
    setFieldErrors({})
    setGeneralError('')

    const payload = {
      name: formData.name.trim(),
      code: formData.code.trim(),
      phone: formData.phone.trim() || null,
      email: formData.email.trim() || null,
      address: formData.address.trim() || null,
      city: formData.city.trim() || null,
      description: formData.description.trim() || null,
      status: formData.status,
    }

    try {
      await onSubmit(payload)
    } catch (err) {
      if (err?.errors && typeof err.errors === 'object') {
        setFieldErrors(err.errors)
        const knownFields = new Set([
          'name',
          'code',
          'phone',
          'email',
          'address',
          'city',
          'description',
          'status',
        ])
        const extraMessages = Object.entries(err.errors)
          .filter(([key]) => !knownFields.has(key))
          .flatMap(([, msgs]) => (Array.isArray(msgs) ? msgs : [String(msgs)]))

        if (extraMessages.length > 0) {
          setGeneralError(extraMessages.join(' '))
        } else if (err?.message && err.status !== 422) {
          setGeneralError(err.message)
        }
      } else {
        setGeneralError(err?.message || 'Unable to save branch. Please try again.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  const inputBaseClass =
    'w-full rounded-lg border px-3.5 py-2.5 text-sm text-glow-black bg-white placeholder:text-glow-muted/60 transition-colors focus:outline-none focus:ring-2 focus:ring-glow-gold/60'

  const getInputClass = (field) =>
    `${inputBaseClass} ${
      getFieldError(fieldErrors, field)
        ? 'border-glow-danger focus:border-glow-danger'
        : 'border-glow-border focus:border-glow-beige'
    }`

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      onClick={() => {
        if (!isSubmitting) onClose()
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="branch-modal-title"
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-glow-border bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-glow-border bg-glow-soft/65 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-glow-black text-glow-gold">
              <svg className="h-4.5 w-4.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l1.5-5h15L21 9M3 9a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0M5 12v8h14v-8M9 20v-5h6v5" />
              </svg>
            </div>
            <div>
              <h2 id="branch-modal-title" className="text-base font-semibold text-glow-black">
                {isEdit ? 'Edit Branch' : 'Add New Branch'}
              </h2>
              <p className="text-xs text-glow-muted">
                {isEdit ? 'Update branch location and contact information' : 'Create a new GlowNest salon location'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="rounded-lg p-1.5 text-glow-muted transition-colors hover:bg-glow-border/60 hover:text-glow-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate>
          <div className="max-h-[75vh] overflow-y-auto px-6 py-5">
            {generalError && (
              <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-glow-danger/30 bg-glow-danger/10 px-4 py-3 text-sm text-glow-danger">
                <svg className="mt-0.5 h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path strokeLinecap="round" d="M12 8v4m0 4h.01" />
                </svg>
                <span>{generalError}</span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Branch Name */}
              <div>
                <label htmlFor="branch-name" className="mb-1.5 block text-xs font-medium text-glow-black">
                  Branch Name <span className="text-glow-danger">*</span>
                </label>
                <input
                  id="branch-name"
                  name="name"
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. GlowNest BKK1 Flagship"
                  className={getInputClass('name')}
                />
                {getFieldError(fieldErrors, 'name') && (
                  <p className="mt-1 text-xs text-glow-danger">{getFieldError(fieldErrors, 'name')}</p>
                )}
              </div>

              {/* Branch Code */}
              <div>
                <label htmlFor="branch-code" className="mb-1.5 block text-xs font-medium text-glow-black">
                  Branch Code <span className="text-glow-danger">*</span>
                </label>
                <input
                  id="branch-code"
                  name="code"
                  type="text"
                  required
                  disabled={isSubmitting}
                  value={formData.code}
                  onChange={handleChange}
                  placeholder="e.g. GN-001"
                  className={getInputClass('code')}
                />
                {getFieldError(fieldErrors, 'code') && (
                  <p className="mt-1 text-xs text-glow-danger">{getFieldError(fieldErrors, 'code')}</p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label htmlFor="branch-phone" className="mb-1.5 block text-xs font-medium text-glow-black">
                  Phone
                </label>
                <input
                  id="branch-phone"
                  name="phone"
                  type="tel"
                  disabled={isSubmitting}
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="e.g. +855 12 345 678"
                  className={getInputClass('phone')}
                />
                {getFieldError(fieldErrors, 'phone') && (
                  <p className="mt-1 text-xs text-glow-danger">{getFieldError(fieldErrors, 'phone')}</p>
                )}
              </div>

              {/* Email */}
              <div>
                <label htmlFor="branch-email" className="mb-1.5 block text-xs font-medium text-glow-black">
                  Email
                </label>
                <input
                  id="branch-email"
                  name="email"
                  type="email"
                  disabled={isSubmitting}
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="e.g. bkk1@glownest.com"
                  className={getInputClass('email')}
                />
                {getFieldError(fieldErrors, 'email') && (
                  <p className="mt-1 text-xs text-glow-danger">{getFieldError(fieldErrors, 'email')}</p>
                )}
              </div>

              {/* City */}
              <div>
                <label htmlFor="branch-city" className="mb-1.5 block text-xs font-medium text-glow-black">
                  City
                </label>
                <input
                  id="branch-city"
                  name="city"
                  type="text"
                  disabled={isSubmitting}
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="e.g. Phnom Penh"
                  className={getInputClass('city')}
                />
                {getFieldError(fieldErrors, 'city') && (
                  <p className="mt-1 text-xs text-glow-danger">{getFieldError(fieldErrors, 'city')}</p>
                )}
              </div>

              {/* Status */}
              <div>
                <label htmlFor="branch-status" className="mb-1.5 block text-xs font-medium text-glow-black">
                  Status
                </label>
                <select
                  id="branch-status"
                  name="status"
                  disabled={isSubmitting}
                  value={formData.status}
                  onChange={handleChange}
                  className={getInputClass('status')}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
                {getFieldError(fieldErrors, 'status') && (
                  <p className="mt-1 text-xs text-glow-danger">{getFieldError(fieldErrors, 'status')}</p>
                )}
              </div>

              {/* Address */}
              <div className="sm:col-span-2">
                <label htmlFor="branch-address" className="mb-1.5 block text-xs font-medium text-glow-black">
                  Address
                </label>
                <input
                  id="branch-address"
                  name="address"
                  type="text"
                  disabled={isSubmitting}
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="e.g. Street 306, Sangkat Boeung Keng Kang 1"
                  className={getInputClass('address')}
                />
                {getFieldError(fieldErrors, 'address') && (
                  <p className="mt-1 text-xs text-glow-danger">{getFieldError(fieldErrors, 'address')}</p>
                )}
              </div>

              {/* Description */}
              <div className="sm:col-span-2">
                <label htmlFor="branch-description" className="mb-1.5 block text-xs font-medium text-glow-black">
                  Description
                </label>
                <textarea
                  id="branch-description"
                  name="description"
                  rows={3}
                  disabled={isSubmitting}
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Optional details about operating hours, VIP suites, or branch notes..."
                  className={`${getInputClass('description')} resize-none`}
                />
                {getFieldError(fieldErrors, 'description') && (
                  <p className="mt-1 text-xs text-glow-danger">{getFieldError(fieldErrors, 'description')}</p>
                )}
              </div>
            </div>
          </div>

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-glow-border bg-glow-cream/70 px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-glow-border bg-white px-4 py-2 text-sm font-medium text-glow-muted transition-colors hover:bg-glow-soft hover:text-glow-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-2 rounded-lg bg-glow-black px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-glow-gold hover:text-glow-black disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && (
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                  <path
                    className="opacity-90"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
                  />
                </svg>
              )}
              <span>
                {isSubmitting
                  ? isEdit
                    ? 'Saving...'
                    : 'Creating...'
                  : isEdit
                    ? 'Update Branch'
                    : 'Create Branch'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
