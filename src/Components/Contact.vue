
<template>
  <v-sheet>
    <!-- Page heading -->
    <v-sheet color="primary" class="py-16 position-relative overflow-hidden">
      <v-img src="/parallax1.jpg" cover class="position-absolute top-0 left-0 w-100 h-100"></v-img>
      <div class="position-absolute top-0 left-0 w-100 h-100 bg-primary" style="opacity: 0.75"></div>
      <v-container class="text-center position-relative">
        <h1 class="text-h2 mb-5">Contact Us</h1>
        <v-breadcrumbs :items="[{ title: 'Home', href: '/' }, { title: 'Contact Us', disabled: true }]" class="justify-center pa-0" density="compact"></v-breadcrumbs>
      </v-container>
    </v-sheet>

    <!-- Contact section -->
    <v-container class="py-16">
      <v-row align="stretch">
        <!-- Left: Contact information -->
        <v-col cols="5">
          <v-card color="buttons" rounded="lg" elevation="0" class="pa-6 h-100">
            <h2 class="text-h5 mb-3">Get In Touch</h2>
            <p class="text-body-2 mb-5">Have a question about MoodBridge?</p>
            <v-divider color="primary" class="mb-5"></v-divider>

            <!-- Email -->
            <v-row class="mb-5" align="start">
              <v-col cols="2">
                <v-icon icon="mdi-email-outline" color="black" size="large"></v-icon>
              </v-col>
              <v-col cols="10" class="pl-3">
                <h3 class="text-subtitle-2">Email us</h3>
                <p class="text-body-2">hello@moodbridge.com</p>
              </v-col>
            </v-row>

            <!-- Phone -->
            <v-row class="mb-5" align="start">
              <v-col cols="2">
                <v-icon icon="mdi-phone-outline" color="black" size="large"></v-icon>
              </v-col>
              <v-col cols="10" class="pl-3">
                <h3 class="text-subtitle-2 text-black">Call us</h3>
                <p class="text-body-2 text-black">+254 712 345 678</p>
              </v-col>
            </v-row>

            <!-- Location -->
            <v-row class="mb-5" align="start">
              <v-col cols="2">
                <v-icon icon="mdi-map-marker-outline" color="black" size="large"></v-icon>
              </v-col>
              <v-col cols="10" class="pl-3">
                <h3 class="text-subtitle-2 text-black">Our location</h3>
                <p class="text-body-2 text-black">Nairobi, Kenya</p>
              </v-col>
            </v-row>
          </v-card>
        </v-col>

        <!-- Right: Contact form -->
        <v-col cols="7" class="pl-8">
          <p class="text-subtitle-2 mb-3">Contact Us</p>
          <h2 class="text-h4 text-black mb-4">Send us a message</h2>
          <p class="text-body-2 mb-6">Have a question about MoodBridge, our platform, or working with us?</p>
          <v-card color="secondary" rounded="lg" elevation="0" class="pa-5">
            <v-form>
              <v-text-field placeholder="Enter your full name" variant="outlined" rounded="pill" bg-color="white" density="comfortable" class="mb-3"></v-text-field>
              <v-text-field placeholder="Enter your email" variant="outlined" rounded="pill" bg-color="white" density="comfortable" class="mb-3"></v-text-field>
              <v-textarea placeholder="Write us your question here..." variant="outlined" rounded="lg" bg-color="white" rows="4" auto-grow class="mb-4"></v-textarea>
              <v-btn color="buttons" rounded="pill" elevation="0">Send Message</v-btn>
            </v-form>
          </v-card>
        </v-col>
      </v-row>
    </v-container>
  </v-sheet>
</template>
