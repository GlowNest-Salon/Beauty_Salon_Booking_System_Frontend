// Real API Service for Package Management
// Base URL is configured in salon_booking_front/.env (VITE_API_URL)

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  'https://beauty-salon-booking-system-backend.onrender.com/api'
).replace(/\/+$/, '');

export const SALON_PACKAGE_PERMISSIONS = {
  VIEW: 'view-salon-packages',
  CREATE: 'create-salon-packages',
  SHOW: 'show-salon-packages',
  UPDATE: 'update-salon-packages',
  DELETE: 'delete-salon-packages',
};

export const BRANCH_PACKAGE_PERMISSIONS = {
  VIEW: 'view-branch-packages',
  CREATE: 'create-branch-packages',
  SHOW: 'show-branch-packages',
  UPDATE: 'update-branch-packages',
  DELETE: 'delete-branch-packages',
};

export const CUSTOM_PACKAGE_PERMISSIONS = {
  VIEW: 'view-custom-packages',
  CREATE: 'create-custom-packages',
  SHOW: 'show-custom-packages',
  UPDATE: 'update-custom-packages',
  DELETE: 'delete-custom-packages',
};

export const ROLE_PRESET_PERMISSIONS = {
  admin: [
    SALON_PACKAGE_PERMISSIONS.VIEW,
    SALON_PACKAGE_PERMISSIONS.CREATE,
    SALON_PACKAGE_PERMISSIONS.SHOW,
    SALON_PACKAGE_PERMISSIONS.UPDATE,
    SALON_PACKAGE_PERMISSIONS.DELETE,
    BRANCH_PACKAGE_PERMISSIONS.VIEW,
    BRANCH_PACKAGE_PERMISSIONS.CREATE,
    BRANCH_PACKAGE_PERMISSIONS.SHOW,
    BRANCH_PACKAGE_PERMISSIONS.UPDATE,
    BRANCH_PACKAGE_PERMISSIONS.DELETE,
  ],
  receptionist: [
    SALON_PACKAGE_PERMISSIONS.VIEW,
    SALON_PACKAGE_PERMISSIONS.SHOW,
    BRANCH_PACKAGE_PERMISSIONS.VIEW,
    BRANCH_PACKAGE_PERMISSIONS.SHOW,
  ],
  customer: [
    CUSTOM_PACKAGE_PERMISSIONS.VIEW,
    CUSTOM_PACKAGE_PERMISSIONS.CREATE,
    CUSTOM_PACKAGE_PERMISSIONS.SHOW,
    CUSTOM_PACKAGE_PERMISSIONS.UPDATE,
    CUSTOM_PACKAGE_PERMISSIONS.DELETE,
  ],
};

export function hasPermission(userPermissions = [], permission) {
  return userPermissions.includes(permission);
}

function getAuthToken() {
  return (
    localStorage.getItem('token') ||
    localStorage.getItem('auth_token') ||
    ''
  );
}

