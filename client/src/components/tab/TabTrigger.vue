<script setup lang="ts">
import { useTabContext } from '@/types/tab'
import { computed } from 'vue'

const props = defineProps<{
  value: string
}>()

const ctx = useTabContext()

const isActive = computed(() => ctx.active.value === props.value)

function onClick() {
  ctx.setActive(props.value)
}
</script>

<template>
  <button
    type="button"
    role="tab"
    :aria-selected="isActive"
    class="border-b-[1.5px] px-3 py-3 text-xs font-medium transition-colors"
    :class="
      isActive
        ? 'border-white/60 text-white/85'
        : 'border-transparent text-white/35 hover:text-white/55'
    "
    @click="onClick"
  >
    <slot />
  </button>
</template>
