import { useCallback, useEffect, useMemo, useState } from 'react';
import { ServerOff } from 'lucide-react';
import { Sidebar } from './components/layout/Sidebar';
import { PageHeader } from './components/dashboard/PageHeader';
import { StatsCards } from './components/dashboard/StatsCards';
import { RoleManagementSection } from './components/roles/RoleManagementSection';
import { PermissionManagementSection } from './components/permissions/PermissionManagementSection';
import { RoleFormModal } from './components/modals/RoleFormModal';
import { ViewRoleModal } from './components/modals/ViewRoleModal';
import { AssignPermissionsModal } from './components/modals/AssignPermissionsModal';
import { PermissionFormModal } from './components/modals/PermissionFormModal';
import { ViewPermissionModal } from './components/modals/ViewPermissionModal';
import { DeleteConfirmModal } from './components/modals/DeleteConfirmModal';
import { Button } from './components/ui/Button';
import { Toast } from './components/ui/Toast';
import { API_BASE_URL } from './services/apiClient';
import { roleService } from './services/roleService';
import { permissionService } from './services/permissionService';

const ROLES_PER_PAGE = 6;

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Core data state (populated exclusively from Laravel REST API)
  const [allRoles, setAllRoles] = useState([]);
  const [roleOptions, setRoleOptions] = useState([]);
  const [roleStatsOverride, setRoleStatsOverride] = useState(null);
  const [cachedRoleCounts, setCachedRoleCounts] = useState(null);
  const [serverMeta, setServerMeta] = useState(null);
  const [permissions, setPermissions] = useState([]);

  // Loading & connectivity state
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [loadingPermissions, setLoadingPermissions] = useState(true);
  const [apiError, setApiError] = useState('');
  const [apiConnected, setApiConnected] = useState(false);

  // Role Management filter & pagination state
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  // Modals state
  const [roleModal, setRoleModal] = useState({
    open: false,
    mode: 'add',
    role: null,
  });
  const [viewRoleModal, setViewRoleModal] = useState({
    open: false,
    role: null,
  });
  const [assignModal, setAssignModal] = useState({
    open: false,
    role: null,
  });
  const [isSavingPermissions, setIsSavingPermissions] = useState(false);
  const [permissionModal, setPermissionModal] = useState({
    open: false,
    mode: 'add',
    permission: null,
  });
  const [viewPermissionModal, setViewPermissionModal] = useState({
    open: false,
    permission: null,
  });
  const [deleteModal, setDeleteModal] = useState({
    open: false,
    entityType: 'role',
    item: null,
  });
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [modalServerErrors, setModalServerErrors] = useState(null);

  // Toast feedback
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, { title = '', type = 'success' } = {}) => {
    setToast({ id: Date.now(), title, message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4200);
    return () => clearTimeout(timer);
  }, [toast]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadRoles = useCallback(
    async ({ signal } = {}) => {
      setLoadingRoles(true);
      try {
        const result = await roleService.list({
          search: debouncedSearch,
          status: statusFilter,
          page: currentPage,
          perPage: ROLES_PER_PAGE,
          signal,
        });
        setAllRoles(result.roles);
        setServerMeta(result.meta);
        setRoleStatsOverride(result.stats);
        if (!debouncedSearch && statusFilter === 'all') {
          setCachedRoleCounts({
            total: result.meta?.total ?? result.roles.length,
            active: result.roles.filter((r) => r.status === 'active').length,
            inactive: result.roles.filter((r) => r.status === 'inactive').length,
          });
        }
        setApiError('');
        setApiConnected(true);
      } catch (error) {
        if (error.name === 'AbortError') return;
        setApiConnected(false);
        setApiError(error.message || 'Failed to load roles from Laravel API.');
      } finally {
        setLoadingRoles(false);
      }
    },
    [debouncedSearch, statusFilter, currentPage],
  );

  const loadRoleOptions = useCallback(async ({ signal } = {}) => {
    try {
      const result = await roleService.list({ perPage: 'all', signal });
      setRoleOptions(result.roles);
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }, []);

  const loadPermissions = useCallback(async ({ signal } = {}) => {
    setLoadingPermissions(true);
    try {
      const list = await permissionService.list({ signal });
      setPermissions(list);
      setApiConnected(true);
    } catch (error) {
      if (error.name === 'AbortError') return;
      setApiConnected(false);
      setApiError((prev) => prev || error.message || 'Failed to load permissions.');
    } finally {
      setLoadingPermissions(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadRoles({ signal: controller.signal });
    return () => controller.abort();
  }, [loadRoles]);

  useEffect(() => {
    const controller = new AbortController();
    loadRoleOptions({ signal: controller.signal });
    loadPermissions({ signal: controller.signal });
    return () => controller.abort();
  }, [loadRoleOptions, loadPermissions]);

  const handleRefreshAll = useCallback(() => {
    loadRoles();
    loadRoleOptions();
    loadPermissions();
  }, [loadRoles, loadRoleOptions, loadPermissions]);

  const reloadRolesEverywhere = useCallback(
    () => Promise.all([loadRoles(), loadRoleOptions()]),
    [loadRoles, loadRoleOptions],
  );

  const selectableRoles = roleOptions.length > 0 ? roleOptions : allRoles;

  // Client-side filter + pagination fallback when backend does not return pagination meta
  const { visibleRoles, pagination } = useMemo(() => {
    if (serverMeta) {
      return {
        visibleRoles: allRoles,
        pagination: serverMeta,
      };
    }

    const query = debouncedSearch.trim().toLowerCase();
    const filtered = allRoles.filter((role) => {
      const matchesStatus =
        statusFilter === 'all' || role.status === statusFilter;
      const matchesSearch =
        !query ||
        role.name.toLowerCase().includes(query) ||
        role.slug.toLowerCase().includes(query);
      return matchesStatus && matchesSearch;
    });

    const total = filtered.length;
    const lastPage = Math.max(1, Math.ceil(total / ROLES_PER_PAGE));
    const safePage = Math.min(currentPage, lastPage);
    const startIndex = (safePage - 1) * ROLES_PER_PAGE;
    const sliced = filtered.slice(startIndex, startIndex + ROLES_PER_PAGE);

    return {
      visibleRoles: sliced,
      pagination: {
        currentPage: safePage,
        lastPage,
        perPage: ROLES_PER_PAGE,
        total,
        from: total === 0 ? 0 : startIndex + 1,
        to: Math.min(startIndex + ROLES_PER_PAGE, total),
      },
    };
  }, [allRoles, serverMeta, debouncedSearch, statusFilter, currentPage]);

  // Dashboard statistics
  const stats = useMemo(() => {
    if (roleStatsOverride) {
      return {
        totalRoles: roleStatsOverride.total_roles ?? allRoles.length,
        activeRoles: roleStatsOverride.active_roles ?? 0,
        inactiveRoles: roleStatsOverride.inactive_roles ?? 0,
        totalPermissions:
          roleStatsOverride.total_permissions ?? permissions.length,
      };
    }

    const activeCount = allRoles.filter((r) => r.status === 'active').length;
    const inactiveCount = allRoles.filter(
      (r) => r.status === 'inactive',
    ).length;

    return {
      totalRoles: cachedRoleCounts?.total ?? serverMeta?.total ?? allRoles.length,
      activeRoles: cachedRoleCounts?.active ?? activeCount,
      inactiveRoles: cachedRoleCounts?.inactive ?? inactiveCount,
      totalPermissions: permissions.length,
    };
  }, [allRoles, permissions, roleStatsOverride, serverMeta, cachedRoleCounts]);

  const existingCategories = useMemo(() => {
    const unique = new Set(
      permissions.map((perm) => perm.category).filter(Boolean),
    );
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [permissions]);

  // Handlers: Role actions
  const handleStatusFilterChange = (value) => {
    setStatusFilter(value);
    setCurrentPage(1);
  };

  const handleOpenAssignModal = async (role) => {
    setAssignModal({ open: true, role });
    try {
      const freshRole = await roleService.getById(role.id);
      if (freshRole) {
        setAssignModal({ open: true, role: freshRole });
      }
    } catch {
      // Keep existing role state if detail endpoint is unavailable
    }
  };

  const handleViewRole = async (role) => {
    setViewRoleModal({ open: true, role });
    try {
      const freshRole = await roleService.getById(role.id);
      if (freshRole) {
        setViewRoleModal({ open: true, role: freshRole });
      }
    } catch {
      // Use existing table record
    }
  };

  const handleRoleSubmit = async (payload) => {
    setModalSubmitting(true);
    setModalServerErrors(null);
    try {
      if (roleModal.mode === 'edit' && roleModal.role) {
        await roleService.update(roleModal.role.id, payload);
        showToast(`Role "${payload.name}" updated successfully.`, {
          title: 'Role Updated',
        });
      } else {
        await roleService.create(payload);
        showToast(`Role "${payload.name}" created successfully.`, {
          title: 'Role Created',
        });
      }
      setRoleModal({ open: false, mode: 'add', role: null });
      await reloadRolesEverywhere();
    } catch (error) {
      if (error.errors) {
        setModalServerErrors(error.errors);
      }
      showToast(error.message || 'Could not save role.', {
        title: 'Save Failed',
        type: 'error',
      });
    } finally {
      setModalSubmitting(false);
    }
  };

  const handleSaveRolePermissions = async (role, permissionIds) => {
    setIsSavingPermissions(true);
    try {
      await roleService.syncPermissions(role.id, permissionIds);
      showToast(
        `Updated ${permissionIds.length} permission(s) for ${role.name}.`,
        { title: 'Permissions Saved' },
      );
      setAssignModal({ open: false, role: null });
      await reloadRolesEverywhere();
    } catch (error) {
      showToast(error.message || 'Failed to save role permissions.', {
        title: 'Sync Failed',
        type: 'error',
      });
    } finally {
      setIsSavingPermissions(false);
    }
  };

  // Handlers: Permission CRUD modals
  const handlePermissionSubmit = async (payload) => {
    setModalSubmitting(true);
    setModalServerErrors(null);
    try {
      if (permissionModal.mode === 'edit' && permissionModal.permission) {
        await permissionService.update(permissionModal.permission.id, payload);
        showToast(`Permission "${payload.name}" updated.`, {
          title: 'Permission Updated',
        });
      } else {
        await permissionService.create(payload);
        showToast(`Permission "${payload.name}" added.`, {
          title: 'Permission Created',
        });
      }
      setPermissionModal({ open: false, mode: 'add', permission: null });
      await loadPermissions();
    } catch (error) {
      if (error.errors) {
        setModalServerErrors(error.errors);
      }
      showToast(error.message || 'Could not save permission.', {
        title: 'Save Failed',
        type: 'error',
      });
    } finally {
      setModalSubmitting(false);
    }
  };

  // Handler: Delete Role or Permission confirmation
  const handleConfirmDelete = async () => {
    if (!deleteModal.item) return;
    setModalSubmitting(true);

    try {
      if (deleteModal.entityType === 'permission') {
        await permissionService.remove(deleteModal.item.id);
        showToast(`Permission "${deleteModal.item.name}" deleted.`, {
          title: 'Permission Deleted',
        });
        setDeleteModal({ open: false, entityType: 'role', item: null });
        await Promise.all([loadPermissions(), reloadRolesEverywhere()]);
      } else {
        await roleService.remove(deleteModal.item.id);
        showToast(`Role "${deleteModal.item.name}" deleted.`, {
          title: 'Role Deleted',
        });
        setDeleteModal({ open: false, entityType: 'role', item: null });
        await reloadRolesEverywhere();
      }
    } catch (error) {
      showToast(error.message || 'Delete operation failed.', {
        title: 'Delete Failed',
        type: 'error',
      });
    } finally {
      setModalSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#FBF8F4] text-[#292522]">
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        apiConnected={apiConnected}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <PageHeader
          onOpenSidebar={() => setSidebarOpen(true)}
          onRefresh={handleRefreshAll}
          isRefreshing={loadingRoles || loadingPermissions}
          apiConnected={apiConnected}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* API Connectivity Banner (non-blocking) */}
        {apiError && (
          <div
            role="status"
            className="flex flex-col gap-3 rounded-[12px] border border-[#E9DED2] bg-[#FBF6F0] p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-[#E9DED2] bg-white text-[#252525]">
                <ServerOff className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-[#252525]">
                  Laravel API Connection Required
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#85786E]">
                  {apiError} Expected endpoint base:{' '}
                  <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#333333] border border-[#E9DED2]">
                    {API_BASE_URL}
                  </code>
                </p>
              </div>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleRefreshAll}
              className="shrink-0 self-start sm:self-center"
            >
              Retry Connection
            </Button>
          </div>
        )}

        {/* Statistics Cards */}
        <StatsCards
          stats={stats}
          loading={loadingRoles && loadingPermissions}
        />

        {/* Role Management */}
        <RoleManagementSection
          roles={visibleRoles}
          loading={loadingRoles}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={handleStatusFilterChange}
          pagination={pagination}
          onPageChange={setCurrentPage}
          onAddRole={() => {
            setModalServerErrors(null);
            setRoleModal({ open: true, mode: 'add', role: null });
          }}
          onViewRole={handleViewRole}
          onEditRole={(role) => {
            setModalServerErrors(null);
            setRoleModal({ open: true, mode: 'edit', role });
          }}
          onDeleteRole={(role) =>
            setDeleteModal({ open: true, entityType: 'role', item: role })
          }
          onAssignPermissions={handleOpenAssignModal}
          selectedRoleId={assignModal.open ? assignModal.role?.id : ''}
        />

        {/* Permission Management */}
        <PermissionManagementSection
          permissions={permissions}
          loadingPermissions={loadingPermissions}
          onAddPermission={() => {
            setModalServerErrors(null);
            setPermissionModal({ open: true, mode: 'add', permission: null });
          }}
          onViewPermission={(permission) =>
            setViewPermissionModal({ open: true, permission })
          }
          onEditPermission={(permission) => {
            setModalServerErrors(null);
            setPermissionModal({
              open: true,
              mode: 'edit',
              permission,
            });
          }}
          onDeletePermission={(permission) =>
            setDeleteModal({
              open: true,
              entityType: 'permission',
              item: permission,
            })
          }
        />
      </main>
      </div>

      {/* Add & Edit Role Modals */}
      <RoleFormModal
        isOpen={roleModal.open}
        mode={roleModal.mode}
        role={roleModal.role}
        onClose={() => setRoleModal({ open: false, mode: 'add', role: null })}
        onSubmit={handleRoleSubmit}
        isSubmitting={modalSubmitting}
        serverErrors={modalServerErrors}
      />

      {/* View Role Modal */}
      <ViewRoleModal
        isOpen={viewRoleModal.open}
        role={viewRoleModal.role}
        allPermissions={permissions}
        onClose={() => setViewRoleModal({ open: false, role: null })}
        onEdit={(role) => {
          setModalServerErrors(null);
          setRoleModal({ open: true, mode: 'edit', role });
        }}
        onAssignPermissions={handleOpenAssignModal}
      />

      {/* Assign Permissions to Role Modal */}
      <AssignPermissionsModal
        isOpen={assignModal.open}
        role={assignModal.role}
        permissions={permissions}
        onClose={() => setAssignModal({ open: false, role: null })}
        onSave={handleSaveRolePermissions}
        isSaving={isSavingPermissions}
      />

      {/* Add & Edit Permission Modals */}
      <PermissionFormModal
        isOpen={permissionModal.open}
        mode={permissionModal.mode}
        permission={permissionModal.permission}
        existingCategories={existingCategories}
        onClose={() =>
          setPermissionModal({ open: false, mode: 'add', permission: null })
        }
        onSubmit={handlePermissionSubmit}
        isSubmitting={modalSubmitting}
        serverErrors={modalServerErrors}
      />

      {/* View Permission Modal */}
      <ViewPermissionModal
        isOpen={viewPermissionModal.open}
        permission={viewPermissionModal.permission}
        roles={selectableRoles}
        onClose={() =>
          setViewPermissionModal({ open: false, permission: null })
        }
        onEdit={(permission) => {
          setModalServerErrors(null);
          setPermissionModal({ open: true, mode: 'edit', permission });
        }}
      />

      {/* Delete Role & Delete Permission Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={deleteModal.open}
        entityType={deleteModal.entityType}
        itemName={deleteModal.item?.name || ''}
        itemSlug={deleteModal.item?.slug || ''}
        onClose={() =>
          setDeleteModal({ open: false, entityType: 'role', item: null })
        }
        onConfirm={handleConfirmDelete}
        isDeleting={modalSubmitting}
      />

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
