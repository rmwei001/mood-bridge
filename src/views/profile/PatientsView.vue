<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { usePatientsStore } from '../../stores/patients'

defineProps({
  clinicianName: {
    type: String,
    default: 'Clinician',
  },
})

const patientsStore = usePatientsStore()

const showSnackbar = ref(false)
const snackbarMessage = ref('')

const patientDialog = ref(false)
const editingPatientId = ref(null)
const patientDialogError = ref('')
const savingPatient = ref(false)
const patientFormRef = ref(null)
const patientForm = ref({ name: '', email: '', phone: '', medication: '', therapyStartDate: '' })

const moodDialog = ref(false)
const moodDialogPatient = ref(null)
const loadingMoods = ref(false)
const moodDialogError = ref('')

const deleteDialog = ref(false)
const patientToDelete = ref(null)
const deletingPatient = ref(false)

const isEditing = computed(() => editingPatientId.value !== null)

const rules = {
  required: value => !!value?.trim() || 'Required.',
  email: value => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value?.trim() || '') || 'Enter a valid email address.',
}

const statistics = computed(() => [
  {
    title: 'Total patients',
    value: patientsStore.patients.length,
    icon: 'mdi-account-multiple-outline',
    color: 'green-darken-2',
  },
  {
    title: 'Active patients',
    value: patientsStore.patients.filter(patient => patient.status === 'active').length,
    icon: 'mdi-account-check-outline',
    color: 'blue-darken-2',
  },
  {
    title: 'Pending patients',
    value: patientsStore.patients.filter(patient => patient.status === 'pending').length,
    icon: 'mdi-account-clock-outline',
    color: 'orange-darken-2',
  },
])

function statusColor(status) {
  if (status === 'active') return 'green-darken-2'
  if (status === 'pending') return 'orange-darken-2'
  return 'grey-darken-1'
}

function formatDateTime(value) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString()
}

function notify(message) {
  snackbarMessage.value = message
  showSnackbar.value = true
}

async function refreshPatients() {
  try {
    await patientsStore.fetchPatients()
  } catch {
    // Error is already captured in patientsStore.loadError.
  }
}

function handleWindowFocus() {
  refreshPatients()
}

onMounted(() => {
  refreshPatients()
  window.addEventListener('focus', handleWindowFocus)
})

onUnmounted(() => {
  window.removeEventListener('focus', handleWindowFocus)
})

function openAddPatient() {
  editingPatientId.value = null
  patientForm.value = { name: '', email: '', phone: '', medication: '', therapyStartDate: '' }
  patientDialogError.value = ''
  patientDialog.value = true
}

function openEditPatient(patient) {
  editingPatientId.value = patient.id
  patientForm.value = {
    name: patient.name,
    email: patient.email,
    phone: patient.phone,
    medication: patient.medication || '',
    therapyStartDate: patient.therapyStartDate || '',
  }
  patientDialogError.value = ''
  patientDialog.value = true
}

async function savePatient() {
  patientDialogError.value = ''
  const validation = await patientFormRef.value?.validate()
  if (validation && !validation.valid) return

  savingPatient.value = true
  try {
    if (isEditing.value) {
      const patient = await patientsStore.updatePatient(editingPatientId.value, patientForm.value)
      patientDialog.value = false
      notify(`${patient.name}'s details updated`)
    } else {
      const patient = await patientsStore.addPatient(patientForm.value)
      patientDialog.value = false
      notify(`${patient.name} added. Verification code sent to ${patient.email}`)
    }
  } catch (error) {
    patientDialogError.value = error instanceof Error ? error.message : 'Could not save patient.'
  } finally {
    savingPatient.value = false
  }
}

async function deactivatePatient(patient) {
  try {
    await patientsStore.deactivatePatient(patient.id)
    notify(`${patient.name} deactivated`)
  } catch (error) {
    notify(error instanceof Error ? error.message : 'Could not deactivate patient.')
  }
}

function confirmDeletePatient(patient) {
  patientToDelete.value = patient
  deleteDialog.value = true
}

async function removePatient() {
  if (!patientToDelete.value) return
  deletingPatient.value = true
  const name = patientToDelete.value.name
  try {
    await patientsStore.deletePatient(patientToDelete.value.id)
    deleteDialog.value = false
    patientToDelete.value = null
    notify(`${name} removed`)
  } catch (error) {
    notify(error instanceof Error ? error.message : 'Could not remove patient.')
  } finally {
    deletingPatient.value = false
  }
}

