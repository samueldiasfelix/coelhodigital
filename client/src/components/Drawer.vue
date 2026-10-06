<script setup lang="ts">
import { onKeyStroke, useScrollLock } from '@vueuse/core'
import { onUnmounted, watch } from 'vue'

const isOpen = defineModel<boolean>({ default: false })

const isLocked = useScrollLock(document.body)

function close() {
  isOpen.value = false
}

watch(isOpen, (value) => {
  isLocked.value = value
})

onKeyStroke('Escape', close)

onUnmounted(() => {
  isLocked.value = false
})
</script>

<template>
  <Teleport to="body">
    <div
      class="fixed inset-0 z-50 flex items-end justify-center"
      :class="{ 'pointer-events-none': !isOpen }"
    >
      <Transition name="fade">
        <div
          v-if="isOpen"
          class="pointer-events-auto absolute inset-0 bg-neutral-800/60 backdrop-blur-sm"
          @click="close"
        />
      </Transition>

      <Transition name="slide-up">
        <div
          v-if="isOpen"
          class="pointer-events-auto relative z-10 w-full overflow-hidden rounded-t-3xl border border-white/[0.07] bg-neutral-800 shadow-2xl"
          style="max-height: 80dvh"
        >
          <div class="flex shrink-0 justify-center pt-3 pb-1">
            <div class="h-1.5 w-12 rounded-full bg-white/15" />
          </div>

          <slot />
        </div>
      </Transition>
    </div>
  </Teleport>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition:
    transform 0.3s cubic-bezier(0.32, 0.72, 0, 1),
    opacity 0.3s ease;
}
.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
  opacity: 0;
}
</style>
