<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useAppointmentsStore } from '../../stores/appointments'
import { usePatientsStore } from '../../stores/patients'

const appointmentsStore = useAppointmentsStore()
const patientsStore = usePatientsStore()

const showSnackbar = ref(false)
const snackbarMessage = ref('')

const scheduleDialog = ref(false)
const rescheduleTargetId = ref(null)
const formRef = ref(null)
const dialogError = ref('')
const saving = ref(false)
const form = ref({
  patientId: null,
  date: '',
  time: '',
  note: '',
})

const deleteDialog = ref(false)
const appointmentToDelete = ref(null)
const deleting = ref(false)

const isRescheduling = computed(() => rescheduleTargetId.value !== null)

const rules = {
  required: value => (value !== null && value !== undefined && String(value).trim() !== '') || 'Required.',
}

const statistics = computed(() => [
  {
    title: 'Total appointments',
    value: appointmentsStore.appointments.length,
    icon: 'mdi-calendar-month-outline',
    color: 'green-darken-2',
  },
  {
    title: 'Awaiting response',
    value: appointmentsStore.appointments.filter(
      item => item.status === 'pending' || item.status === 'reschedule_requested',
    ).length,
    icon: 'mdi-calendar-clock-outline',
    color: 'orange-darken-2',
  },
  {
    title: 'Accepted',
    value: appointmentsStore.appointments.filter(item => item.status === 'accepted').length,
    icon: 'mdi-calendar-check-outline',
    color: 'blue-darken-2',
  },
])

function statusMeta(status) {
  switch (status) {
    case 'accepted':
      return { color: 'green-darken-2', label: 'Accepted' }
    case 'declined':
      return { color: 'red-darken-2', label: 'Declined' }
    case 'reschedule_requested':
      return { color: 'deep-orange-darken-1', label: 'New time suggested' }
    default:
      return { color: 'orange-darken-2', label: 'Pending' }
  }
}

function formatDateTime(value) {
  if (!value) return ''
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return value
  return parsed.toLocaleString()
}

function notify(message) {
  snackbarMessage.value = message
  showSnackbar.value = true
}

async function refreshAll() {
  try {
    await Promise.all([
      appointmentsStore.fetchAppointments(),
      patientsStore.patients.length ? Promise.resolve() : patientsStore.fetchPatients(),
    ])
  } catch {
    // Error captured in store.
  }
}

function handleWindowFocus() {
  appointmentsStore.fetchAppointments().catch(() => {})
}

onMounted(() => {
  refreshAll()
  window.addEventListener('focus', handleWindowFocus)
})

onUnmounted(() => {
  window.removeEventListener('focus', handleWindowFocus)
})

function defaultDate() {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
  return tomorrow.toISOString().slice(0, 10)
}

function openNewAppointment() {
  rescheduleTargetId.value = null
  form.value = {
    patientId: patientsStore.patients[0]?.id ?? null,
    date: defaultDate(),
    time: '10:00',
    note: '',
  }
  dialogError.value = ''
  scheduleDialog.value = true
}

function openRescheduleDialog(appointment) {
  rescheduleTargetId.value = appointment.id
  const sourceDate = appointment.suggestedAt ? new Date(appointment.suggestedAt) : new Date(appointment.scheduledAt)
  const pad = num => String(num).padStart(2, '0')
  form.value = {
    patientId: appointment.patientId,
    date: `${sourceDate.getFullYear()}-${pad(sourceDate.getMonth() + 1)}-${pad(sourceDate.getDate())}`,
    time: `${pad(sourceDate.getHours())}:${pad(sourceDate.getMinutes())}`,
    note: appointment.note || '',
  }
  dialogError.value = ''
  scheduleDialog.value = true
}

async function saveAppointment() {
  dialogError.value = ''
  const validation = await formRef.value?.validate()
  if (validation && !validation.valid) return

  const localDateTime = new Date(`${form.value.date}T${form.value.time}:00`)
  if (Number.isNaN(localDateTime.getTime()) || localDateTime <= new Date()) {
    dialogError.value = 'Please choose a future date and time.'
    return
  }

  saving.value = true
  try {
    const iso = localDateTime.toISOString()
    if (isRescheduling.value) {
      const result = await appointmentsStore.respondToSuggestion(rescheduleTargetId.value, {
        action: 'reschedule',
        scheduledAt: iso,
        note: form.value.note,
      })
      scheduleDialog.value = false
      notify(result.message)
    } else {
      const result = await appointmentsStore.scheduleAppointment({
        patientId: form.value.patientId,
        scheduledAt: iso,
        note: form.value.note,
      })
      scheduleDialog.value = false
      notify(result.message)
    }
  } catch (error) {
    dialogError.value = error instanceof Error ? error.message : 'Could not save appointment.'
  } finally {
    saving.value = false
  }
}

