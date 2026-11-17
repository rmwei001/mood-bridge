<script setup>
import { computed, ref } from 'vue'
import { usePatientsStore } from '../../stores/patients'

const props = defineProps({
  email: {
    type: String,
    required: true,
  },
})

const patientsStore = usePatientsStore()
patientsStore.initialize(props.email)

const showSnackbar = ref(false)
const snackbarMessage = ref('')
const addPatientDialog = ref(false)
const addPatientError = ref('')
const patientForm = ref({ name: '', email: '', phone: '' })
const summaryCards = computed(() => [
  {
    title: 'Active Patients',
    value: String(patientsStore.patients.length),
    icon: 'mdi-account-multiple-outline',
    description: 'This week',
  },
  {
    title: 'Needs Attention',
    value: '03',
    icon: 'mdi-account-alert-outline',
    badge: '2 moods drops',
    secondaryBadge: '1 missed meds',
    color: 'error',
  },
  {
    title: 'Reports Generated',
    value: '12',
    icon: 'mdi-file-document-outline',
    badge: 'Reports ready',
    color: 'info',
  },
])

function notify(message) {
  snackbarMessage.value = message
  showSnackbar.value = true
}

function openReports(patient) { notify(`Opening reports for ${patient.name}`) }
function openMessages(patient) { notify(`Opening messages for ${patient.name}`) }
function openPatientDetails(patient) { notify(`Viewing ${patient.name}'s profile`) }

function openAddPatient() {
  patientForm.value = { name: '', email: '', phone: '' }
  addPatientError.value = ''
  addPatientDialog.value = true
}

function addPatient() {
  addPatientError.value = ''

  try {
    const patient = patientsStore.addPatient(patientForm.value)
    addPatientDialog.value = false
    notify(`${patient.name} added to your patients`)
  } catch (error) {
    addPatientError.value = error instanceof Error ? error.message : 'Could not add this patient.'
  }
}
</script>

