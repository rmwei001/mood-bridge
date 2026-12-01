import { ref } from 'vue'
import { defineStore } from 'pinia'
import { apiRequest } from '../services/api'

function computeInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || '?'
}

function normalizePatient(patient) {
  return {
    id: patient.id,
    userId: patient.user_id ?? null,
    name: patient.name || '',
    initials: computeInitials(patient.name || ''),
    email: patient.email || '',
    phone: patient.phone || '',
    medication: patient.medication_information || '',
    therapyStartDate: patient.therapy_start_date || '',
    status: (patient.status || 'pending').toLowerCase(),
    moodEntries: Array.isArray(patient.mood_entries) ? patient.mood_entries : [],
  }
}

export const usePatientsStore = defineStore('patients', () => {
  const patients = ref([])
  const loading = ref(false)
  const loadError = ref('')

  async function fetchPatients() {
    loading.value = true
    loadError.value = ''
    try {
      const response = await apiRequest('/patients')
      const list = Array.isArray(response?.patients) ? response.patients : []
      patients.value = list.map(normalizePatient)
    } catch (error) {
      loadError.value = error instanceof Error ? error.message : 'Could not load patients.'
      throw error
    } finally {
      loading.value = false
    }
  }

  async function addPatient(form) {
    const response = await apiRequest('/patients', {
      method: 'POST',
      body: {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        medication_information: form.medication?.trim() || null,
        therapy_start_date: form.therapyStartDate || null,
      },
    })

    const normalized = normalizePatient(response.patient)
    patients.value = [normalized, ...patients.value]
    return normalized
  }

  async function updatePatient(id, form) {
    const response = await apiRequest(`/patients/${id}`, {
      method: 'POST',
      body: {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        medication_information: form.medication?.trim() || null,
        therapy_start_date: form.therapyStartDate || null,
      },
    })

    const normalized = normalizePatient(response.patient)
    const index = patients.value.findIndex(item => item.id === id)
    if (index !== -1) {
      patients.value[index] = normalized
    }
    return normalized
  }

  async function deactivatePatient(id) {
    const response = await apiRequest(`/patients/${id}/deactivate`, {
      method: 'POST',
    })

    const normalized = normalizePatient(response.patient)
    const index = patients.value.findIndex(item => item.id === id)
    if (index !== -1) {
      patients.value[index] = normalized
    }
    return normalized
  }

  async function deletePatient(id) {
    await apiRequest(`/patients/${id}`, {
      method: 'DELETE',
    })
    patients.value = patients.value.filter(item => item.id !== id)
  }

  async function fetchPatientMoodEntries(id) {
    const response = await apiRequest(`/patients/${id}/mood-entries`)
    const entries = Array.isArray(response?.mood_entries) ? response.mood_entries : []
    const index = patients.value.findIndex(item => item.id === id)
    if (index !== -1) {
      patients.value[index] = {
        ...patients.value[index],
        moodEntries: entries,
      }
    }
    return entries
  }

  function reset() {
    patients.value = []
    loadError.value = ''
    loading.value = false
  }

  return {
    patients,
    loading,
    loadError,
    fetchPatients,
    addPatient,
    updatePatient,
    deactivatePatient,
    deletePatient,
    fetchPatientMoodEntries,
    reset,
  }
})
