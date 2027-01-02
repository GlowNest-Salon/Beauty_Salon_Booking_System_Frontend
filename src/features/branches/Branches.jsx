import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  createBranch,
  deleteBranch,
  getBranches,
  updateBranch,
} from '../../services/branchService'
import BranchDeleteConfirm from './BranchDeleteConfirm'
import BranchModal from './BranchModal'
import BranchViewModal from './BranchViewModal'

const ITEMS_PER_PAGE = 8

function normalizeStatus(status) {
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

function buildPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1)
  }
  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, '...', totalPages]
  }
  if (currentPage >= totalPages - 3) {
    return [1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages]
  }
  return [1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages]
}

export default function Branches() {
  const [branches, setBranches] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [isColdStartSlow, setIsColdStartSlow] = useState(false)
  const [fetchError, setFetchError] = useState('')
  const [reloadTick, setReloadTick] = useState(0)

  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)

  const [feedback, setFeedback] = useState(null)

  const [formModalState, setFormModalState] = useState({
    isOpen: false,
    mode: 'create',
    branch: null,
  })
  const [viewingBranch, setViewingBranch] = useState(null)
  const [deletingState, setDeletingState] = useState({
    branch: null,
    isDeleting: false,
    error: '',
  })

  const showFeedback = useCallback((type, message) => {
    setFeedback({ type, message })
  }, [])

  useEffect(() => {
    if (!feedback) return undefined
    const timer = setTimeout(() => {
      setFeedback(null)
    }, 5000)
    return () => clearTimeout(timer)
  }, [feedback])

  const reloadBranches = useCallback(() => {
    setIsLoading(true)
    setFetchError('')
    setIsColdStartSlow(false)
    setReloadTick((prev) => prev + 1)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const coldStartTimer = setTimeout(() => {
      setIsColdStartSlow(true)
    }, 4000)

    getBranches({ signal: controller.signal })
      .then((list) => {
        setBranches(Array.isArray(list) ? list : [])
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return
        setFetchError(err?.message || 'Failed to load salon branches.')
      })
      .finally(() => {
        clearTimeout(coldStartTimer)
        if (!controller.signal.aborted) {
          setIsLoading(false)
          setIsColdStartSlow(false)
        }
      })

    return () => {
      clearTimeout(coldStartTimer)
      controller.abort()
    }
  }, [reloadTick])

  const filteredBranches = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()

    return branches.filter((branch) => {
      const branchStatus = normalizeStatus(branch.status)
      if (statusFilter !== 'all' && branchStatus !== statusFilter) {
        return false
      }

      if (!query) return true

      const searchableFields = [
        branch.name,
        branch.code,
        branch.city,
        branch.email,
        branch.phone,
      ]

      return searchableFields.some((val) =>
        val ? String(val).toLowerCase().includes(query) : false
      )
    })
  }, [branches, searchQuery, statusFilter])

  const totalItems = filteredBranches.length
  const totalPages = Math.max(1, Math.ceil(totalItems / ITEMS_PER_PAGE))
  const safeCurrentPage = Math.min(currentPage, totalPages)

  const handleSearchChange = (value) => {
    setSearchQuery(value)
    setCurrentPage(1)
  }

  const handleStatusFilterChange = (value) => {
    setStatusFilter(value)
    setCurrentPage(1)
  }

  const startIndex = (safeCurrentPage - 1) * ITEMS_PER_PAGE
  const paginatedBranches = filteredBranches.slice(startIndex, startIndex + ITEMS_PER_PAGE)
  const showingFrom = totalItems === 0 ? 0 : startIndex + 1
  const showingTo = Math.min(startIndex + ITEMS_PER_PAGE, totalItems)

  const handleOpenCreate = () => {
    setFormModalState({ isOpen: true, mode: 'create', branch: null })
  }

  const handleOpenEdit = (branch) => {
    setFormModalState({ isOpen: true, mode: 'edit', branch })
  }

  const handleCloseFormModal = useCallback(() => {
    setFormModalState((prev) => ({ ...prev, isOpen: false }))
  }, [])

  const handleFormSubmit = async (payload) => {
    if (formModalState.mode === 'edit' && formModalState.branch) {
      const updated = await updateBranch(formModalState.branch.id, payload)
      if (updated && typeof updated === 'object' && updated.id !== undefined) {
        setBranches((prev) =>
          prev.map((item) => (item.id === updated.id ? { ...item, ...updated } : item))
        )
      } else {
        reloadBranches()
      }
      setFormModalState({ isOpen: false, mode: 'create', branch: null })
      showFeedback('success', `Branch "${payload.name}" was updated successfully.`)
    } else {
      const created = await createBranch(payload)
      if (created && typeof created === 'object' && created.id !== undefined) {
        setBranches((prev) => [created, ...prev])
      } else {
        reloadBranches()
      }
      setFormModalState({ isOpen: false, mode: 'create', branch: null })
      showFeedback('success', `Branch "${payload.name}" was created successfully.`)
    }
  }

  const handleOpenDelete = (branch) => {
    setDeletingState({ branch, isDeleting: false, error: '' })
  }

  const handleCloseDelete = useCallback(() => {
    setDeletingState({ branch: null, isDeleting: false, error: '' })
  }, [])

  const handleConfirmDelete = async () => {
    const target = deletingState.branch
    if (!target) return

    setDeletingState((prev) => ({ ...prev, isDeleting: true, error: '' }))

    try {
      await deleteBranch(target.id)
      setBranches((prev) => prev.filter((item) => item.id !== target.id))
      setDeletingState({ branch: null, isDeleting: false, error: '' })
      showFeedback('success', `Branch "${target.name}" has been deleted.`)
    } catch (err) {
      const message = err?.message || 'Failed to delete branch. Please try again.'
      setDeletingState((prev) => ({ ...prev, isDeleting: false, error: message }))
      showFeedback('error', message)
    }
  }

  const pageNumbers = buildPageNumbers(safeCurrentPage, totalPages)

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-glow-border bg-glow-soft text-glow-black shadow-xs">
            <svg
              className="h-6 w-6 text-glow-black"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 9l1.5-5h15L21 9M3 9a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0M5 12v8h14v-8M9 20v-5h6v5"
              />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-glow-black sm:text-2xl">
              Branch Management
            </h1>
            <p className="mt-0.5 text-sm text-glow-muted">Manage all salon branches</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl bg-glow-black px-4 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-glow-gold hover:text-glow-black sm:self-auto"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14m-7-7h14" />
          </svg>
          <span>Add Branch</span>
        </button>
      </div>

      {/* Feedback Alert */}
      {feedback && (
        <div
          role="status"
          className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-xs ${
            feedback.type === 'success'
              ? 'border-glow-success/30 bg-white text-glow-success'
              : 'border-glow-danger/30 bg-white text-glow-danger'
          }`}
        >
          <div className="flex items-center gap-2.5">
            {feedback.type === 'success' ? (
              <svg className="h-4.5 w-4.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
              <svg className="h-4.5 w-4.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path strokeLinecap="round" d="M12 8v4m0 4h.01" />
              </svg>
            )}
            <span className="font-medium text-glow-black">{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss alert"
            className="rounded-md p-1 text-glow-muted transition-colors hover:bg-glow-soft hover:text-glow-black"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      )}

      {/* Search & Status Filter Card */}
      <div className="rounded-2xl border border-glow-border bg-white p-4 shadow-xs">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 sm:max-w-md">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-glow-muted">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path strokeLinecap="round" d="M21 21l-4.35-4.35" />
              </svg>
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search by branch name, code, city, email, or phone..."
              aria-label="Search branches"
              className="w-full rounded-xl border border-glow-border bg-glow-cream/50 py-2.5 pr-9 pl-10 text-sm text-glow-black placeholder:text-glow-muted/70 transition-colors focus:border-glow-beige focus:bg-white focus:outline-none focus:ring-2 focus:ring-glow-gold/50"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                aria-label="Clear search"
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-glow-muted hover:text-glow-black"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            )}
          </div>

          {/* Status Filter Dropdown */}
          <div className="flex items-center gap-2.5">
            <label htmlFor="branch-status-filter" className="text-xs font-medium text-glow-muted">
              Status:
            </label>
            <select
              id="branch-status-filter"
              value={statusFilter}
              onChange={(e) => handleStatusFilterChange(e.target.value)}
              className="min-w-[150px] rounded-xl border border-glow-border bg-glow-cream/50 px-3.5 py-2.5 text-sm font-medium text-glow-black transition-colors focus:border-glow-beige focus:bg-white focus:outline-none focus:ring-2 focus:ring-glow-gold/50"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Branches Table Card */}
      <div className="overflow-hidden rounded-2xl border border-glow-border bg-white shadow-xs">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-glow-soft">
              <svg className="h-6 w-6 animate-spin text-glow-black" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                <path
                  className="opacity-90"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
                />
              </svg>
            </div>
            <p className="mt-4 text-sm font-semibold text-glow-black">Loading salon branches...</p>
            {isColdStartSlow && (
              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-glow-muted">
                Waking up the GlowNest API server on Render. Cold-start initialization can take 20–50 seconds—thank you for your patience.
              </p>
            )}
          </div>
        ) : fetchError ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-glow-danger/12 text-glow-danger">
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path strokeLinecap="round" d="M12 8v4m0 4h.01" />
              </svg>
            </div>
            <h3 className="mt-3.5 text-base font-semibold text-glow-black">Unable to Load Branches</h3>
            <p className="mt-1 max-w-md text-sm text-glow-muted">{fetchError}</p>
            <button
              type="button"
              onClick={reloadBranches}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-glow-beige px-4 py-2 text-sm font-medium text-glow-black transition-colors hover:bg-glow-gold"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              <span>Try Again</span>
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-glow-border bg-glow-soft text-xs font-semibold tracking-wider text-glow-black uppercase">
                    <th className="px-4 py-3.5">#</th>
                    <th className="px-4 py-3.5">Branch Name</th>
                    <th className="px-4 py-3.5">Branch Code</th>
                    <th className="px-4 py-3.5">Phone</th>
                    <th className="px-4 py-3.5">Email</th>
                    <th className="px-4 py-3.5">Address</th>
                    <th className="px-4 py-3.5">City</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-glow-border">
                  {paginatedBranches.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-6 py-14 text-center">
                        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-glow-cream text-glow-beige">
                          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 9l1.5-5h15L21 9M3 9a3 3 0 006 0 3 3 0 006 0 3 3 0 006 0M5 12v8h14v-8M9 20v-5h6v5" />
                          </svg>
                        </div>
                        <p className="mt-3 text-sm font-semibold text-glow-black">No branches found</p>
                        <p className="mt-1 text-xs text-glow-muted">
                          {searchQuery || statusFilter !== 'all'
                            ? 'Try adjusting your search query or status filter.'
                            : 'Click "+ Add Branch" to create your first salon branch.'}
                        </p>
                      </td>
                    </tr>
                  ) : (
                    paginatedBranches.map((branch, idx) => {
                      const isActive = normalizeStatus(branch.status) === 'active'

                      return (
                        <tr
                          key={branch.id ?? `${branch.code}-${idx}`}
                          className="transition-colors hover:bg-glow-cream/70"
                        >
                          <td className="px-4 py-3.5 font-medium text-glow-muted">
                            {startIndex + idx + 1}
                          </td>
                          <td className="px-4 py-3.5 font-semibold text-glow-black">
                            {branch.name || '—'}
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="inline-block rounded-md border border-glow-border bg-glow-cream px-2 py-0.5 font-mono text-xs font-medium text-glow-black">
                              {branch.code || '—'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-glow-muted">
                            {branch.phone || '—'}
                          </td>
                          <td className="px-4 py-3.5 text-glow-muted">
                            {branch.email || '—'}
                          </td>
                          <td
                            className="max-w-[200px] truncate px-4 py-3.5 text-glow-muted"
                            title={branch.address || ''}
                          >
                            {branch.address || '—'}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap text-glow-black">
                            {branch.city || '—'}
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                                isActive
                                  ? 'bg-glow-success/12 text-glow-success'
                                  : 'bg-glow-danger/12 text-glow-danger'
                              }`}
                            >
                              <span
                                className={`h-1.5 w-1.5 rounded-full ${
                                  isActive ? 'bg-glow-success' : 'bg-glow-danger'
                                }`}
                              />
                              {isActive ? 'Active' : 'Inactive'}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1">
                              {/* View Action */}
                              <button
                                type="button"
                                onClick={() => setViewingBranch(branch)}
                                title="View branch details"
                                aria-label={`View ${branch.name}`}
                                className="rounded-lg p-2 text-glow-muted transition-colors hover:bg-glow-soft hover:text-glow-black"
                              >
                                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                                  />
                                  <circle cx="12" cy="12" r="3" />
                                </svg>
                              </button>

                              {/* Edit Action */}
                              <button
                                type="button"
                                onClick={() => handleOpenEdit(branch)}
                                title="Edit branch"
                                aria-label={`Edit ${branch.name}`}
                                className="rounded-lg p-2 text-glow-muted transition-colors hover:bg-glow-gold/35 hover:text-glow-black"
                              >
                                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                  />
                                </svg>
                              </button>

                              {/* Delete Action */}
                              <button
                                type="button"
                                onClick={() => handleOpenDelete(branch)}
                                title="Delete branch"
                                aria-label={`Delete ${branch.name}`}
                                className="rounded-lg p-2 text-glow-muted transition-colors hover:bg-glow-danger/12 hover:text-glow-danger"
                              >
                                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                  />
                                </svg>
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="flex flex-col gap-3 border-t border-glow-border bg-glow-cream/50 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-glow-muted">
                Showing <span className="font-semibold text-glow-black">{showingFrom}</span> to{' '}
                <span className="font-semibold text-glow-black">{showingTo}</span> of{' '}
                <span className="font-semibold text-glow-black">{totalItems}</span> entries
              </p>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentPage(Math.max(1, safeCurrentPage - 1))}
                  disabled={safeCurrentPage <= 1 || totalItems === 0}
                  className="rounded-lg border border-glow-border bg-white px-3 py-1.5 text-xs font-medium text-glow-black transition-colors hover:bg-glow-soft disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Previous
                </button>

                {pageNumbers.map((page, index) =>
                  page === '...' ? (
                    <span key={`ellipsis-${index}`} className="px-2 text-xs text-glow-muted">
                      ...
                    </span>
                  ) : (
                    <button
                      key={page}
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`min-w-[32px] rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                        page === safeCurrentPage
                          ? 'bg-glow-black text-glow-gold'
                          : 'border border-glow-border bg-white text-glow-black hover:bg-glow-soft'
                      }`}
                    >
                      {page}
                    </button>
                  )
                )}

                <button
                  type="button"
                  onClick={() => setCurrentPage(Math.min(totalPages, safeCurrentPage + 1))}
                  disabled={safeCurrentPage >= totalPages || totalItems === 0}
                  className="rounded-lg border border-glow-border bg-white px-3 py-1.5 text-xs font-medium text-glow-black transition-colors hover:bg-glow-soft disabled:cursor-not-allowed disabled:opacity-45"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Create / Edit Modal */}
      {formModalState.isOpen && (
        <BranchModal
          key={`${formModalState.mode}-${formModalState.branch?.id ?? 'new'}`}
          isOpen={formModalState.isOpen}
          mode={formModalState.mode}
          initialData={formModalState.branch}
          onClose={handleCloseFormModal}
          onSubmit={handleFormSubmit}
        />
      )}

      {/* View Branch Details Modal */}
      <BranchViewModal
        isOpen={Boolean(viewingBranch)}
        branch={viewingBranch}
        onClose={() => setViewingBranch(null)}
      />

      {/* Delete Confirmation Modal */}
      <BranchDeleteConfirm
        isOpen={Boolean(deletingState.branch)}
        branch={deletingState.branch}
        isDeleting={deletingState.isDeleting}
        error={deletingState.error}
        onClose={handleCloseDelete}
        onConfirm={handleConfirmDelete}
      />
    </div>
  )
}
