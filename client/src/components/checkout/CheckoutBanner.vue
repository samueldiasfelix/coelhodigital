<script setup lang="ts">
import { useClipboard } from '@vueuse/core'

const CUPOM = 'PRIMEIRA10'

const { copy, copied } = useClipboard()
</script>

<template>
  <div
    class="flex h-8 w-full items-center justify-center gap-1 bg-amber-200 px-2 text-center text-xs font-semibold text-neutral-800"
  >
    <span>Use o cupom</span>

    <button
      type="button"
      class="inline-flex items-center gap-px font-bold transition-opacity"
      :class="{ 'copied-flash': copied }"
      :title="`Copiar cupom ${CUPOM}`"
      @click="copy(CUPOM)"
    >
      {{ CUPOM }}

      <i-mingcute:check-line v-if="copied" class="size-3" />

      <i-mingcute:copy-2-line v-else class="size-3" />
    </button>

    <span>para ganhar</span>

    <b>10% OFF</b>
  </div>
</template>

<style scoped>
.copied-flash {
  animation: copied-flash 300ms ease;
}

@keyframes copied-flash {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0;
  }
}
</style>
