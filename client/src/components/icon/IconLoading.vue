<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    size?: 'sm' | 'md' | 'lg' | 'xl' | string
  }>(),
  {
    size: 'md',
  },
)

const SIZE_MAP = {
  sm: 'size-4', // 16px
  md: 'size-5', // 20px (Padrão para botões)
  lg: 'size-6', // 24px (Padrão para Overlays/Avatares)
  xl: 'size-8', // 32px
} as const

const sizeClass = computed(() => {
  // Se o valor passado estiver no mapa usa o mapeamento, caso contrário aplica a string direta (ex: size-[40px])
  return SIZE_MAP[props.size as keyof typeof SIZE_MAP] || props.size
})
</script>

<template>
  <div
    class="animate-spin rounded-full border-2 border-current/30 border-t-current"
    :class="sizeClass"
  ></div>
</template>