async function openMoodEntries(patient) {
  moodDialogPatient.value = patient
  moodDialogError.value = ''
  moodDialog.value = true
  loadingMoods.value = true
  try {
    const entries = await patientsStore.fetchPatientMoodEntries(patient.id)
    moodDialogPatient.value = { ...patient, moodEntries: entries }
  } catch (error) {
    moodDialogError.value = error instanceof Error ? error.message : 'Could not load mood entries.'
  } finally {
    loadingMoods.value = false
  }
}
</script>

<template>
  <v-container fluid class="pa-4 pa-md-8">
    <v-card rounded="xl" elevation="1" class="mb-6 overflow-hidden">
      <v-img
        src="/image/image2.jpg"
        height="180"
        cover
        gradient="to right, rgba(0, 0, 0, 0.72), rgba(0, 0, 0, 0.12)"
      >
        <div class="d-flex flex-column justify-center fill-height pa-6 pa-sm-8">
          <h1 class="text-h4 text-sm-h3 font-weight-bold text-white">Welcome back, {{ clinicianName }}</h1>
        </div>
      </v-img>
    </v-card>

    <section aria-label="Patient statistics" class="mb-8">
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

    <header class="d-flex flex-column flex-sm-row align-sm-center justify-space-between ga-4 mb-8">
      <div>
        <h2 class="text-h5 font-weight-bold">Patient overview</h2>
        <p class="text-body-2 text-medium-emphasis mt-2">
          Keep patient details together and follow their shared mood updates.
        </p>
      </div>
      <div class="d-flex align-center ga-3">
        <v-btn
          variant="outlined"
          prepend-icon="mdi-refresh"
          rounded="lg"
          :loading="patientsStore.loading"
          @click="refreshPatients"
        >
          Refresh
        </v-btn>
        <v-btn prepend-icon="mdi-account-plus-outline" color="buttons" rounded="lg" @click="openAddPatient">
          Add patient
        </v-btn>
      </div>
    </header>

    <section aria-label="Patient list">
      <v-alert v-if="patientsStore.loadError" type="error" variant="tonal" class="mb-4">
        {{ patientsStore.loadError }}
      </v-alert>

      <v-progress-linear v-if="patientsStore.loading" indeterminate color="buttons" class="mb-4"></v-progress-linear>

      <v-row v-if="patientsStore.patients.length">
        <v-col v-for="patient in patientsStore.patients" :key="patient.id" cols="12" md="6" xl="4">
          <v-card rounded="xl" elevation="0" border min-height="280" class="pa-5 d-flex flex-column">
            <div class="d-flex align-start justify-space-between ga-2">
              <div class="d-flex align-start overflow-hidden">
                <v-avatar color="green-lighten-5" size="48">
                  <span class="text-body-2 font-weight-bold text-green-darken-3">{{ patient.initials }}</span>
                </v-avatar>
                <div class="ml-3 overflow-hidden">
                  <div class="text-h6 font-weight-bold text-truncate">{{ patient.name }}</div>
                  <div class="text-body-2 text-medium-emphasis text-truncate">{{ patient.email }}</div>
                  <v-chip
                    size="x-small"
                    :color="statusColor(patient.status)"
                    variant="tonal"
                    class="mt-1 text-capitalize"
                  >
                    {{ patient.status }}
                  </v-chip>
                </div>
              </div>

              <v-menu>
                <template #activator="{ props: menuProps }">
                  <v-btn icon="mdi-dots-vertical" variant="text" size="small" v-bind="menuProps"></v-btn>
                </template>
                <v-list density="compact">
                  <v-list-item prepend-icon="mdi-pencil-outline" title="Edit" @click="openEditPatient(patient)"></v-list-item>
                  <v-list-item
                    v-if="patient.status !== 'inactive'"
                    prepend-icon="mdi-account-off-outline"
                    title="Deactivate"
                    @click="deactivatePatient(patient)"
                  ></v-list-item>
                  <v-list-item
                    prepend-icon="mdi-delete-outline"
                    title="Remove"
                    class="text-error"
                    @click="confirmDeletePatient(patient)"
                  ></v-list-item>
                </v-list>
              </v-menu>
            </div>

            <v-divider class="my-4"></v-divider>

            <div class="d-flex flex-column ga-3 flex-grow-1">
              <div v-if="patient.phone" class="d-flex align-start ga-3">
                <v-icon icon="mdi-phone-outline" size="small" color="medium-emphasis"></v-icon>
                <span class="text-body-2">{{ patient.phone }}</span>
              </div>
              <div v-if="patient.medication" class="d-flex align-start ga-3">
                <v-icon icon="mdi-pill" size="small" color="medium-emphasis"></v-icon>
                <span class="text-body-2">{{ patient.medication }}</span>
              </div>
              <div v-if="patient.therapyStartDate" class="d-flex align-start ga-3">
                <v-icon icon="mdi-calendar-outline" size="small" color="medium-emphasis"></v-icon>
                <span class="text-body-2">Therapy started {{ patient.therapyStartDate }}</span>
              </div>

              <v-sheet color="grey-lighten-4" rounded="lg" class="pa-3 mt-auto">
                <div class="d-flex align-center justify-space-between ga-2">
                  <div class="d-flex align-center ga-2">
                    <v-icon icon="mdi-heart-pulse" size="small" color="green-darken-2"></v-icon>
                    <span class="text-body-2 font-weight-medium">Mood updates</span>
                  </div>
                  <v-btn
                    variant="text"
                    size="x-small"
                    color="green-darken-2"
                    @click="openMoodEntries(patient)"
                  >
                    View all ({{ patient.moodEntries.length }})
                  </v-btn>
                </div>

                <template v-if="patient.moodEntries.length">
                  <div class="mt-2 ml-1">
                    <div class="text-body-2 font-weight-bold">
                      {{ patient.moodEntries[0].mood_rating }}
                      <span class="text-caption font-weight-regular text-medium-emphasis ml-1">
                        · {{ formatDateTime(patient.moodEntries[0].created_at) }}
                      </span>
                    </div>
                    <p v-if="patient.moodEntries[0].reflection" class="text-caption text-medium-emphasis mt-1">
                      {{ patient.moodEntries[0].reflection }}
                    </p>
                  </div>
                </template>
                <p v-else class="text-caption text-medium-emphasis mt-1 ml-6">
                  Updates shared by the patient will appear here.
                </p>
              </v-sheet>
            </div>
          </v-card>
        </v-col>
      </v-row>

      <v-card v-else-if="!patientsStore.loading" rounded="xl" elevation="0" border class="pa-8 pa-sm-12 text-center">
        <v-avatar color="green-lighten-5" size="64" class="mb-4">
          <v-icon icon="mdi-account-multiple-outline" color="green-darken-2" size="30"></v-icon>
        </v-avatar>
        <h2 class="text-h6 font-weight-bold">No patients yet</h2>
        <p class="text-body-2 text-medium-emphasis mt-2 mb-5">
          Add a patient to get started. Their profile and shared mood updates will appear here.
        </p>
        <v-btn prepend-icon="mdi-account-plus-outline" color="buttons" rounded="lg" @click="openAddPatient">
          Add your first patient
        </v-btn>
      </v-card>
    </section>
  </v-container>

  <v-snackbar v-model="showSnackbar" location="bottom right" :timeout="3000" color="black" rounded="lg">
    {{ snackbarMessage }}
    <template #actions>
      <v-btn variant="text" @click="showSnackbar = false">Close</v-btn>
    </template>
  </v-snackbar>

  <v-dialog v-model="patientDialog" max-width="540" scrollable>
    <v-card rounded="xl" class="overflow-hidden">
      <div class="d-flex align-start pa-4 bg-grey-lighten-5">
        <v-avatar color="buttons" rounded="lg" size="40">
          <v-icon :icon="isEditing ? 'mdi-account-edit-outline' : 'mdi-account-plus-outline'" color="black"></v-icon>
        </v-avatar>
        <div class="ml-3 flex-grow-1">
          <div class="text-h6 font-weight-bold">{{ isEditing ? 'Edit patient' : 'Add a patient' }}</div>
          <p class="text-caption text-medium-emphasis mt-1">
            {{ isEditing ? 'Update their contact and care details.' : 'Add their contact and care details. An OTP code will be emailed to them.' }}
          </p>
        </div>
        <v-btn
          icon="mdi-close"
          variant="text"
          aria-label="Close dialog"
          @click="patientDialog = false"
        ></v-btn>
      </div>

      <v-divider></v-divider>
      <v-card-text class="pa-4">
        <v-alert v-if="patientDialogError" type="error" variant="tonal" density="compact" class="mb-4">
          {{ patientDialogError }}
        </v-alert>
        <v-form ref="patientFormRef" @submit.prevent="savePatient">
          <div class="text-subtitle-2 font-weight-bold mb-2">Personal details</div>
          <v-row dense>
            <v-col cols="12">
              <v-text-field
                v-model="patientForm.name"
                label="Full name"
                placeholder="Patient’s full name"
                prepend-inner-icon="mdi-account-outline"
                autocomplete="name"
                variant="outlined"
                density="compact"
                hide-details="auto"
                :rules="[rules.required]"
              ></v-text-field>
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="patientForm.email"
                label="Email address"
                placeholder="name@example.com"
                prepend-inner-icon="mdi-email-outline"
                type="email"
                autocomplete="email"
                variant="outlined"
                density="compact"
                hide-details="auto"
                :rules="[rules.required, rules.email]"
              ></v-text-field>
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="patientForm.phone"
                label="Phone number"
                placeholder="+254..."
                prepend-inner-icon="mdi-phone-outline"
                type="tel"
                autocomplete="tel"
                variant="outlined"
                density="compact"
                hide-details="auto"
                :rules="[rules.required]"
              ></v-text-field>
            </v-col>
          </v-row>

          <v-divider class="my-3"></v-divider>
          <div class="text-subtitle-2 font-weight-bold mb-2">Care details <span class="text-medium-emphasis font-weight-regular">· optional</span></div>
          <v-row dense>
            <v-col cols="12">
              <v-textarea
                v-model="patientForm.medication"
                label="Medication information"
                placeholder="Medication name, dosage, or notes"
                prepend-inner-icon="mdi-pill"
                rows="2"
                auto-grow
                variant="outlined"
                density="compact"
                hide-details="auto"
              ></v-textarea>
            </v-col>
            <v-col cols="12" sm="6">
              <v-text-field
                v-model="patientForm.therapyStartDate"
                label="Therapy start date"
                prepend-inner-icon="mdi-calendar-outline"
                type="date"
                variant="outlined"
                density="compact"
                hide-details="auto"
              ></v-text-field>
            </v-col>
          </v-row>

          <v-divider class="my-3"></v-divider>
          <div class="d-flex justify-end ga-2">
            <v-btn variant="text" rounded="lg" @click="patientDialog = false">Cancel</v-btn>
            <v-btn
              type="submit"
              color="buttons"
              rounded="lg"
              :loading="savingPatient"
              :prepend-icon="isEditing ? 'mdi-content-save-outline' : 'mdi-account-plus-outline'"
            >
              {{ isEditing ? 'Save changes' : 'Add patient' }}
            </v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>
  </v-dialog>

  <v-dialog v-model="moodDialog" max-width="560" scrollable>
    <v-card rounded="xl">
      <v-card-title class="d-flex align-center justify-space-between pa-4">
        <span>Mood updates · {{ moodDialogPatient?.name }}</span>
        <v-btn icon="mdi-close" variant="text" @click="moodDialog = false"></v-btn>
      </v-card-title>
      <v-divider></v-divider>
      <v-card-text class="pa-4">
        <v-alert v-if="moodDialogError" type="error" variant="tonal" density="compact" class="mb-3">
          {{ moodDialogError }}
        </v-alert>
        <v-progress-linear v-if="loadingMoods" indeterminate color="buttons" class="mb-3"></v-progress-linear>
        <div v-if="!loadingMoods && (!moodDialogPatient?.moodEntries || !moodDialogPatient.moodEntries.length)" class="text-body-2 text-medium-emphasis py-4 text-center">
          No mood entries logged yet.
        </div>
        <v-list v-else lines="three">
          <v-list-item
            v-for="entry in moodDialogPatient?.moodEntries || []"
            :key="entry.id"
            class="px-0"
          >
            <template #title>
              <span class="font-weight-bold">{{ entry.mood_rating }}</span>
              <span class="text-caption text-medium-emphasis ml-2">{{ formatDateTime(entry.created_at) }}</span>
            </template>
            <template #subtitle>
              <span class="text-body-2">{{ entry.reflection || 'No reflection added.' }}</span>
            </template>
          </v-list-item>
        </v-list>
      </v-card-text>
    </v-card>
  </v-dialog>

  <v-dialog v-model="deleteDialog" max-width="420">
    <v-card rounded="xl" class="pa-4">
      <v-card-title class="text-h6 font-weight-bold">Remove patient?</v-card-title>
      <v-card-text class="text-body-2">
        This will permanently delete <strong>{{ patientToDelete?.name }}</strong> and their mood entries.
      </v-card-text>
      <v-card-actions class="justify-end">
        <v-btn variant="text" @click="deleteDialog = false">Cancel</v-btn>
        <v-btn color="error" variant="flat" :loading="deletingPatient" @click="removePatient">Remove</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
