<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '../services/auth'

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const router = useRouter()
const { login } = useAuth()

const rules = {
  required: value => !!value || 'Required.',
  min: value => (value?.length || 0) >= 8 || 'Min 8 characters.',
}

function handleLogin() {
  const data = {
    email: email.value,
    password: password.value,
  }

  login(data)
  router.push('/profile').then(() => {
    router.go(0)
  })
}
</script>

<template>
    <v-container class="fill-height bg-white">
    <v-row class="fill-height" align="center" justify="center">
      <v-col cols="12" md="6">
        <v-card width="460" max-width="100%" color="black" elevation="2" rounded="xl" class="mx-auto pa-5">
          <h2>Welcome Back</h2>
      <v-form>
        <div class="mb-1">Email address</div>
        <v-text-field v-model="email" variant="outlined" bg-color="white" :rules="[rules.required]"></v-text-field>

        <div class="mb-1">Password</div>
        <v-text-field v-model="password" :type="showPassword ? 'text' : 'password'" variant="outlined" bg-color="white" :append-inner-icon="showPassword ? 'mdi-eye-off' : 'mdi-eye'" @click:append-inner="showPassword = !showPassword" :rules="[rules.required, rules.min]"></v-text-field>

        <v-btn @click="handleLogin" block size="large" rounded="lg" color="buttons">Log In</v-btn>
      </v-form>

      <div class="text-center mt-7">
        Don't have an account?
        <router-link to="/signup" class="text-buttons">Create account</router-link>
      </div>
    </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
