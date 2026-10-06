<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    value: string
    highlighted?: boolean
  }>(),
  {
    highlighted: false,
  },
)
</script>

<template>
  <div class="flex max-w-full items-start justify-between gap-4">
    <span class="text-sm text-neutral-500">
      {{ label }}
    </span>

    <div class="flex min-w-fit items-center gap-2">
      <p
        class="text-sm"
        :class="highlighted ? 'font-semibold text-green-700' : 'font-normal text-neutral-800'"
      >
        {{ value }}
      </p>
    </div>
  </div>
</template>
