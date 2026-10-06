<script setup lang="ts">
import { onMounted, ref } from 'vue'

withDefaults(
  defineProps<{
    src: string
    poster?: string
    controls?: boolean
  }>(),
  {
    controls: true,
  },
)

const videoContainer = ref<HTMLElement | null>(null)
const isVisible = ref(false)

onMounted(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0]

      if (entry && entry.isIntersecting) {
        isVisible.value = true
        observer.disconnect()
      }
    },
    { threshold: 0.1 },
  )

  if (videoContainer.value) {
    observer.observe(videoContainer.value)
  }
})
</script>

<template>
  <div
    ref="videoContainer"
    class="relative min-h-50 w-full overflow-hidden rounded-lg bg-black shadow-lg"
  >
    <template v-if="isVisible">
      <video
        :poster="poster"
        :controls="controls"
        playsinline
        preload="metadata"
        class="block h-full w-full"
      >
        <source :src="src" type="video/mp4" />
        Seu navegador não suporta vídeos.
      </video>
    </template>

    <div v-else class="flex h-48 w-full items-center justify-center text-gray-400 italic">
      <span class="animate-pulse">Preparando vídeo...</span>
    </div>
  </div>
</template>
