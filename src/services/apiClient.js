const API_BASE_URL = 'https://beauty-salon-booking-system-backend.onrender.com/api'

export class ApiError extends Error {
  constructor(message, { status = 0, errors = null, data = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
    this.data = data
  }
}

function buildHeaders(customHeaders = {}) {
  const headers = {
    Accept: 'application/json',
    'Content-Type': 'application/json',
    ...customHeaders,
  }

  try {
    const token = localStorage.getItem('auth_token')
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  } catch {
    // Ignore localStorage access errors in restricted environments
  }

  return headers
}

export async function apiRequest(endpoint, options = {}) {
  const { method = 'GET', body, headers: customHeaders, signal } = options
  const normalizedEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
  const url = `${API_BASE_URL}${normalizedEndpoint}`

  const fetchOptions = {
    method,
    headers: buildHeaders(customHeaders),
    signal,
  }

  if (body !== undefined && body !== null) {
    fetchOptions.body = typeof body === 'string' ? body : JSON.stringify(body)
  }

  let response
  try {
    response = await fetch(url, fetchOptions)
  } catch (networkErr) {
    if (networkErr?.name === 'AbortError') {
      throw networkErr
    }
    throw new ApiError(
      'Unable to reach the GlowNest server. Please check your internet connection or try again in a moment while the server wakes up.',
      { status: 0 }
    )
  }

  let data = null
  const contentType = response.headers.get('content-type') || ''
  if (response.status !== 204) {
    if (contentType.includes('application/json')) {
      try {
        data = await response.json()
      } catch {
        data = null
      }
    } else {
      const text = await response.text()
      if (text) {
        try {
          data = JSON.parse(text)
        } catch {
          data = { message: text }
        }
      }
    }
  }

  if (!response.ok) {
    const validationErrors =
      data && typeof data === 'object' && data.errors && typeof data.errors === 'object'
        ? data.errors
        : null

    let message = data?.message
    if (!message) {
      if (response.status === 422) {
        message = 'Please fix the highlighted validation errors and try again.'
      } else if (response.status === 401) {
        message = 'Unauthorized request (401). Please ensure a valid auth_token is present.'
      } else if (response.status === 403) {
        message = 'You do not have permission to perform this action (403).'
      } else if (response.status === 404) {
        message = 'The requested branch resource was not found (404).'
      } else if (response.status >= 500) {
        message = 'A server error occurred. Please try again shortly.'
      } else {
        message = `Request failed with status ${response.status}.`
      }
    }

    throw new ApiError(message, {
      status: response.status,
      errors: validationErrors,
      data,
    })
  }

  return data
}

const apiClient = {
  get: (endpoint, options = {}) => apiRequest(endpoint, { ...options, method: 'GET' }),
  post: (endpoint, body, options = {}) => apiRequest(endpoint, { ...options, method: 'POST', body }),
  put: (endpoint, body, options = {}) => apiRequest(endpoint, { ...options, method: 'PUT', body }),
  delete: (endpoint, options = {}) => apiRequest(endpoint, { ...options, method: 'DELETE' }),
}

export default apiClient
