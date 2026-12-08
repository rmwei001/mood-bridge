import { ref } from 'vue'
import { defineStore } from 'pinia'
import { apiRequest } from '../services/api'

function normalizeAppointment(item) {
  return {
    id: item.id,
    clinicianId: item.clinician_id,
    patientId: item.patient_id,
    patient: item.patient || null,
    scheduledAt: item.scheduled_at,
    note: item.note || '',
    status: (item.status || 'pending').toLowerCase(),
    suggestedAt: item.suggested_at || null,
    patientResponseNote: item.patient_response_note || '',
  }
}

export const useAppointmentsStore = defineStore('appointments', () => {
  const appointments = ref([])
  const loading = ref(false)
  const loadError = ref('')

  async function fetchAppointments() {
    loading.value = true
    loadError.value = ''
    try {
      const response = await apiRequest('/appointments')
      const list = Array.isArray(response?.appointments) ? response.appointments : []
      appointments.value = list.map(normalizeAppointment)
    } catch (error) {
      loadError.value = error instanceof Error ? error.message : 'Could not load appointments.'
      throw error
    } finally {
      loading.value = false
    }
  }

  async function scheduleAppointment({ patientId, scheduledAt, note }) {
    const response = await apiRequest('/appointments', {
      method: 'POST',
      body: {
        patient_id: Number(patientId),
        scheduled_at: scheduledAt,
        note: note?.trim() || null,
      },
    })

    const created = normalizeAppointment(response.appointment)
    appointments.value = [...appointments.value, created].sort(
      (a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt),
    )

    return {
      appointment: created,
      message: response.message || 'Appointment sent to patient.',
    }
  }

  async function respondToSuggestion(id, { action, scheduledAt = null, note = undefined }) {
    const body = { action }
    if (scheduledAt) body.scheduled_at = scheduledAt
    if (note !== undefined) body.note = note?.trim() || null

    const response = await apiRequest(`/appointments/${id}/respond`, {
      method: 'POST',
      body,
    })

    const updated = normalizeAppointment(response.appointment)
    const index = appointments.value.findIndex(item => item.id === id)
    if (index !== -1) {
      appointments.value[index] = updated
    }

    return {
      appointment: updated,
      message: response.message || 'Appointment updated.',
    }
  }

  async function deleteAppointment(id) {
    await apiRequest(`/appointments/${id}`, { method: 'DELETE' })
    appointments.value = appointments.value.filter(item => item.id !== id)
  }

  function reset() {
    appointments.value = []
    loadError.value = ''
    loading.value = false
  }

  return {
    appointments,
    loading,
    loadError,
    fetchAppointments,
    scheduleAppointment,
    respondToSuggestion,
    deleteAppointment,
    reset,
  }
})
