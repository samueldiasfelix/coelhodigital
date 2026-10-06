<script setup lang="ts">
import AppLogo from '@/assets/images/logo.svg'
import { RouterView } from 'vue-router'
</script>

<template>
  <div class="bg-neutral-100 text-neutral-800">
    <!-- Banner -->
    <CheckoutBanner />

    <!-- Header -->
    <header class="flex h-16 w-full flex-row items-center justify-start px-4">
      <Image class="h-10 w-auto" :src="AppLogo" />
    </header>

    <!-- Main -->
    <main class="container mx-auto px-4 transition-all duration-300">
      <RouterView />
    </main>
  </div>
</template>
