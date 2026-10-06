<script setup lang="ts">
import { useTabContext } from '@/types/tab'
import { computed } from 'vue'

const props = defineProps<{
  value: string
  keepAlive?: boolean
}>()

const ctx = useTabContext()

const isActive = computed(() => ctx.active.value === props.value)
</script>

<template>
  <div v-if="keepAlive ? true : isActive" v-show="keepAlive ? isActive : true" role="tabpanel">
    <slot />
  </div>
</template>
