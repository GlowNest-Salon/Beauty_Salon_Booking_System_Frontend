const API_BASE_URL = 'https://beauty-salon-booking-system-backend.onrender.com/api';

const TOKEN_STORAGE_KEY = 'authToken';

export function getAuthToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  }
}

export function clearAuthToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

/**
 * Reusable Fetch API helper for making HTTP requests.
 * Supports GET, POST, PUT, PATCH, and DELETE with JSON handling and Bearer token auth.
 */
async function request(endpoint, options = {}) {
  const {
    method = 'GET',
    body,
    headers = {},
    token = getAuthToken(),
    skipAuth = false,
  } = options;

  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${normalizedEndpoint}`;

  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  };

  if (body !== undefined && !(body instanceof FormData)) {
    requestHeaders['Content-Type'] = 'application/json';
  }

  if (!skipAuth && token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  const config = {
    method,
    headers: requestHeaders,
  };

  if (body !== undefined) {
    config.body = body instanceof FormData ? body : JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(url, config);
  } catch (networkError) {
    throw new Error(
      networkError?.message || 'Network error: Unable to reach the server.'
    );
  }

  const contentType = response.headers.get('content-type') || '';
  let data = null;

  if (response.status !== 204) {
    if (contentType.includes('application/json')) {
      data = await response.json().catch(() => null);
    } else {
      const text = await response.text().catch(() => '');
      data = text ? { message: text } : null;
    }
  }

  if (!response.ok) {
    // Extract common backend error message shapes (string, array, or key->messages object).
    let validationErrors = '';
    if (Array.isArray(data?.errors)) {
      validationErrors = data.errors
        .map((err) => (typeof err === 'string' ? err : err?.message || err?.msg))
        .filter(Boolean)
        .join(', ');
    } else if (typeof data?.errors === 'string') {
      validationErrors = data.errors;
    } else if (data?.errors && typeof data.errors === 'object') {
      validationErrors = Object.values(data.errors)
        .flat()
        .filter((msg) => typeof msg === 'string')
        .join(' ');
    }

    const detailError = typeof data?.error === 'string' ? data.error : '';
    const baseMessage =
      validationErrors ||
      (data?.message && detailError && detailError !== data.message
        ? `${data.message}: ${detailError}`
        : data?.message || detailError);

    const errorMessage =
      baseMessage || `Request failed with status ${response.status}`;

    console.error(`API Error [${response.status}] ${url}:`, data);

    const error = new Error(errorMessage);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const apiClient = {
  get: (endpoint, options = {}) =>
    request(endpoint, { ...options, method: 'GET' }),

  post: (endpoint, body, options = {}) =>
    request(endpoint, { ...options, method: 'POST', body }),

  put: (endpoint, body, options = {}) =>
    request(endpoint, { ...options, method: 'PUT', body }),

  patch: (endpoint, body, options = {}) =>
    request(endpoint, { ...options, method: 'PATCH', body }),

  delete: (endpoint, options = {}) =>
    request(endpoint, { ...options, method: 'DELETE' }),
};

export default apiClient;
