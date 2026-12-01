<script setup>
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ApiError } from '../services/api'
import { useAuth } from '../services/auth'

const formRef = ref(null)
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const resending = ref(false)
const errorMessage = ref('')
const infoMessage = ref('')
const showResendVerification = ref(false)

const route = useRoute()
const router = useRouter()
const { login, resendVerification } = useAuth()

const rules = {
  required: value => !!value?.trim() || 'Required.',
  email: value => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value?.trim() || '') || 'Enter a valid email address.',
  min: value => (value?.length || 0) >= 8 || 'Min 8 characters.',
}

const verificationBanner = computed(() => {
  const status = route.query.verified
  if (status === '1') {
    return { type: 'success', text: 'Email verified successfully! You can now log in to your account.' }
  }
  if (status === 'already') {
    return { type: 'info', text: 'Your email address is already verified. Please log in.' }
  }
  if (status === 'expired' || status === 'invalid' || status === 'error') {
    return { type: 'warning', text: 'The verification link is invalid or has expired. Enter your email to resend it.' }
  }
  if (route.query.registered === '1') {
    return { type: 'info', text: 'Verification email sent! Please verify your email address before logging in.' }
  }
  return null
})

onMounted(() => {
  if (typeof route.query.email === 'string' && route.query.email.trim()) {
    email.value = route.query.email.trim()
  }
  if (route.query.verified === 'expired' || route.query.verified === 'invalid') {
    showResendVerification.value = true
  }
})

async function handleLogin() {
  errorMessage.value = ''
  infoMessage.value = ''

  const validation = await formRef.value?.validate()
  if (validation && !validation.valid) return

  loading.value = true
  try {
    await login({
      email: email.value,
      password: password.value,
    })
    router.push('/profile')
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Login failed.'
    if (error instanceof ApiError && error.status === 403 && error.data?.email_verified === false) {
      showResendVerification.value = true
    }
  } finally {
    loading.value = false
  }
}

async function handleResendVerification() {
  errorMessage.value = ''
  infoMessage.value = ''

  if (!email.value.trim()) {
    errorMessage.value = 'Enter your email address first so we can resend the verification link.'
    return
  }

  resending.value = true
  try {
    const response = await resendVerification(email.value)
    infoMessage.value = response?.message || 'Verification email sent.'
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : 'Unable to resend verification email.'
  } finally {
    resending.value = false
  }
}
</script>

<template>
  <v-container class="fill-height bg-white">
    <v-row class="fill-height" align="center" justify="center">
      <v-col cols="12" md="6">
        <v-card width="460" max-width="100%" color="black" elevation="2" rounded="xl" class="mx-auto pa-5">
          <h2>Welcome Back</h2>

          <v-alert
            v-if="verificationBanner"
            :type="verificationBanner.type"
            variant="tonal"
            density="compact"
            class="mt-4"
          >
            {{ verificationBanner.text }}
          </v-alert>

          <v-alert v-if="errorMessage" type="error" variant="tonal" density="compact" class="mt-4">
            {{ errorMessage }}
          </v-alert>

          <v-alert v-if="infoMessage" type="success" variant="tonal" density="compact" class="mt-4">
            {{ infoMessage }}
          </v-alert>

          <v-form ref="formRef" class="mt-4" @submit.prevent="handleLogin">
            <div class="mb-1">Email address</div>
            <v-text-field
              v-model="email"
              type="email"
              variant="outlined"
              bg-color="white"
              :rules="[rules.required, rules.email]"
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

            <v-btn
              type="submit"
              :loading="loading"
              block
              size="large"
              rounded="lg"
              color="buttons"
            >
              Log In
            </v-btn>
          </v-form>

          <div v-if="showResendVerification" class="text-center mt-4">
            <v-btn
              variant="text"
              color="buttons"
              size="small"
              :loading="resending"
              @click="handleResendVerification"
            >
              Resend verification email
            </v-btn>
          </div>

          <div class="text-center mt-7">
            Don't have an account?
            <router-link to="/signup" class="text-buttons">Create account</router-link>
          </div>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
