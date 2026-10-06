<script setup lang="ts">
import IconChevronsUpDown from '~icons/lucide/chevrons-up-down'

defineProps<{
  label: string
  flag: string
}>()

defineEmits<{
  click: []
}>()
</script>

<template>
  <div class="flex w-full justify-center border-b border-neutral-200 p-2">
    <button
      type="button"
      class="flex h-6 w-fit items-center justify-between gap-2 rounded-full p-px text-sm font-medium"
      @click="$emit('click')"
    >
      <div class="flex items-center gap-2">
        <img :src="flag" :alt="label" class="size-5" />

        <span class="font-semibold">{{ label }}</span>
      </div>

      <IconChevronsUpDown class="size-4 shrink-0 opacity-50" />
    </button>
  </div>
</template>
