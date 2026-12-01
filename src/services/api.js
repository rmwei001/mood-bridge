const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost/moodbridge_backend/public/api'
).replace(/\/+$/, '')

const TOKEN_KEY = 'moodbridge_token'
const USER_KEY = 'moodbridge_user'
const CLINICIAN_KEY = 'moodbridge_clinician'

export class ApiError extends Error {
  constructor(message, { status = 0, errors = null, data = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
    this.data = data
  }
}

export function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function getStoredUser() {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function getStoredClinician() {
  const raw = localStorage.getItem(CLINICIAN_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function setSession({ token, user, clinician = null }) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token)
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  }
  if (clinician) {
    localStorage.setItem(CLINICIAN_KEY, JSON.stringify(clinician))
  } else {
    localStorage.removeItem(CLINICIAN_KEY)
  }
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  localStorage.removeItem(CLINICIAN_KEY)
  localStorage.removeItem('user')
  localStorage.removeItem('isAuthenticated')
  localStorage.removeItem('isAdmin')
}

function extractErrorMessage(data, fallback) {
  if (data && typeof data === 'object') {
    if (data.errors && typeof data.errors === 'object') {
      const firstField = Object.keys(data.errors)[0]
      if (firstField && Array.isArray(data.errors[firstField]) && data.errors[firstField][0]) {
        return data.errors[firstField][0]
      }
    }
    if (typeof data.message === 'string' && data.message.trim()) {
      return data.message
    }
  }
  return fallback
}

export async function apiRequest(path, { method = 'GET', body = undefined, auth = true } = {}) {
  const headers = {
    Accept: 'application/json',
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }

  if (auth) {
    const token = getStoredToken()
    if (token) {
      headers.Authorization = `Bearer ${token}`
    }
  }

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError('Unable to reach the MoodBridge server. Make sure XAMPP and the backend are running.')
  }

  let data = null
  const contentType = response.headers.get('content-type') || ''
  if (contentType.includes('application/json')) {
    try {
      data = await response.json()
    } catch {
      data = null
    }
  }

  if (!response.ok) {
    if (response.status === 401 && auth) {
      clearSession()
    }
    throw new ApiError(
      extractErrorMessage(data, `Request failed with status ${response.status}.`),
      {
        status: response.status,
        errors: data?.errors || null,
        data,
      },
    )
  }

  return data
}
