<script setup>
defineProps({
  title: {
    type: String,
    required: true,
  },
})
</script>

<template>
  <v-container fluid class="pa-6">
    <v-card rounded="xl" elevation="1" class="pa-6">
      <h1 class="text-h5 font-weight-bold">{{ title }}</h1>
      <p class="text-body-2 mt-3">This section is not available yet.</p>
    </v-card>
  </v-container>
</template>
