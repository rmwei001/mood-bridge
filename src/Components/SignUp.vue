<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../services/auth'

const formRef = ref(null)
const name = ref('')
const email = ref('')
const phone = ref('')
const licenseNumber = ref('')
const password = ref('')
const passwordConfirmation = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const loading = ref(false)
const errorMessage = ref('')
const successMessage = ref('')

const router = useRouter()
const { signup } = useAuth()

const rules = {
  required: value => !!value?.trim() || 'Required.',
  email: value => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value?.trim() || '') || 'Enter a valid email address.',
  min: value => (value?.length || 0) >= 8 || 'Min 8 characters.',
  passwordMatch: value => value === password.value || 'Passwords must match.',
}

async function handleSignup() {
  errorMessage.value = ''
  successMessage.value = ''

  const validation = await formRef.value?.validate()
  if (validation && !validation.valid) return

  loading.value = true
  try {
    const response = await signup({
      name: name.value,
      email: email.value,
      phone: phone.value,
      license_number: licenseNumber.value,
      password: password.value,
      password_confirmation: passwordConfirmation.value,
    })

    successMessage.value =
      response?.message || 'Account created. Please check your email to verify your account before logging in.'

    setTimeout(() => {
      router.push({ path: '/login', query: { registered: '1', email: email.value.trim() } })
    }, 1500)
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Unable to create account.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <v-container class="fill-height bg-white">
    <v-row class="fill-height" align="center" justify="center">
      <v-col cols="12" md="6">
        <v-card width="480" max-width="100%" color="black" elevation="2" rounded="xl" class="mx-auto pa-5">
          <h2>Create your clinician account</h2>

          <v-alert v-if="errorMessage" type="error" variant="tonal" density="compact" class="mt-4">
            {{ errorMessage }}
          </v-alert>
          <v-alert v-if="successMessage" type="success" variant="tonal" density="compact" class="mt-4">
            {{ successMessage }}
          </v-alert>

          <v-form ref="formRef" class="mt-4" @submit.prevent="handleSignup">
            <div class="mb-1">Full name</div>
            <v-text-field
              v-model="name"
              variant="outlined"
              bg-color="white"
              :rules="[rules.required]"
            ></v-text-field>

            <div class="mb-1">Email address</div>
            <v-text-field
              v-model="email"
              type="email"
              variant="outlined"
              bg-color="white"
              :rules="[rules.required, rules.email]"
            ></v-text-field>

            <div class="mb-1">Phone number</div>
            <v-text-field
              v-model="phone"
              type="tel"
              variant="outlined"
              bg-color="white"
              :rules="[rules.required]"
            ></v-text-field>

            <div class="mb-1">License number</div>
            <v-text-field
              v-model="licenseNumber"
              variant="outlined"
              bg-color="white"
              :rules="[rules.required]"
            ></v-text-field>

            <div class="mb-1">Password</div>
            <v-text-field
              v-model="password"
              :type="showPassword ? 'text' : 'password'"
              variant="outlined"
              bg-color="white"
              :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'"
              :rules="[rules.required, rules.min]"
              @click:append-inner="showPassword = !showPassword"
            ></v-text-field>

            <div class="mb-1">Confirm password</div>
            <v-text-field
              v-model="passwordConfirmation"
              :type="showConfirmPassword ? 'text' : 'password'"
              variant="outlined"
              bg-color="white"
              :append-inner-icon="showConfirmPassword ? 'mdi-eye-off' : 'mdi-eye'"
              :rules="[rules.required, rules.passwordMatch]"
              @click:append-inner="showConfirmPassword = !showConfirmPassword"
            ></v-text-field>

            <v-btn
              type="submit"
              :loading="loading"
              block
              size="large"
              rounded="lg"
              color="buttons"
            >
              Create Account
            </v-btn>
          </v-form>

          <div class="text-center mt-4">
            Already have an account?
            <router-link to="/login" class="text-buttons">Log in</router-link>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
