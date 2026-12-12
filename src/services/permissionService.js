import { apiRequest } from './apiClient';
import {
  extractCollection,
  extractItem,
  normalizePermission,
} from '../utils/normalizers';

function buildPermissionPayload(data) {
  return {
    name: data.name?.trim(),
    slug: data.slug?.trim(),
    category: data.category?.trim(),
    group: data.category?.trim(),
    description: data.description?.trim() || '',
    guard_name: data.guardName || 'web',
  };
}

export const permissionService = {
  async list({ search = '', category = '', signal } = {}) {
    const response = await apiRequest('/permissions', {
      params: {
        search: search.trim() || undefined,
        category: category && category !== 'all' ? category : undefined,
        per_page: 'all',
      },
      signal,
    });

    const { items } = extractCollection(response, 'permissions');
    return items.map(normalizePermission).filter(Boolean);
  },

  async create(data) {
    const response = await apiRequest('/permissions', {
      method: 'POST',
      body: buildPermissionPayload(data),
    });
    return normalizePermission(extractItem(response, 'permission'));
  },

  async update(id, data) {
    const response = await apiRequest(`/permissions/${id}`, {
      method: 'PUT',
      body: buildPermissionPayload(data),
    });
    return normalizePermission(extractItem(response, 'permission'));
  },

  async remove(id) {
    return apiRequest(`/permissions/${id}`, {
      method: 'DELETE',
    });
  },
};
