<script setup lang="ts">
import AppLogo from '@/assets/images/logo.svg'
import { useHead } from '@unhead/vue'
import { computed, onMounted } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import { useAuthStore } from './stores/auth'

const authStore = useAuthStore()
const route = useRoute()

useHead({
  title: 'Home',
  titleTemplate: '%s | Coelho Digital',
  htmlAttrs: { lang: 'pt-BR' },
})

onMounted(() => {
  authStore.initializeAuth()
})

const showAuthLoading = computed(() => {
  return route.meta.requiresAuth && !authStore.isUserLoaded
})
</script>
<template>
  <!-- Loading -->
  <Transition name="fade">
    <div
      v-if="showAuthLoading"
      class="fixed inset-0 z-50 flex flex-col items-center justify-center gap-10 bg-neutral-800 text-white"
    >
      <Image class="h-12 w-auto opacity-90 brightness-0 invert" :src="AppLogo" />
      <IconLoading size="xl" />
    </div>
  </Transition>

  <!-- Main -->
  <RouterView />

  <!-- Progress Bar -->
  <ProgressBar />

  <!-- Cookie Consent -->
  <CookieConsent />
</template>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
