import { useMemo, useState } from 'react';
import {
  Eye,
  KeyRound,
  Lock,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Pagination } from '../ui/Pagination';
import { Select } from '../ui/Select';

const PERMISSIONS_PER_PAGE = 5;

export function PermissionManagementSection({
  permissions,
  loadingPermissions,
  onAddPermission,
  onViewPermission,
  onEditPermission,
  onDeletePermission,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const availableGroups = useMemo(() => {
    const unique = new Set(
      permissions.map((perm) => perm.category || 'General'),
    );
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [permissions]);

  const filteredPermissions = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return permissions.filter((permission) => {
      const category = permission.category || 'General';
      const matchesGroup = groupFilter === 'all' || category === groupFilter;
      const matchesSearch =
        !query ||
        permission.name.toLowerCase().includes(query) ||
        permission.slug.toLowerCase().includes(query) ||
        category.toLowerCase().includes(query) ||
        (permission.description || '').toLowerCase().includes(query);
      return matchesGroup && matchesSearch;
    });
  }, [permissions, searchQuery, groupFilter]);

  const pagination = useMemo(() => {
    const total = filteredPermissions.length;
    const lastPage = Math.max(1, Math.ceil(total / PERMISSIONS_PER_PAGE));
    const safePage = Math.min(currentPage, lastPage);
    const startIndex = (safePage - 1) * PERMISSIONS_PER_PAGE;
    const items = filteredPermissions.slice(
      startIndex,
      startIndex + PERMISSIONS_PER_PAGE,
    );

    return {
      items,
      currentPage: safePage,
      lastPage,
      total,
      startIndex,
      from: total === 0 ? 0 : startIndex + 1,
      to: Math.min(startIndex + PERMISSIONS_PER_PAGE, total),
    };
  }, [filteredPermissions, currentPage]);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleGroupChange = (value) => {
    setGroupFilter(value);
    setCurrentPage(1);
  };

  const hasFilters = Boolean(searchQuery.trim() || groupFilter !== 'all');

  return (
    <section
      id="permission-management"
      aria-labelledby="permission-management-heading"
      className="rounded-[14px] border border-[#E9DED2] bg-white shadow-[0_1px_3px_rgba(37,37,37,0.03)]"
    >
      {/* Top Header Bar */}
      <div className="flex flex-col gap-4 border-b border-[#E9DED2] p-5 lg:flex-row lg:items-center lg:justify-between sm:px-6">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[12px] border border-[#E9DED2] bg-[#FBF6F0] text-[#252525]">
            <Lock className="h-4.5 w-4.5" strokeWidth={1.75} />
          </div>
          <div>
            <h2
              id="permission-management-heading"
              className="font-display text-lg font-semibold tracking-tight text-[#252525]"
            >
              Permission Management
            </h2>
            <p className="mt-0.5 text-xs text-[#85786E]">
              Create, edit and delete permissions
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button variant="primary" size="md" onClick={onAddPermission}>
            <Plus className="h-4 w-4" />
            <span>Add Permission</span>
          </Button>

          <div className="relative min-w-[200px] flex-1 sm:flex-initial">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#85786E]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search permissions..."
              aria-label="Search permissions"
              className="h-10 w-full rounded-[10px] border border-[#E9DED2] bg-white pl-9 pr-8 text-sm text-[#252525] placeholder:text-[#85786E] focus:border-[#252525] focus:outline-none sm:w-56"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => handleSearchChange('')}
                aria-label="Clear permission search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#85786E] hover:text-[#252525] cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <Select
            value={groupFilter}
            onChange={handleGroupChange}
            ariaLabel="Filter permissions by group"
            options={[
              { value: 'all', label: 'All Groups' },
              ...availableGroups.map((group) => ({
                value: group,
                label: group,
              })),
            ]}
          />
        </div>
      </div>

      {/* Loading State */}
      {loadingPermissions ? (
        <div className="divide-y divide-[#E9DED2]">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4 px-6 py-4"
            >
              <div className="space-y-2">
                <div className="h-4 w-44 animate-pulse rounded bg-[#FBF6F0]" />
                <div className="h-3 w-64 animate-pulse rounded bg-[#FBF6F0]" />
              </div>
              <div className="h-6 w-24 animate-pulse rounded bg-[#FBF6F0]" />
            </div>
          ))}
        </div>
      ) : filteredPermissions.length === 0 ? (
        /* Empty State */
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-[12px] border border-[#E9DED2] bg-[#FBF6F0] text-[#85786E]">
            <KeyRound className="h-5 w-5" />
          </div>
          <h3 className="mt-4 text-sm font-semibold text-[#252525]">
            {hasFilters ? 'No matching permissions' : 'No permissions loaded'}
          </h3>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-[#85786E]">
            {hasFilters
              ? 'Try adjusting your search query or group filter.'
              : 'Permissions are dynamically loaded from your Laravel REST API. Add a permission or verify /api/permissions.'}
          </p>
          <div className="mt-5">
            {hasFilters ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  handleSearchChange('');
                  handleGroupChange('all');
                }}
              >
                Reset Filters
              </Button>
            ) : (
              <Button variant="primary" size="sm" onClick={onAddPermission}>
                <Plus className="h-3.5 w-3.5" />
                <span>Add Permission</span>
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
                <tr className="border-b border-[#E9DED2] bg-[#FBF6F0]/40 text-xs font-semibold text-[#252525]">
                  <th className="w-14 px-6 py-3.5">#</th>
                  <th className="px-4 py-3.5">Permission Name</th>
                  <th className="px-4 py-3.5">Slug</th>
                  <th className="px-4 py-3.5">Group</th>
                  <th className="px-4 py-3.5">Description</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E9DED2]">
                {pagination.items.map((permission, index) => (
                  <tr
                    key={permission.id}
                    className="bg-white transition-colors hover:bg-[#FBF6F0]/55"
                  >
                    <td className="px-6 py-3.5 text-xs font-medium text-[#85786E]">
                      {pagination.startIndex + index + 1}
                    </td>

                    <td className="px-4 py-3.5 text-sm font-medium text-[#252525]">
                      {permission.name}
                    </td>

                    <td className="px-4 py-3.5">
                      <code className="rounded-[8px] border border-[#E9DED2] bg-[#FBF6F0] px-2 py-1 font-mono text-xs text-[#333333]">
                        {permission.slug}
                      </code>
                    </td>

                    <td className="px-4 py-3.5">
                      <span className="inline-flex items-center rounded-full border border-[#E9DED2] bg-[#FBF6F0] px-2.5 py-0.5 text-xs font-medium text-[#333333]">
                        {permission.category || 'General'}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 text-xs text-[#85786E]">
                      <span className="line-clamp-1 max-w-xs">
                        {permission.description || '—'}
                      </span>
                    </td>

                    <td className="px-6 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onViewPermission(permission)}
                          title="View permission details"
                          aria-label={`View ${permission.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#E9DED2] bg-[#FBF6F0]/70 text-[#333333] transition-colors hover:border-[#252525] hover:bg-white cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onEditPermission(permission)}
                          title="Edit permission"
                          aria-label={`Edit ${permission.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#E9DED2] bg-[#FBF6F0]/70 text-[#333333] transition-colors hover:border-[#252525] hover:bg-white cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeletePermission(permission)}
                          title="Delete permission"
                          aria-label={`Delete ${permission.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-[#E9DED2] bg-[#FBF6F0]/70 text-[#85786E] transition-colors hover:border-[#C53030]/40 hover:bg-[#FFF5F5] hover:text-[#9B2C2C] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Responsive Cards */}
          <div className="divide-y divide-[#E9DED2] md:hidden">
            {pagination.items.map((permission, index) => (
              <div key={permission.id} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#85786E]">
                      #{pagination.startIndex + index + 1}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#252525]">
                      {permission.name}
                    </p>
                    <code className="mt-1 inline-block rounded-[6px] border border-[#E9DED2] bg-[#FBF6F0] px-2 py-0.5 font-mono text-[11px] text-[#333333]">
                      {permission.slug}
                    </code>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#E9DED2] bg-[#FBF6F0] px-2.5 py-0.5 text-xs font-medium text-[#333333]">
                    {permission.category || 'General'}
                  </span>
                </div>

                {permission.description && (
                  <p className="text-xs leading-relaxed text-[#85786E]">
                    {permission.description}
                  </p>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <Button
                    variant="subtle"
                    size="sm"
                    onClick={() => onViewPermission(permission)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>View</span>
                  </Button>
                  <Button
                    variant="subtle"
                    size="sm"
                    onClick={() => onEditPermission(permission)}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Button>
                  <Button
                    variant="subtle"
                    size="sm"
                    onClick={() => onDeletePermission(permission)}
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
            itemLabel="permissions"
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </section>
  );
}
