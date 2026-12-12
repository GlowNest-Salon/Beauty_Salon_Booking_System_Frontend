const DEFAULT_BASE_URL = '/api';

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || DEFAULT_BASE_URL
).replace(/\/+$/, '');

/**
 * Structured error representing an HTTP or network failure from the Laravel API.
 */
export class ApiError extends Error {
  constructor(message, { status = 0, errors = null, data = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
    this.data = data;
  }
}

function getAuthToken() {
  try {
    return (
      localStorage.getItem('auth_token') ||
      localStorage.getItem('token') ||
      import.meta.env.VITE_API_TOKEN ||
      null
    );
  } catch {
    return null;
  }
}

function buildUrl(path, params) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const fullPath = `${API_BASE_URL}${normalizedPath}`;

  const searchParams = new URLSearchParams();
  if (params && typeof params === 'object') {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.append(key, String(value));
      }
    });
  }

  const query = searchParams.toString();
  return query ? `${fullPath}?${query}` : fullPath;
}

/**
 * Perform a JSON request against the configured Laravel REST API.
 */
export async function apiRequest(
  path,
  { method = 'GET', body, params, headers = {}, signal } = {},
) {
  const url = buildUrl(path, params);
  const token = getAuthToken();

  const requestHeaders = {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
    ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...headers,
  };

  let response;
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw error;
    }
    throw new ApiError(
      `Unable to reach Laravel API at ${API_BASE_URL}. Verify the backend server and CORS configuration.`,
      { status: 0 },
    );
  }

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type') || '';
  let payload = null;
  if (contentType.includes('application/json')) {
    payload = await response.json().catch(() => null);
  } else {
    const text = await response.text().catch(() => '');
    payload = text ? { message: text } : null;
  }

  if (!response.ok) {
    const message =
      payload?.message ||
      `Request failed with status ${response.status} (${response.statusText || 'Error'})`;
    throw new ApiError(message, {
      status: response.status,
      errors: payload?.errors || null,
      data: payload,
    });
  }

  return payload;
}
