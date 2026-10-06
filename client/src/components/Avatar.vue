<script setup lang="ts">
import AvatarDefault from '@/assets/images/avatar_default.webp'
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    src?: string | null
    name?: string | null
    size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl'
    shape?: 'circle' | 'square'
    ring?: boolean | number | string
    loading?: boolean
  }>(),
  {
    src: null,
    name: null,
    size: 'md',
    shape: 'circle',
    ring: false,
    loading: false,
  },
)

const sizeClass = computed(() => {
  return {
    sm: 'size-6',
    md: 'size-8',
    lg: 'size-10',
    xl: 'size-14',
    '2xl': 'size-24',
  }[props.size]
})

const shapeClass = computed(() => {
  return {
    circle: 'rounded-full',
    square: 'rounded-lg',
  }[props.shape]
})

const ringClass = computed(() => {
  if (!props.ring) return ''

  const ringSize = props.ring === true ? '2' : String(props.ring)

  return `ring-${ringSize} ring-white/10 ring-offset-neutral-700 hover:ring-offset-2`
})

const resolvedSrc = computed(() => props.src ?? AvatarDefault)

const altText = computed(() => (props.name ? `Avatar de ${props.name}` : 'Avatar do usuário'))
</script>

<template>
  <div
    class="relative flex shrink-0 items-center justify-center overflow-hidden bg-neutral-700 text-neutral-300 transition-all duration-200 ease-in-out select-none"
    :class="[sizeClass, shapeClass, ringClass]"
  >
    <Transition name="avatar-fade" mode="out-in">
      <Image
        :key="resolvedSrc"
        :src="resolvedSrc"
        :alt="altText"
        class="h-full w-full object-cover"
        :class="shapeClass"
      />
    </Transition>

    <Transition name="avatar-loading">
      <div
        v-if="loading"
        class="absolute inset-0 z-10 flex items-center justify-center bg-neutral-900/60 backdrop-blur-xs"
        :class="shapeClass"
      >
        <IconLoading size="lg" />
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.avatar-fade-enter-active,
.avatar-fade-leave-active {
  transition: opacity 120ms ease;
}

.avatar-fade-enter-from,
.avatar-fade-leave-to {
  opacity: 0;
}

.avatar-loading-enter-active,
.avatar-loading-leave-active {
  transition: opacity 140ms ease;
}

.avatar-loading-enter-from,
.avatar-loading-leave-to {
  opacity: 0;
}
</style>
