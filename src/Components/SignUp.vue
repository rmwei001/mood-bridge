<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../services/auth'

const name = ref('')
const email = ref('')
const password = ref('')
const passwordConfirmation = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const router = useRouter()
const { signup } = useAuth()

const rules = {
  required: value => !!value || 'Required.',
  min: value => (value?.length || 0) >= 8 || 'Min 8 characters.',
  passwordMatch: value => value === password.value || 'Passwords must match.',
}

function handleSignup() {
  const data = {
    name: name.value,
    email: email.value,
    password: password.value,
    role: 2,
  }

  signup(data).then(() => router.push('/login'))
}
</script>

<template>
  <v-container class="fill-height bg-white">
    <v-row class="fill-height" align="center" justify="center">
      <v-col cols="12" md="6">
        <v-card width="460" max-width="100%" color="black" elevation="2" rounded="xl" class="mx-auto pa-5">
          <h2>Create your account</h2>
          <v-form>

            <div class="mb-1">Full name</div>
            <v-text-field v-model="name" variant="outlined" bg-color="white" :rules="[rules.required]"></v-text-field>

            <div class="mb-1">Email address</div>
            <v-text-field v-model="email" variant="outlined" bg-color="white" :rules="[rules.required]"></v-text-field>

            <div class="mb-1">Password</div>
            <v-text-field v-model="password" :type="showPassword ? 'text' : 'password'" variant="outlined" bg-color="white" :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'" @click:append-inner="showPassword = !showPassword" :rules="[rules.required, rules.min]"></v-text-field>

            <div class="mb-1">Confirm password</div>
            <v-text-field v-model="passwordConfirmation" :type="showConfirmPassword ? 'text' : 'password'" variant="outlined" bg-color="white" :append-inner-icon="showConfirmPassword ? 'mdi-eye-off' : 'mdi-eye'" @click:append-inner="showConfirmPassword = !showConfirmPassword" :rules="[rules.required, rules.passwordMatch]"></v-text-field>

            <v-btn @click="handleSignup" block size="large" rounded="lg" color="buttons">Create Account</v-btn>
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
