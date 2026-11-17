<script setup>
import {RouterView} from 'vue-router';
import NavBar from './Components/NavBar.vue';

</script>

<template>
  <v-app theme="light">
    <NavBar v-if="!$route.meta.hideNavBar" />
    <v-main v-if="!$route.meta.hideNavBar">
      <RouterView />
    </v-main>
    <RouterView v-else />
  </v-app>
</template>
