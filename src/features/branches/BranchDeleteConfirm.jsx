import { useEffect } from 'react'

export default function BranchDeleteConfirm({
  isOpen,
  branch,
  isDeleting = false,
  error = '',
  onClose,
  onConfirm,
}) {
  useEffect(() => {
    if (!isOpen) return undefined

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isDeleting) {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, isDeleting, onClose])

  if (!isOpen || !branch) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
      onClick={() => {
        if (!isDeleting) onClose()
      }}
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-branch-title"
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-glow-border bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-glow-danger/12 text-glow-danger">
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </div>

            <div className="min-w-0 flex-1">
              <h3 id="delete-branch-title" className="text-base font-semibold text-glow-black">
                Delete Branch
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-glow-muted">
                Are you sure you want to permanently delete{' '}
                <span className="font-semibold text-glow-black">{branch.name}</span>
                {branch.code ? (
                  <span className="font-mono text-xs text-glow-muted"> ({branch.code})</span>
                ) : null}
                ? This action cannot be undone.
              </p>

              {error && (
                <div className="mt-3 rounded-lg border border-glow-danger/30 bg-glow-danger/10 px-3.5 py-2.5 text-xs text-glow-danger">
                  {error}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-glow-border bg-glow-cream/70 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="rounded-lg border border-glow-border bg-white px-4 py-2 text-sm font-medium text-glow-muted transition-colors hover:bg-glow-soft hover:text-glow-black disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isDeleting}
            className="inline-flex items-center gap-2 rounded-lg bg-glow-danger px-4 py-2 text-sm font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting && (
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                <path
                  className="opacity-90"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
                />
              </svg>
            )}
            <span>{isDeleting ? 'Deleting...' : 'Delete Branch'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