<template>
  <v-container fluid class="pa-6">
    <v-card rounded="xl" elevation="1" class="mb-5 overflow-hidden">
      <v-img
        src="/image/image2.jpg"
        height="180"
        cover
        gradient="to right, rgba(0, 0, 0, 0.72), rgba(0, 0, 0, 0.12)"
      >
        <div class="d-flex flex-column justify-center fill-height pa-6 pa-sm-8">
          <h1 class="text-h4 text-sm-h3 font-weight-bold text-white">Welcome back</h1>
        </div>
      </v-img>
    </v-card>

    <section>
      <h2 class="text-h6 font-weight-bold mb-4">Summary</h2>
      <v-row>
        <v-col v-for="card in summaryCards" :key="card.title" cols="12" sm="6" md="4">
          <v-card
            rounded="xl"
            elevation="1"
            border
            min-height="148"
            class="pa-4"
            @click="notify(`${card.title} selected`)"
          >
            <div class="d-flex align-center">
              <v-avatar rounded="lg" color="grey-lighten-4" size="34">
                <v-icon :icon="card.icon" color="black"></v-icon>
              </v-avatar>
              <span class="text-body-1 font-weight-medium ml-3">{{ card.title }}</span>
              <v-spacer></v-spacer>
              <v-icon icon="mdi-chevron-right"></v-icon>
            </div>
            <div class="text-h4 font-weight-bold mt-2">{{ card.value }}</div>
            <div class="d-flex align-center flex-wrap ga-2 mt-2">
              <v-chip v-if="card.badge" size="small" :color="card.color" variant="flat">{{ card.badge }}</v-chip>
              <span v-if="card.description" class="text-caption">{{ card.description }}</span>
              <v-chip v-if="card.secondaryBadge" size="small" color="grey-lighten-3" variant="flat">
                {{ card.secondaryBadge }}
              </v-chip>
            </div>
          </v-card>
        </v-col>
      </v-row>
    </section>

    <section class="mt-6">
      <div class="d-flex align-center justify-space-between mb-4">
        <h2 class="text-h6 font-weight-bold">Patient Overview</h2>
        <v-btn prepend-icon="mdi-account-plus-outline" color="buttons" @click="openAddPatient">Add Patient</v-btn>
      </div>
      <v-alert v-if="patientsStore.loadError" type="error" variant="tonal" class="mb-4">
        {{ patientsStore.loadError }}
      </v-alert>
      <v-row>
        <v-col v-for="patient in patientsStore.patients" :key="patient.id" cols="12" md="4">
          <v-card rounded="xl" elevation="1" border min-height="220" class="pa-4 d-flex flex-column">
            <div class="d-flex align-center">
              <v-avatar color="grey-lighten-3" size="38">
                <span class="text-caption font-weight-bold">{{ patient.initials }}</span>
              </v-avatar>
              <div class="ml-2">
                <span class="text-h6 font-weight-bold">{{ patient.name }}</span>
                <div v-if="patient.email" class="text-caption text-blue-grey">{{ patient.email }}</div>
                <div v-if="patient.phone" class="text-caption text-blue-grey">{{ patient.phone }}</div>
              </div>
            </div>

            <div class="mt-3 d-flex flex-column">
              <span class="text-caption text-blue-grey">Status:</span>
              <span class="text-body-1 font-weight-medium">{{ patient.status }}</span>
            </div>

            <div class="d-flex flex-wrap ga-2 mt-3">
              <v-chip variant="outlined" color="black" size="small" rounded="sm">
                <v-icon icon="mdi-pill" start size="small"></v-icon>
                {{ patient.adherence }} adherence
              </v-chip>
              <v-chip variant="outlined" color="black" size="small" rounded="sm">
                <v-icon icon="mdi-clock-outline" start size="small"></v-icon>
                Last log: {{ patient.lastLog }}
              </v-chip>
            </div>

            <v-spacer></v-spacer>
            <div class="d-flex justify-end ga-2 mt-3">
              <v-btn icon="mdi-file-document-outline" variant="outlined" size="small" @click="openReports(patient)"></v-btn>
              <v-btn icon="mdi-message-text-outline" variant="outlined" size="small" @click="openMessages(patient)"></v-btn>
              <v-btn icon="mdi-eye-outline" variant="outlined" size="small" @click="openPatientDetails(patient)"></v-btn>
            </div>
          </v-card>
        </v-col>
      </v-row>
    </section>
  </v-container>

  <v-snackbar v-model="showSnackbar" location="bottom right" :timeout="2500" color="black" rounded="lg">
    {{ snackbarMessage }}
    <template #actions>
      <v-btn variant="text" @click="showSnackbar = false">Close</v-btn>
    </template>
  </v-snackbar>

  <v-dialog v-model="addPatientDialog" max-width="520">
    <v-card rounded="xl">
      <v-card-title class="text-h5 font-weight-bold pa-6 pb-2">Add a new patient</v-card-title>
      <v-card-text class="px-6">
        <p class="text-body-2 text-medium-emphasis mb-5">Enter the patient’s contact details to add them to your dashboard.</p>
        <v-alert v-if="addPatientError" type="error" variant="tonal" class="mb-4">{{ addPatientError }}</v-alert>
        <v-form @submit.prevent="addPatient">
          <v-text-field v-model="patientForm.name" label="Full name" autocomplete="name" required></v-text-field>
          <v-text-field v-model="patientForm.email" label="Email address" type="text" inputmode="email" autocomplete="email" required></v-text-field>
          <v-text-field v-model="patientForm.phone" label="Phone number (optional)" type="tel" autocomplete="tel"></v-text-field>
          <div class="d-flex justify-end ga-2 mt-2">
            <v-btn variant="text" @click="addPatientDialog = false">Cancel</v-btn>
            <v-btn type="submit" color="buttons">Add Patient</v-btn>
          </div>
        </v-form>
      </v-card-text>
    </v-card>
  </v-dialog>
</template>
