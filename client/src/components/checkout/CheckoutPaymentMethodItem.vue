<script setup lang="ts">
import type { Component } from 'vue'

defineProps<{
  label: string
  icon: Component
  checked?: boolean
}>()

defineEmits<{
  click: []
}>()
</script>

<template>
  <button
    class="flex w-full min-w-31.5 cursor-pointer flex-col items-start gap-0.5 rounded-md border p-2 text-neutral-800 transition-colors md:min-w-0"
    :class="
      checked ? 'border-neutral-800 bg-neutral-800/10 text-neutral-800' : 'border-neutral-300'
    "
    type="button"
    @click="$emit('click')"
  >
    <div class="flex w-full items-center justify-between">
      <component :is="icon" class="size-5" />
    </div>

    <p class="p-0.5 text-xs">
      {{ label }}
    </p>
  </button>
</template>
