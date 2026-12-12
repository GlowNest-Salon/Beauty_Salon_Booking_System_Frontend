import { apiRequest } from './apiClient';
import {
  extractCollection,
  extractItem,
  normalizeRole,
} from '../utils/normalizers';

function buildRolePayload(data) {
  return {
    name: data.name?.trim(),
    slug: data.slug?.trim(),
    description: data.description?.trim() || '',
    status: data.status === 'inactive' ? 'inactive' : 'active',
    is_active: data.status !== 'inactive',
    guard_name: data.guardName || 'web',
  };
}

export const roleService = {
  async list({ search = '', status = '', page = 1, perPage = 8, signal } = {}) {
    const response = await apiRequest('/roles', {
      params: {
        search: search.trim() || undefined,
        status: status && status !== 'all' ? status : undefined,
        page,
        per_page: perPage,
      },
      signal,
    });

    const { items, meta } = extractCollection(response, 'roles');
    const roles = items.map(normalizeRole).filter(Boolean);

    return {
      roles,
      meta,
      stats: response?.stats || null,
    };
  },

  async getById(id, { signal } = {}) {
    const response = await apiRequest(`/roles/${id}`, { signal });
    return normalizeRole(extractItem(response, 'role'));
  },

  async create(data) {
    const response = await apiRequest('/roles', {
      method: 'POST',
      body: buildRolePayload(data),
    });
    return normalizeRole(extractItem(response, 'role'));
  },

  async update(id, data) {
    const response = await apiRequest(`/roles/${id}`, {
      method: 'PUT',
      body: buildRolePayload(data),
    });
    return normalizeRole(extractItem(response, 'role'));
  },

  async remove(id) {
    return apiRequest(`/roles/${id}`, {
      method: 'DELETE',
    });
  },

  async syncPermissions(roleId, permissionIds) {
    const response = await apiRequest(`/roles/${roleId}/permissions`, {
      method: 'PUT',
      body: {
        permission_ids: permissionIds,
        permissions: permissionIds,
      },
    });
    const item = extractItem(response, 'role');
    return item && item.id ? normalizeRole(item) : null;
  },
};
