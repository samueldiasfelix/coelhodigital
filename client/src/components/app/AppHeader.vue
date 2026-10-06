<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const isVisible = ref(true)
const isAtTop = ref(true)
const lastScrollY = ref(0)
const threshold = 5

const handleScroll = () => {
  const currentScrollY = window.scrollY

  isAtTop.value = currentScrollY <= 0

  if (Math.abs(currentScrollY - lastScrollY.value) < threshold) return

  if (currentScrollY <= 0 || currentScrollY < lastScrollY.value) {
    isVisible.value = true
  } else {
    isVisible.value = false
  }

  lastScrollY.value = currentScrollY
}

let ticking = false

const scrollThrottler = () => {
  if (!ticking) {
    window.requestAnimationFrame(() => {
      handleScroll()
      ticking = false
    })
    ticking = true
  }
}

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', scrollThrottler)
})

onUnmounted(() => {
  window.removeEventListener('scroll', scrollThrottler)
})
</script>

<template>
  <header
    class="sticky top-0 left-0 z-50 flex w-full flex-col transition-all duration-300"
    :class="[isVisible ? 'translate-y-0' : '-translate-y-full', !isAtTop && 'backdrop-blur-[2px]']"
  >
    <div class="flex h-16 w-full items-center justify-between gap-4 px-4">
      <slot name="logo" />

      <slot />
    </div>

    <slot name="banner" />
  </header>
</template>