async function acceptSuggestion(appointment) {
  try {
    const result = await appointmentsStore.respondToSuggestion(appointment.id, {
      action: 'accept_suggestion',
    })
    notify(result.message)
  } catch (error) {
    notify(error instanceof Error ? error.message : 'Could not accept suggested time.')
  }
}

function confirmDelete(appointment) {
  appointmentToDelete.value = appointment
  deleteDialog.value = true
}

async function removeAppointment() {
  if (!appointmentToDelete.value) return
  deleting.value = true
  try {
    await appointmentsStore.deleteAppointment(appointmentToDelete.value.id)
    deleteDialog.value = false
    appointmentToDelete.value = null
    notify('Appointment removed')
  } catch (error) {
    notify(error instanceof Error ? error.message : 'Could not remove appointment.')
  } finally {
    deleting.value = false
  }
}
</script>

<template>
  <v-container fluid class="pa-4 pa-md-8">
    <section aria-label="Appointment statistics" class="mb-8">
      <v-row>
        <v-col v-for="stat in statistics" :key="stat.title" cols="12" sm="4">
          <v-card rounded="xl" elevation="0" border class="pa-4">
            <div class="d-flex align-center">
              <v-avatar color="grey-lighten-4" rounded="lg" size="42">
                <v-icon :icon="stat.icon" :color="stat.color"></v-icon>
              </v-avatar>
              <div class="ml-3">
                <div class="text-body-2 text-medium-emphasis">{{ stat.title }}</div>
                <div class="text-h5 font-weight-bold">{{ stat.value }}</div>
              </div>
            </div>
          </v-card>
        </v-col>
      </v-row>
    </section>

    <header class="d-flex flex-column flex-sm-row align-sm-center justify-space-between ga-4 mb-6">
      <div>
        <h2 class="text-h5 font-weight-bold">Appointments schedule</h2>
        <p class="text-body-2 text-medium-emphasis mt-1">
          Schedule sessions with your patients and review their responses or suggested times.
        </p>
      </div>
      <div class="d-flex align-center ga-3">
        <v-btn
          variant="outlined"
          prepend-icon="mdi-refresh"
          rounded="lg"
          :loading="appointmentsStore.loading"
          @click="refreshAll"
        >
          Refresh
        </v-btn>
        <v-btn
          prepend-icon="mdi-calendar-plus"
          color="buttons"
          rounded="lg"
          :disabled="!patientsStore.patients.length"
          @click="openNewAppointment"
        >
          Schedule appointment
        </v-btn>
      </div>
    </header>

    <v-alert v-if="appointmentsStore.loadError" type="error" variant="tonal" class="mb-4">
      {{ appointmentsStore.loadError }}
    </v-alert>

    <v-progress-linear v-if="appointmentsStore.loading" indeterminate color="buttons" class="mb-4"></v-progress-linear>

    <v-row v-if="appointmentsStore.appointments.length">
      <v-col v-for="item in appointmentsStore.appointments" :key="item.id" cols="12" md="6" xl="4">
        <v-card rounded="xl" elevation="0" border class="pa-5 d-flex flex-column h-100">
          <div class="d-flex align-start justify-space-between ga-2">
            <div>
              <div class="text-h6 font-weight-bold">{{ item.patient?.name || 'Patient' }}</div>
              <div class="text-body-2 text-medium-emphasis">{{ item.patient?.email }}</div>
            </div>
            <v-chip
              size="small"
              :color="statusMeta(item.status).color"
              variant="tonal"
            >
              {{ statusMeta(item.status).label }}
            </v-chip>
          </div>

          <v-divider class="my-4"></v-divider>

          <div class="d-flex flex-column ga-2 flex-grow-1">
            <div class="d-flex align-center ga-2">
              <v-icon icon="mdi-calendar-clock" size="small" color="green-darken-2"></v-icon>
              <span class="text-body-2 font-weight-medium">{{ formatDateTime(item.scheduledAt) }}</span>
            </div>

            <div v-if="item.note" class="text-body-2 text-medium-emphasis mt-1">
              Note: {{ item.note }}
            </div>

            <v-alert
              v-if="item.status === 'reschedule_requested' && item.suggestedAt"
              type="warning"
              variant="tonal"
              density="compact"
              class="mt-2"
            >
              <div class="text-body-2 font-weight-bold">
                Suggested time: {{ formatDateTime(item.suggestedAt) }}
              </div>
              <div v-if="item.patientResponseNote" class="text-caption mt-1">
                "{{ item.patientResponseNote }}"
              </div>
            </v-alert>

            <div v-else-if="item.patientResponseNote" class="text-caption text-medium-emphasis mt-1">
              Patient note: "{{ item.patientResponseNote }}"
            </div>
          </div>

          <v-divider class="my-4"></v-divider>

          <div class="d-flex flex-wrap justify-end ga-2">
            <v-btn
              v-if="item.status === 'reschedule_requested' && item.suggestedAt"
              size="small"
              color="buttons"
              variant="flat"
              @click="acceptSuggestion(item)"
            >
              Accept suggested time
            </v-btn>
            <v-btn
              v-if="item.status === 'reschedule_requested' || item.status === 'declined'"
              size="small"
              variant="outlined"
              @click="openRescheduleDialog(item)"
            >
              Propose new time
            </v-btn>
            <v-btn
              size="small"
              color="error"
              variant="text"
              @click="confirmDelete(item)"
            >
              Remove
            </v-btn>
          </div>
        </v-card>
      </v-col>
    </v-row>

    <v-card v-else-if="!appointmentsStore.loading" rounded="xl" elevation="0" border class="pa-8 pa-sm-12 text-center">
      <v-avatar color="green-lighten-5" size="64" class="mb-4">
        <v-icon icon="mdi-calendar-blank-outline" color="green-darken-2" size="30"></v-icon>
      </v-avatar>
      <h3 class="text-h6 font-weight-bold">No appointments scheduled</h3>
      <p class="text-body-2 text-medium-emphasis mt-2 mb-5">
        {{ patientsStore.patients.length ? 'Schedule an appointment with a patient and they will receive an email and in-app notification.' : 'Add a patient first before scheduling an appointment.' }}
      </p>
      <v-btn
        prepend-icon="mdi-calendar-plus"
        color="buttons"
        rounded="lg"
        :disabled="!patientsStore.patients.length"
        @click="openNewAppointment"
      >
        Schedule your first appointment
      </v-btn>
    </v-card>
  </v-container>

  <v-snackbar v-model="showSnackbar" location="bottom right" :timeout="3500" color="black" rounded="lg">
    {{ snackbarMessage }}
    <template #actions>
      <v-btn variant="text" @click="showSnackbar = false">Close</v-btn>
    </template>
  </v-snackbar>

  <v-dialog v-model="scheduleDialog" max-width="480">
    <v-card rounded="xl" class="pa-4">
      <v-card-title class="text-h6 font-weight-bold">
        {{ isRescheduling ? 'Propose new appointment time' : 'Schedule appointment' }}
      </v-card-title>
      <v-card-text>
        <v-alert v-if="dialogError" type="error" variant="tonal" density="compact" class="mb-4">
          {{ dialogError }}
        </v-alert>
        <v-form ref="formRef" @submit.prevent="saveAppointment">
          <v-select
            v-if="!isRescheduling"
            v-model="form.patientId"
            :items="patientsStore.patients"
            item-title="name"
            item-value="id"
            label="Patient"
            variant="outlined"
            density="compact"
            class="mb-3"
            :rules="[rules.required]"
          ></v-select>

          <v-row dense>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.date"
                type="date"
                label="Date"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              ></v-text-field>
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="form.time"
                type="time"
                label="Time"
                variant="outlined"
                density="compact"
                :rules="[rules.required]"
              ></v-text-field>
            </v-col>
          </v-row>

          <v-textarea
            v-model="form.note"
            label="Note (optional)"
            rows="2"
            variant="outlined"
            density="compact"
            class="mt-2"
          ></v-textarea>

          <div class="d-flex justify-end ga-2 mt-3">
            <v-btn variant="text" @click="scheduleDialog = false">Cancel</v-btn>
            <v-btn type="submit" color="buttons" rounded="lg" :loading="saving">
              {{ isRescheduling ? 'Send new time' : 'Send appointment' }}
            </v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>
  </v-dialog>

  <v-dialog v-model="deleteDialog" max-width="400">
    <v-card rounded="xl" class="pa-4">
      <v-card-title class="text-h6 font-weight-bold">Remove appointment?</v-card-title>
      <v-card-text class="text-body-2">
        Remove the appointment with <strong>{{ appointmentToDelete?.patient?.name || 'this patient' }}</strong>?
      </v-card-text>
      <v-card-actions class="justify-end">
        <v-btn variant="text" @click="deleteDialog = false">Cancel</v-btn>
        <v-btn color="error" variant="flat" :loading="deleting" @click="removeAppointment">Remove</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
