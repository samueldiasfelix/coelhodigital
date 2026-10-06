<script setup lang="ts">
import AlertLine from '~icons/mingcute/alert-line'
import CheckCircleLine from '~icons/mingcute/check-circle-line'

withDefaults(
  defineProps<{
    label?: string
    variant?: 'success' | 'warning' | 'danger' | 'neutral'
    icon?: boolean
    dot?: boolean
  }>(),
  {
    variant: 'neutral',
    icon: true,
    dot: false,
  },
)

const variants = {
  success: {
    badge: 'border-emerald-500/10 bg-emerald-500/10 text-emerald-400',
    dot: 'bg-emerald-400',
  },
  warning: {
    badge: 'border-amber-500/10 bg-amber-500/10 text-amber-400',
    dot: 'bg-amber-600',
  },
  danger: {
    badge: 'border-purple-500/10 bg-purple-500/10 text-purple-400',
    dot: 'bg-purple-400',
  },
  neutral: {
    badge: 'border-white/10 bg-white/5 text-white/60',
    dot: 'bg-white/40',
  },
}
</script>

<template>
  <!-- Apenas bolinha -->
  <span v-if="dot" class="inline-block size-2 rounded-full" :class="variants[variant].dot" />

  <!-- Badge completo -->
  <span
    v-else
    class="text-3xs inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 leading-5 font-bold"
    :class="variants[variant].badge"
  >
    <i-mingcute:check-circle-line v-if="icon && variant === 'success'" class="size-3.5" />

    <i-mingcute:warning-line v-else-if="icon && variant === 'warning'" class="size-3.5" />

    {{ label }}
  </span>
</template>
