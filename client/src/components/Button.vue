<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'

interface Props {
  type?: 'button' | 'submit' | 'reset'
  variant?: 'ghost' | 'solid' | 'primary' | 'outline'
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full' | 'nav'
  shape?: 'rounded' | 'xl' | 'circle' | 'square'
  loading?: boolean
  disabled?: boolean
  to?: string | object
  href?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'button',
  variant: 'ghost',
  size: 'md',
  shape: 'rounded',
  loading: false,
  disabled: false,
})

// Determina dinamicamente qual componente/tag HTML deve ser renderizado
const tag = computed(() => {
  if (props.to && !props.disabled) return RouterLink
  if (props.href && !props.disabled) return 'a'
  return 'button'
})

const SIZE_MAP = {
  sm: 'size-5',
  md: 'size-10',
  lg: 'px-4 py-2 text-sm font-bold',
  xl: 'h-11 px-4 text-sm font-bold',
  full: 'h-11 w-full px-5 text-base',
  nav: 'h-9 w-25 text-sm font-semibold',
} as const

const SHAPE_MAP = {
  rounded: 'rounded-lg',
  xl: 'rounded-xl',
  circle: 'rounded-full',
  square: 'rounded-2xl',
} as const

const VARIANT_MAP = {
  ghost: 'bg-white/10 ring-2 hover:bg-white/6 ring-white-10 ring-white/5 text-white ',
  solid: 'bg-white text-neutral-800 hover:bg-white/90',
  primary: 'bg-neutral-100 font-semibold text-neutral-800 hover:scale-[1.01]',
  outline: 'bg-transparent text-white hover:bg-white/10',
} as const

const isIcon = computed(() => props.size === 'sm' || props.size === 'md')

const classes = computed(() => [
  SIZE_MAP[props.size],
  SHAPE_MAP[props.shape],
  VARIANT_MAP[props.variant],
  !isIcon.value ? 'ring-2 ring-white-10 ring-white/10' : '',
])
</script>

<template>
  <component
    :is="tag"
    :to="tag === RouterLink ? to : undefined"
    :href="tag === 'a' ? href : undefined"
    :type="tag === 'button' ? type : undefined"
    :disabled="tag === 'button' ? disabled || loading : undefined"
    class="relative flex items-center justify-center gap-2 transition-all duration-200 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
    :class="[
      classes,
      // Se for um link (RouterLink ou 'a') e estiver desativado por causa do loading, simula visualmente o disabled
      disabled || loading ? 'pointer-events-none opacity-50' : '',
    ]"
  >
    <IconLoading v-if="loading" />

    <template v-else>
      <slot />
    </template>
  </component>
</template>
