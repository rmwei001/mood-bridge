<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../services/auth'
import { useAppointmentsStore } from '../stores/appointments'
import { usePatientsStore } from '../stores/patients'
import PatientsView from '../views/profile/PatientsView.vue'
import ProfileSectionView from '../views/profile/ProfileSectionView.vue'
import ScheduleView from '../views/profile/ScheduleView.vue'

const router = useRouter()
const { currentUser, fetchCurrentUser, logout: endSession } = useAuth()
const patientsStore = usePatientsStore()
const appointmentsStore = useAppointmentsStore()

const profileName = computed(() => currentUser.value?.name || currentUser.value?.email || 'Clinician')
const profileInitials = computed(() =>
  profileName.value
    .split(/\s+/)
    .filter(Boolean)
    .map(part => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'C',
)

const drawerOpen = ref(true)
const activeSection = ref('Patients')
const activeView = computed(() => {
  if (activeSection.value === 'Patients') return PatientsView
  if (activeSection.value === 'Schedule') return ScheduleView
  return ProfileSectionView
})
const activeViewProps = computed(() => {
  if (activeSection.value === 'Patients') return { clinicianName: profileName.value }
  if (activeSection.value === 'Schedule') return {}
  return { title: activeSection.value }
})

const navigation = [
  { title: 'Patients', icon: 'mdi-account-multiple-outline' },
  { title: 'Schedule', icon: 'mdi-calendar-clock-outline' },
  { title: 'Analytics', icon: 'mdi-chart-box-outline' },
  { title: 'Notifications', icon: 'mdi-bell-outline' },
]

const settingsNavigation = [
  { title: 'Settings', icon: 'mdi-cog-outline' },
  { title: 'Help', icon: 'mdi-help-circle-outline' },
  { title: 'Contact', icon: 'mdi-headset' },
]

onMounted(async () => {
  try {
    await fetchCurrentUser()
  } catch {
    await endSession()
    router.replace('/login')
  }
})

function selectNavigation(item) {
  activeSection.value = item.title
}

async function logout() {
  await endSession()
  patientsStore.reset()
  appointmentsStore.reset()
  router.replace('/login')
}
</script>

<template>
  <v-layout>
    <v-navigation-drawer v-model="drawerOpen" width="240" elevation="0" border="end" color="white">
      <v-toolbar height="76" color="black" class="px-2">
        <v-img src="/logo1.png" alt="MoodBridge" width="210" height="70" contain class="flex-grow-0"></v-img>
      </v-toolbar>

      <v-divider></v-divider>
      <v-list nav density="comfortable" class="pa-2 mt-4">
        <v-list-subheader>DASHBOARD</v-list-subheader>
        <v-list-item
          v-for="item in navigation"
          :key="item.title"
          :active="activeSection === item.title"
          color="black"
          rounded="lg"
          @click="selectNavigation(item)"
        >
          <template #prepend><v-icon :icon="item.icon"></v-icon></template>
          <v-list-item-title class="text-body-2">{{ item.title }}</v-list-item-title>
          <template #append><v-icon icon="mdi-chevron-right" size="small"></v-icon></template>
        </v-list-item>

        <v-list-subheader class="mt-5">SETTINGS</v-list-subheader>
        <v-list-item
          v-for="item in settingsNavigation"
          :key="item.title"
          :active="activeSection === item.title"
          rounded="lg"
          @click="selectNavigation(item)"
        >
          <template #prepend><v-icon :icon="item.icon"></v-icon></template>
          <v-list-item-title class="text-body-2">{{ item.title }}</v-list-item-title>
          <template #append>
            <v-icon v-if="item.title === 'Settings'" icon="mdi-chevron-right" size="small"></v-icon>
          </template>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>

    <v-main class="bg-grey-lighten-4">
      <v-app-bar height="62" elevation="0" color="white" class="px-4">
        <v-btn icon="mdi-menu" variant="text" aria-label="Toggle navigation" @click="drawerOpen = !drawerOpen"></v-btn>
        <v-spacer></v-spacer>
        <v-btn icon="mdi-cog-outline" variant="text" aria-label="Settings" @click="activeSection = 'Settings'"></v-btn>
        <v-btn icon="mdi-bell-outline" variant="text" aria-label="Notifications" @click="activeSection = 'Notifications'"></v-btn>
        <v-divider vertical class="mx-4"></v-divider>
        <v-btn icon="mdi-logout" variant="text" aria-label="Log out" @click="logout"></v-btn>
        <v-avatar color="grey-lighten-3" size="38">
          <span class="text-body-2">{{ profileInitials }}</span>
        </v-avatar>
        <div class="ml-3 d-flex flex-column"></div>
      </v-app-bar>

      <component :is="activeView" v-bind="activeViewProps"></component>
    </v-main>
  </v-layout>
</template>
