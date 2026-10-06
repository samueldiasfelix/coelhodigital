<script setup lang="ts">
import { ref, useAttrs } from 'vue'
import Skeleton from './Skeleton.vue'

defineProps<{
  src: string
  alt?: string
  draggable?: boolean
}>()

const attrs = useAttrs()
const isLoaded = ref(false)
</script>

<template>
  <div class="relative overflow-hidden">
    <Skeleton v-if="!isLoaded" class="absolute inset-0 z-10" />

    <img
      v-bind="attrs"
      :src="src"
      :alt="alt"
      :draggable="draggable"
      loading="lazy"
      decoding="async"
      @load="isLoaded = true"
      class="block h-full w-full object-cover transition-opacity duration-500"
      :class="isLoaded ? 'opacity-100' : 'opacity-0'"
    />
  </div>
</template>
