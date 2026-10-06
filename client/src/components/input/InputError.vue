<script setup lang="ts">
const props = defineProps<{
  error?: string | null
  hint?: string | null
}>()
</script>

<template>
  <p
    v-if="error || hint"
    class="text-xs"
    :class="error ? 'font-medium text-purple-400' : 'text-white/30'"
  >
    {{ error || hint }}
  </p>
</template>
