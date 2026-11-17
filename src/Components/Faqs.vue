
<script setup>
import { ref } from 'vue'

const openPanels = ref([0, 1, 2, 3])

const faqs = [
  {
    question: 'What is MoodBridge?',
    answer:
      'MoodBridge is a mental health platform designed to connect patients and clinicians through mood tracking and continued support between therapy sessions.',
  },
  {
    question: 'How does it work?',
    answer:
      'MoodBridge is designed to help patients record their emotional experiences and share relevant updates with their clinician between therapy sessions.',
  },
  {
    question: 'Is my data safe?',
    answer:
      'Your privacy matters. Please refer to the MoodBridge privacy policy for confirmed information about how personal data is collected, used, stored, and protected.',
  },
  {
    question: 'Can I connect with my clinician?',
    answer:
      'MoodBridge is designed to support patient-clinician connections. Contact your care provider for guidance on the connection process available in your version of the platform.',
  },
]
</script>

<template>
  <v-sheet color="white">
    <!-- Page heading -->
    <v-sheet color="primary" class="py-16 position-relative overflow-hidden">
      <v-img src="/parallax2.jpg" cover class="position-absolute top-0 left-0 w-100 h-100" alt=""></v-img>
      <div class="position-absolute top-0 left-0 w-100 h-100 bg-primary" style="opacity: 0.75"></div>
      <v-container class="text-center position-relative">
        <h1 class="text-h2 font-weight-bold text-white mb-5">Frequently Asked Questions</h1>
        <v-breadcrumbs :items="[{ title: 'Home', href: '/' }, { title: 'FAQs', disabled: true }]" class="justify-center pa-0" density="compact"></v-breadcrumbs>
      </v-container>
    </v-sheet>

    <v-sheet class="pa-6 pa-md-12">
      <v-container fluid>
        <v-card color="primary">
          <v-row class="ma-0">
            <!-- Left column -->
            <v-col cols="12" md="6" class="d-flex flex-column">
              <h1 class="text-h3 mb-4">Frequently Asked Questions</h1>
              <p class="text-body-2 mb-6">MoodBridge is a mental health platform designed to connect patients and clinicians through mood tracking and continued support between therapy sessions. Discover more about how the platform works.</p>

              <!-- Request a Demo card -->
              <v-card color="secondary" variant="flat" rounded="lg" class="my-auto pa-4">
                <h2 class="mb-3">Request a Demo</h2>
                <p class="mb-4">Discover how MoodBridge can support continued communication between patients and clinicians throughout their mental health journey.</p>
                <v-btn color="buttons" variant="flat" rounded="pill" to="/contact">Request a Demo</v-btn>
              </v-card>
            </v-col>

            <!-- Right column:FAQ-->
            <v-col cols="12" md="6">
              <v-expansion-panels v-model="openPanels" multiple variant="accordion">
                <v-expansion-panel v-for="(faq, index) in faqs" :key="faq.question" :value="index" bg-color="secondary" elevation="0" rounded="lg" class="mb-3">
                  <v-expansion-panel-title expand-icon="mdi-chevron-up" collapse-icon="mdi-chevron-up">{{ faq.question }}</v-expansion-panel-title>

                  <v-expansion-panel-text>
                    <p>{{ faq.answer }}</p>
                  </v-expansion-panel-text>
                </v-expansion-panel>
              </v-expansion-panels>
            </v-col>
          </v-row>
        </v-card>
      </v-container>
    </v-sheet>
  </v-sheet>
</template>
