import {
  Eye,
  KeyRound,
  Pencil,
  Plus,
  Search,
  ShieldOff,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Pagination } from '../ui/Pagination';
import { Select } from '../ui/Select';
import { StatusBadge } from '../ui/StatusBadge';
import { formatDate } from '../../utils/normalizers';

export function RoleManagementSection({
  roles,
  loading,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  pagination,
  onPageChange,
  onAddRole,
  onViewRole,
  onEditRole,
  onDeleteRole,
  onAssignPermissions,
  selectedRoleId,
}) {
  const hasFilters = Boolean(searchQuery.trim() || statusFilter !== 'all');

  return (
    <section
      id="role-management"
      aria-labelledby="role-management-heading"
      className="rounded-[14px] border border-[#E9DED2] bg-white shadow-[0_1px_3px_rgba(37,37,37,0.03)]"
    >
      {/* Section Header */}
      <div className="flex flex-col gap-4 border-b border-[#E9DED2] p-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2
            id="role-management-heading"
            className="font-display text-lg font-semibold tracking-tight text-[#252525]"
          >
            Role Management
          </h2>
          <p className="mt-0.5 text-xs text-[#85786E]">
            Create, inspect, and manage salon access roles and their activation
            status.
          </p>
        </div>

        <Button variant="primary" size="md" onClick={onAddRole}>
          <Plus className="h-4 w-4" />
          <span>Add New Role</span>
        </Button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-3 border-b border-[#E9DED2] bg-[#FBF6F0]/55 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#85786E]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by role name or slug..."
            aria-label="Search roles by name or slug"
            className="h-10 w-full rounded-[10px] border border-[#E9DED2] bg-white pl-9 pr-9 text-sm text-[#252525] placeholder:text-[#85786E] focus:border-[#252525] focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#85786E] hover:text-[#252525] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <label
            htmlFor="role-status-filter"
            className="text-xs font-medium text-[#85786E] whitespace-nowrap"
          >
            Status:
          </label>
          <Select
            id="role-status-filter"
            value={statusFilter}
            onChange={onStatusFilterChange}
            ariaLabel="Filter roles by status"
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'active', label: 'Active' },
              { value: 'inactive', label: 'Inactive' },
            ]}
          />
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="divide-y divide-[#E9DED2]">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4 px-6 py-4"
            >
              <div className="space-y-2">
                <div className="h-4 w-36 animate-pulse rounded bg-[#FBF6F0]" />
                <div className="h-3 w-56 animate-pulse rounded bg-[#FBF6F0]" />
              </div>
              <div className="h-6 w-20 animate-pulse rounded-full bg-[#FBF6F0]" />
            </div>
          ))}
        </div>
      ) : roles.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-[12px] border border-[#E9DED2] bg-[#FBF6F0] text-[#85786E]">
            <ShieldOff className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-[#252525]">
            {hasFilters ? 'No matching roles found' : 'No roles available'}
          </h3>
          <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#85786E]">
            {hasFilters
              ? 'Try adjusting your search query or status filter to locate the role.'
              : 'Create your first access role or connect your Laravel API to load existing roles.'}
          </p>
          <div className="mt-5 flex items-center gap-2.5">
            {hasFilters ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  onSearchChange('');
                  onStatusFilterChange('all');
                }}
              >
                Reset Filters
              </Button>
            ) : (
              <Button variant="primary" size="sm" onClick={onAddRole}>
                <Plus className="h-3.5 w-3.5" />
                <span>Add New Role</span>
              </Button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Desktop / Tablet Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-[#E9DED2] bg-[#FBF6F0]/40 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#85786E]">
                  <th className="px-6 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Slug</th>
                  <th className="px-4 py-3.5">Permissions</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Updated</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9DED2]">
                {roles.map((role) => {
                  const isSelected = String(role.id) === String(selectedRoleId);
                  return (
                    <tr
                      key={role.id}
                      className={`transition-colors hover:bg-[#FBF6F0]/55 ${
                        isSelected ? 'bg-[#FBF6F0]/75' : 'bg-white'
                      }`}
                    >
                      <td className="px-6 py-4 align-top">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-[#252525]">
                            {role.name}
                          </span>
                          {isSelected && (
                            <span className="rounded-md border border-[#E9DED2] bg-white px-1.5 py-0.5 text-[10px] font-medium text-[#333333]">
                              Selected
                            </span>
                          )}
                        </div>
                        {role.description && (
                          <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-[#85786E]">
                            {role.description}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-4 align-middle">
                        <code className="rounded-[8px] border border-[#E9DED2] bg-[#FBF6F0] px-2 py-1 font-mono text-xs text-[#333333]">
                          {role.slug}
                        </code>
                      </td>

                      <td className="px-4 py-4 align-middle">
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#333333]">
                          <KeyRound className="h-3.5 w-3.5 text-[#85786E]" />
                          {role.permissionsCount ?? role.permissionIds.length}{' '}
                          assigned
                        </span>
                      </td>

                      <td className="px-4 py-4 align-middle">
                        <StatusBadge status={role.status} />
                      </td>

                      <td className="px-4 py-4 align-middle text-xs text-[#85786E]">
                        {formatDate(role.updatedAt || role.createdAt)}
                      </td>

                      <td className="px-6 py-4 align-middle">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onViewRole(role)}
                            title="View role details"
                            aria-label={`View ${role.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#E9DED2] bg-white text-[#333333] transition-colors hover:border-[#252525] hover:bg-[#FBF6F0] cursor-pointer"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onEditRole(role)}
                            title="Edit role"
                            aria-label={`Edit ${role.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#E9DED2] bg-white text-[#333333] transition-colors hover:border-[#252525] hover:bg-[#FBF6F0] cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onAssignPermissions(role)}
                            title="Assign permissions"
                            aria-label={`Assign permissions to ${role.name}`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-[10px] border border-[#252525] bg-white px-2.5 text-xs font-medium text-[#252525] transition-colors hover:bg-[#252525] hover:text-white cursor-pointer"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                            <span>Assign</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => onDeleteRole(role)}
                            title="Delete role"
                            aria-label={`Delete ${role.name}`}
                            className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#E9DED2] bg-white text-[#85786E] transition-colors hover:border-[#C53030]/40 hover:bg-[#FFF5F5] hover:text-[#9B2C2C] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Card List */}
          <div className="divide-y divide-[#E9DED2] md:hidden">
            {roles.map((role) => (
              <div key={role.id} className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#252525]">
                      {role.name}
                    </p>
                    <code className="mt-1 inline-block rounded-[6px] border border-[#E9DED2] bg-[#FBF6F0] px-2 py-0.5 font-mono text-[11px] text-[#333333]">
                      {role.slug}
                    </code>
                  </div>
                  <StatusBadge status={role.status} />
                </div>

                {role.description && (
                  <p className="text-xs leading-relaxed text-[#85786E]">
                    {role.description}
                  </p>
                )}

                <div className="flex items-center justify-between text-xs text-[#85786E]">
                  <span>
                    {role.permissionsCount ?? role.permissionIds.length}{' '}
                    permissions
                  </span>
                  <span>
                    Updated {formatDate(role.updatedAt || role.createdAt)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Button
                    variant="subtle"
                    size="sm"
                    onClick={() => onViewRole(role)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View</span>
                  </Button>
                  <Button
                    variant="subtle"
                    size="sm"
                    onClick={() => onEditRole(role)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => onAssignPermissions(role)}
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    <span>Assign</span>
                  </Button>
                  <Button
                    variant="subtle"
                    size="sm"
                    onClick={() => onDeleteRole(role)}
                    className="ml-auto text-[#85786E] hover:text-[#9B2C2C]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <Pagination
            currentPage={pagination.currentPage}
            lastPage={pagination.lastPage}
            total={pagination.total}
            from={pagination.from}
            to={pagination.to}
            onPageChange={onPageChange}
          />
        </>
      )}
    </section>
  );
}
