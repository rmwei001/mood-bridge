import { ref } from 'vue'
import {
  apiRequest,
  clearSession,
  getStoredClinician,
  getStoredToken,
  getStoredUser,
  setSession,
} from './api'

const currentUser = ref(getStoredUser())
const currentClinician = ref(getStoredClinician())
const isAuthenticated = ref(Boolean(getStoredToken() && currentUser.value))

export function useAuth() {
  async function login(credentials) {
    if (!credentials?.email || !credentials?.password) {
      throw new Error('Email and password are required.')
    }

    const response = await apiRequest('/login', {
      method: 'POST',
      auth: false,
      body: {
        email: credentials.email.trim(),
        password: credentials.password,
      },
    })

    setSession({
      token: response.token,
      user: response.user,
      clinician: response.clinician || response.user?.clinician || null,
    })

    currentUser.value = response.user
    currentClinician.value = response.clinician || response.user?.clinician || null
    isAuthenticated.value = true

    return response
  }

  async function signup(data) {
    return apiRequest('/register', {
      method: 'POST',
      auth: false,
      body: {
        name: data.name.trim(),
        email: data.email.trim(),
        phone: data.phone.trim(),
        license_number: data.license_number.trim(),
        password: data.password,
        password_confirmation: data.password_confirmation,
      },
    })
  }

  async function resendVerification(email) {
    return apiRequest('/resend-clinician-verification', {
      method: 'POST',
      auth: false,
      body: { email: email.trim() },
    })
  }

  async function fetchCurrentUser() {
    const response = await apiRequest('/me')
    setSession({
      token: getStoredToken(),
      user: response.user,
      clinician: response.clinician || response.user?.clinician || null,
    })
    currentUser.value = response.user
    currentClinician.value = response.clinician || response.user?.clinician || null
    isAuthenticated.value = true
    return response
  }

  async function logout() {
    try {
      if (getStoredToken()) {
        await apiRequest('/logout', { method: 'POST' })
      }
    } catch {
      // Clear local session even if token was already invalidated on the server.
    } finally {
      clearSession()
      currentUser.value = null
      currentClinician.value = null
      isAuthenticated.value = false
    }
  }

  return {
    currentUser,
    currentClinician,
    isAuthenticated,
    login,
    signup,
    resendVerification,
    fetchCurrentUser,
    logout,
  }
}
