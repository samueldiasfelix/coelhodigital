<script setup lang="ts">
import AppLogo from '@/assets/images/logo.svg'
import { useAuthStore } from '@/stores/auth'
import { computed } from 'vue'
import { RouterView } from 'vue-router'

const authStore = useAuthStore()
const showBanner = computed(() => authStore.isAuthenticated && !authStore.isEmailVerified)
</script>

<template>
  <div class="bg-neutral-800 text-neutral-100">
    <AppHeader>
      <template #logo>
        <RouterLink to="/" class="transition-transform duration-200 active:scale-95">
          <Image class="h-10 w-auto brightness-0 invert" :src="AppLogo" />
        </RouterLink>
      </template>

      <template #banner>
        <AppBanner v-if="showBanner" />
      </template>

      <AppNavbar />
    </AppHeader>

    <main
      class="container mx-auto space-y-12 px-4 transition-all duration-300"
      :class="{ 'pt-16': showBanner }"
    >
      <RouterView />
    </main>

    <AppFooter />
  </div>
</template>