async function apiRequest(endpoint, { method = 'GET', body, params } = {}) {
  const url = new URL(`${API_BASE_URL}${endpoint}`);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '' && value !== 'all') {
        url.searchParams.append(key, String(value));
      }
    });
  }

  const isFormData = body instanceof FormData;
  const token = getAuthToken();

  const headers = {
    Accept: 'application/json',
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (!isFormData && body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(url.toString(), {
    method,
    headers,
    body: body === undefined ? undefined : isFormData ? body : JSON.stringify(body),
  });

  const contentType = response.headers.get('content-type') || '';
  const data = contentType.includes('application/json')
    ? await response.json()
    : null;

  if (!response.ok) {
    const firstValidationError = data?.errors
      ? Object.values(data.errors).flat()[0]
      : '';
    const message =
      firstValidationError ||
      data?.message ||
      `Request failed (${response.status})`;
    throw new Error(message);
  }

  return data?.data ?? data;
}

function buildPackageFormData(payload) {
  const formData = new FormData();
  formData.append('name', (payload.name || '').trim());

  if (payload.description !== undefined) {
    formData.append('description', (payload.description || '').trim());
  }

  if (payload.owner_branch_id) {
    formData.append('owner_branch_id', String(payload.owner_branch_id));
  }

  formData.append('sequence_type', payload.sequence_type || 'fixed');
  formData.append('is_active', payload.is_active ? '1' : '0');
  formData.append('is_shareable', payload.is_shareable ? '1' : '0');

  if (Array.isArray(payload.services)) {
    payload.services.forEach((svc, index) => {
      formData.append(`services[${index}][service_id]`, String(svc.id));
      formData.append(`services[${index}][sequence_order]`, String(index + 1));
    });
  }

  if (payload.imageFile instanceof File) {
    formData.append('image', payload.imageFile);
  }

  return formData;
}

export async function getBranches() {
  const result = await apiRequest('/branches');
  return Array.isArray(result) ? result : [];
}

export async function getActiveServices() {
  const result = await apiRequest('/services');
  return Array.isArray(result) ? result : [];
}

export async function getSalonPackages({
  search = '',
  branchId = 'all',
  status = 'all',
  shareable = 'all',
} = {}) {
  const result = await apiRequest('/admin/salon-packages', {
    params: {
      search: search.trim(),
      branch_id: branchId,
      is_active: status === 'active' ? 1 : status === 'inactive' ? 0 : undefined,
      is_shareable:
        shareable === 'shareable'
          ? 1
          : shareable === 'not_shareable'
            ? 0
            : undefined,
    },
  });

  return Array.isArray(result) ? result : [];
}

export async function getSharedPackages({
  search = '',
  ownerBranchId = 'all',
  status = 'all',
} = {}) {
  const result = await apiRequest('/admin/salon-packages/shared', {
    params: {
      search: search.trim(),
      owner_branch_id: ownerBranchId,
      is_active: status === 'active' ? 1 : status === 'inactive' ? 0 : undefined,
    },
  });

  return Array.isArray(result) ? result : [];
}

export async function getSalonPackageById(packageId) {
  return apiRequest(`/admin/salon-packages/${packageId}`);
}

export async function previewSalonPackagePrice({ branch_id, service_ids }) {
  return apiRequest('/admin/salon-packages/price-preview', {
    method: 'POST',
    body: { branch_id, service_ids },
  });
}

export async function createSalonPackage(payload) {
  const body =
    payload.imageFile instanceof File
      ? buildPackageFormData({ ...payload, is_active: false })
      : {
          name: (payload.name || '').trim(),
          description: (payload.description || '').trim(),
          owner_branch_id: payload.owner_branch_id,
          sequence_type: payload.sequence_type || 'fixed',
          is_active: false,
          is_shareable: Boolean(payload.is_shareable),
          services: (payload.services || []).map((svc, index) => ({
            service_id: svc.id,
            sequence_order: index + 1,
          })),
        };

  return apiRequest('/admin/salon-packages', {
    method: 'POST',
    body,
  });
}

export async function updateSalonPackage(packageId, payload) {
  const hasFile = payload.imageFile instanceof File;

  if (hasFile) {
    // API supports POST for FormData updates
    const formData = buildPackageFormData(payload);
    return apiRequest(`/admin/salon-packages/${packageId}`, {
      method: 'POST',
      body: formData,
    });
  }

  return apiRequest(`/admin/salon-packages/${packageId}`, {
    method: 'PUT',
    body: {
      name: (payload.name || '').trim(),
      description: (payload.description || '').trim(),
      sequence_type: payload.sequence_type || 'fixed',
      is_active: Boolean(payload.is_active),
      is_shareable: Boolean(payload.is_shareable),
      services: (payload.services || []).map((svc, index) => ({
        service_id: svc.id,
        sequence_order: index + 1,
      })),
    },
  });
}

export async function deleteSalonPackage(packageId) {
  return apiRequest(`/admin/salon-packages/${packageId}`, {
    method: 'DELETE',
  });
}

// --- Branch Package Management (Sub-issue 02) ---

export async function getBranchPackages({
  search = '',
  branchId = 'all',
  source = 'all',
  availability = 'all',
  status = 'all',
} = {}) {
  const result = await apiRequest('/admin/branch-packages', {
    params: {
      search: search.trim(),
      branch_id: branchId,
      source: source !== 'all' ? source : undefined,
      is_available:
        availability === 'available'
          ? 1
          : availability === 'unavailable'
            ? 0
            : undefined,
      is_active: status === 'active' ? 1 : status === 'inactive' ? 0 : undefined,
    },
  });

  return Array.isArray(result) ? result : [];
}

export async function getBranchPackageById(branchPackageId) {
  return apiRequest(`/admin/branch-packages/${branchPackageId}`);
}

export async function assignBranchPackage(payload) {
  return apiRequest('/admin/branch-packages', {
    method: 'POST',
    body: {
      branch_id: payload.branch_id,
      salon_package_id: payload.salon_package_id,
      price: Number(payload.price),
      is_available: Boolean(payload.is_available),
    },
  });
}

export async function updateBranchPackage(branchPackageId, payload) {
  return apiRequest(`/admin/branch-packages/${branchPackageId}`, {
    method: 'PUT',
    body: {
      price: Number(payload.price),
      is_available: Boolean(payload.is_available),
    },
  });
}

export async function deleteBranchPackage(branchPackageId) {
  return apiRequest(`/admin/branch-packages/${branchPackageId}`, {
    method: 'DELETE',
  });
}

// --- Public Customer Salon Packages (Sub-issue 02) ---

export async function getPublicSalonPackages({ branchId = 'all', search = '' } = {}) {
  const result = await apiRequest('/salon-packages', {
    params: {
      branch_id: branchId,
      search: search.trim(),
    },
  });
  return Array.isArray(result) ? result : [];
}

export async function getPublicSalonPackageById(packageId, branchId) {
  return apiRequest(`/salon-packages/${packageId}`, {
    params: { branch_id: branchId },
  });
}

// --- Custom Package Management (Sub-issue 03 - Customer Only) ---

export async function getCustomPackages({ branchId = 'all' } = {}) {
  const result = await apiRequest('/custom-packages', {
    params: { branch_id: branchId },
  });
  return Array.isArray(result) ? result : [];
}

export async function getCustomPackageById(customPackageId, branchId) {
  return apiRequest(`/custom-packages/${customPackageId}`, {
    params: { branch_id: branchId },
  });
}

export async function createCustomPackage(payload) {
  return apiRequest('/custom-packages', {
    method: 'POST',
    body: {
      name: (payload.name || '').trim() || undefined,
      description: (payload.description || '').trim() || undefined,
      branch_id: payload.branch_id ? Number(payload.branch_id) : undefined,
      services: (payload.services || []).map((svc, index) => ({
        service_id: svc.id,
        sequence_order: index + 1,
      })),
    },
  });
}

export async function updateCustomPackage(customPackageId, payload) {
  // FRD 6.5: Only name and description can be edited after creation
  return apiRequest(`/custom-packages/${customPackageId}`, {
    method: 'PUT',
    body: {
      name: (payload.name || '').trim(),
      description: (payload.description || '').trim(),
    },
  });
}

export async function deleteCustomPackage(customPackageId) {
  return apiRequest(`/custom-packages/${customPackageId}`, {
    method: 'DELETE',
  });
}
