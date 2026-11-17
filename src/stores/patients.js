import { ref } from 'vue'
import { defineStore } from 'pinia'

const defaultPatients = [
  { id: 1, name: 'Jane Doe', initials: 'JD', status: 'Stable', adherence: '98%', lastLog: '2 hours ago', attention: false, medicationIssue: false, newEntry: false },
  { id: 2, name: 'John Smith', initials: 'JS', status: 'Stable', adherence: '98%', lastLog: '2 hours ago', attention: true, medicationIssue: false, newEntry: false },
  { id: 3, name: 'Jack Doe', initials: 'JD', status: 'Stable', adherence: '98%', lastLog: '2 hours ago', attention: true, medicationIssue: false, newEntry: true },
  { id: 4, name: 'Mike Dane', initials: 'MD', status: 'Stable', adherence: '98%', lastLog: '2 hours ago', attention: false, medicationIssue: true, newEntry: false },
  { id: 5, name: 'Sara Cole', initials: 'SC', status: 'Stable', adherence: '98%', lastLog: '2 hours ago', attention: true, medicationIssue: false, newEntry: false },
  { id: 6, name: 'Lilly Evans', initials: 'LE', status: 'Stable', adherence: '98%', lastLog: '2 hours ago', attention: false, medicationIssue: false, newEntry: false },
]

export const usePatientsStore = defineStore('patients', () => {
  const patients = ref([...defaultPatients])
  const loadError = ref('')
  let initializedEmail = ''
  let storageKey = ''

  function initialize(email) {
    if (initializedEmail === email) return

    initializedEmail = email
    storageKey = `moodBridgePatients:${email.toLowerCase()}`
    loadError.value = ''

    let savedPatients
    try {
      savedPatients = localStorage.getItem(storageKey)
    } catch (error) {
      loadError.value = error instanceof Error ? error.message : 'Could not load saved patients.'
      patients.value = [...defaultPatients]
      return
    }

    if (!savedPatients) {
      patients.value = [...defaultPatients]
      return
    }

    try {
      const parsedPatients = JSON.parse(savedPatients)
      if (
        !Array.isArray(parsedPatients) ||
        parsedPatients.some(patient =>
          !patient ||
          typeof patient.id !== 'number' ||
          typeof patient.name !== 'string' ||
          typeof patient.email !== 'string'
        )
      ) {
        throw new Error('Saved patient data is invalid.')
      }

      patients.value = [...defaultPatients, ...parsedPatients]
    } catch (error) {
      loadError.value = error instanceof Error ? error.message : 'Could not load saved patients.'
      patients.value = [...defaultPatients]
    }
  }

  function addPatient(form) {
    const name = form.name
    const email = form.email.toLowerCase()
    const phone = form.phone

    if (!name || !email) {
      throw new Error('Enter the patient’s name and email address.')
    }

    if (patients.value.some(patient => patient.email?.toLowerCase() === email)) {
      throw new Error('A patient with this email address already exists.')
    }

    const patient = {
      id: Math.max(0, ...patients.value.map(item => item.id)) + 1,
      name,
      initials: name.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase(),
      email,
      phone,
      status: 'Stable',
      adherence: '—',
      lastLog: 'No logs yet',
      attention: false,
      medicationIssue: false,
      newEntry: true,
      isAdded: true,
    }
    const savedPatients = [...patients.value.filter(item => item.isAdded), patient]

    try {
      localStorage.setItem(storageKey, JSON.stringify(savedPatients))
    } catch (error) {
      throw new Error(error instanceof Error ? `Could not save this patient: ${error.message}` : 'Could not save this patient.')
    }

    patients.value.push(patient)
    return patient
  }

  return { patients, loadError, initialize, addPatient }
})
