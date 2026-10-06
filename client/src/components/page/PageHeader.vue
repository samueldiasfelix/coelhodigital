<script setup lang="ts">
defineProps<{
  title: string
  subtitle: string
  eyebrow?: string
}>()
</script>

<template>
  <header class="mb-12 border-b border-white/[0.07] pb-8">
    <span
      v-if="eyebrow"
      class="mb-3.5 block text-[0.6875rem] font-semibold tracking-[0.12em] text-white/30 uppercase"
    >
      {{ eyebrow }}
    </span>
    <h1 class="mb-2.5 text-[2rem] leading-[1.15] font-bold tracking-[-0.03em] text-white/90">
      {{ title }}
    </h1>
    <p class="text-sm leading-relaxed text-white/35">
      {{ subtitle }}
    </p>
  </header>
</template>
