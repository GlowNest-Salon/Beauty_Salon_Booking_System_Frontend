import { useEffect } from 'react'

function formatDateTime(value) {
  if (!value) return '—'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return String(value)
  return parsed.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function isActiveStatus(status) {
  if (typeof status === 'string') return status.toLowerCase() === 'active'
  if (typeof status === 'boolean') return status
  if (typeof status === 'number') return status === 1
  return false
}

export default function BranchViewModal({ isOpen, branch, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  if (!isOpen || !branch) return null

  const active = isActiveStatus(branch.status)

  const detailItems = [
    { label: 'Branch ID', value: branch.id ?? '—' },
    { label: 'Branch Code', value: branch.code || '—', mono: true },
    { label: 'Branch Name', value: branch.name || '—' },
    { label: 'City', value: branch.city || '—' },
    { label: 'Phone', value: branch.phone || '—' },
    { label: 'Email', value: branch.email || '—' },
    { label: 'Address', value: branch.address || '—', fullWidth: true },
    { label: 'Description', value: branch.description || '—', fullWidth: true },
    { label: 'Created At', value: formatDateTime(branch.created_at) },
    { label: 'Updated At', value: formatDateTime(branch.updated_at) },
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="branch-view-modal-title"
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-glow-border bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-glow-border bg-glow-soft/65 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-glow-black text-glow-gold">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l1.5-5h15L21 9M3 9a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0M5 12v8h14v-8M9 20v-5h6v5" />
              </svg>
            </div>
            <div>
              <h2 id="branch-view-modal-title" className="text-base font-semibold text-glow-black">
                Branch Details
              </h2>
              <p className="text-xs text-glow-muted">Complete branch record information</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                active
                  ? 'bg-glow-success/12 text-glow-success'
                  : 'bg-glow-danger/12 text-glow-danger'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  active ? 'bg-glow-success' : 'bg-glow-danger'
                }`}
              />
              {active ? 'Active' : 'Inactive'}
            </span>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close modal"
              className="rounded-lg p-1.5 text-glow-muted transition-colors hover:bg-glow-border/60 hover:text-glow-black"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="max-h-[75vh] overflow-y-auto px-6 py-5">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            {detailItems.map((item) => (
              <div
                key={item.label}
                className={`rounded-xl border border-glow-border bg-glow-cream/65 px-4 py-3 ${
                  item.fullWidth ? 'sm:col-span-2' : ''
                }`}
              >
                <dt className="text-[11px] font-medium tracking-wide text-glow-muted uppercase">
                  {item.label}
                </dt>
                <dd
                  className={`mt-1 break-words text-sm text-glow-black ${
                    item.mono ? 'font-mono font-medium' : 'font-medium'
                  }`}
                >
                  {item.value}
                </dd>
              </div>
            ))}

            {/* Explicit Status Row */}
            <div className="rounded-xl border border-glow-border bg-glow-cream/65 px-4 py-3 sm:col-span-2">
              <dt className="text-[11px] font-medium tracking-wide text-glow-muted uppercase">
                Status
              </dt>
              <dd className="mt-1.5">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    active
                      ? 'bg-glow-success/12 text-glow-success'
                      : 'bg-glow-danger/12 text-glow-danger'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      active ? 'bg-glow-success' : 'bg-glow-danger'
                    }`}
                  />
                  {active ? 'Active' : 'Inactive'}
                </span>
              </dd>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-glow-border bg-glow-cream/70 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-glow-black px-5 py-2 text-sm font-medium text-white transition-colors hover:bg-glow-gold hover:text-glow-black"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
