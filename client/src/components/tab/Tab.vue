<script setup lang="ts">
import { TAB_CONTEXT_KEY } from '@/types/tab'
import { computed, provide, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    defaultValue?: string
    modelValue?: string
  }>(),
  {},
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const internalActive = ref(props.defaultValue ?? '')

const active = computed(() =>
  props.modelValue !== undefined ? props.modelValue : internalActive.value,
)

function setActive(value: string) {
  internalActive.value = value
  emit('update:modelValue', value)
}

provide(TAB_CONTEXT_KEY, { active, setActive })
</script>

<template>
  <div class="flex flex-col">
    <slot />
  </div>
</template>
