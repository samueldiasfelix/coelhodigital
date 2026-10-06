<script setup lang="ts">
defineProps<{
  withCutouts?: boolean
}>()
</script>

<template>
  <div class="relative">
    <template v-if="withCutouts">
      <div
        class="absolute top-1/2 left-0 size-6 -translate-x-1/2 -translate-y-1/2 rounded-full bg-neutral-50 shadow-[inset_-1px_0_0_0_#e5e7eb]"
      />
      <div
        class="absolute top-1/2 right-0 size-6 translate-x-1/2 -translate-y-1/2 rounded-full bg-neutral-50 shadow-[inset_1px_0_0_0_#e5e7eb]"
      />
    </template>

    <div
      class="h-0.5 w-full bg-[radial-gradient(circle,currentColor_50%,transparent_50%)] bg-size-[4px_2px] bg-repeat-x text-neutral-200"
    />
  </div>
</template>
