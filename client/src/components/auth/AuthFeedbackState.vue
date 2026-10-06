<script setup lang="ts">
interface Props {
  title: string
  description?: string
  variant?: 'default' | 'success' | 'error'
}

withDefaults(defineProps<Props>(), {
  variant: 'default',
  description: '',
})
</script>

<template>
  <div class="flex flex-col items-center gap-6 text-center">
    <div
      class="flex size-16 items-center justify-center rounded-2xl ring-1"
      :class="{
        'bg-white/5 ring-white/10': variant === 'default',
        'bg-emerald-500/10 ring-emerald-500/20': variant === 'success',
        'bg-purple-500/10 ring-purple-500/20': variant === 'error',
      }"
    >
      <slot name="icon" />
    </div>

    <div class="space-y-2">
      <h1 class="text-lg font-semibold text-white">
        {{ title }}
      </h1>
      <p v-if="description" class="text-sm text-white/50">
        {{ description }}
      </p>
    </div>

    <div v-if="$slots.actions" class="flex w-full flex-col items-center justify-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
