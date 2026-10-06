<script setup lang="ts">
import { computed, ref, useId } from 'vue'

const props = withDefaults(
  defineProps<{
    text: string
    side?: 'top' | 'bottom' | 'left' | 'right'
    offset?: number
  }>(),
  {
    side: 'bottom',
    offset: 8,
  },
)

const isVisible = ref(false)
const tooltipId = useId()

const POSITION_MAP = {
  top: 'bottom-full left-1/2 -translate-x-1/2',
  bottom: 'top-full left-1/2 -translate-x-1/2',
  left: 'right-full top-1/2 -translate-y-1/2',
  right: 'left-full top-1/2 -translate-y-1/2',
} as const

const positionClasses = computed(() => POSITION_MAP[props.side])

const offsetStyle = computed(() => {
  const sideProperty = {
    top: 'marginBottom',
    bottom: 'marginTop',
    left: 'marginRight',
    right: 'marginLeft',
  }[props.side]

  return { [sideProperty]: `${props.offset}px` }
})

const show = () => (isVisible.value = true)
const hide = () => (isVisible.value = false)
</script>

<template>
  <div
    class="relative inline-flex"
    :aria-describedby="isVisible ? tooltipId : undefined"
    @mouseenter="show"
    @mouseleave="hide"
    @focusin="show"
    @focusout="hide"
  >
    <slot />

    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div
        v-if="isVisible"
        :id="tooltipId"
        role="tooltip"
        :class="[
          'pointer-events-none absolute z-50 rounded-md bg-neutral-800 px-3 py-1.5 text-xs font-medium whitespace-nowrap text-white shadow-lg ring-1 ring-white/10',
          positionClasses,
        ]"
        :style="offsetStyle"
      >
        {{ text }}
      </div>
    </Transition>
  </div>
</template>
