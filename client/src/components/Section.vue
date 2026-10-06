<script setup lang="ts">
import { computed, useSlots } from 'vue'

const props = withDefaults(
  defineProps<{
    title?: string
    tag?: 'h1' | 'h2'
    titleClass?: string
    centered?: boolean
  }>(),
  {
    tag: 'h2',
    centered: false,
  },
)

const slots = useSlots()

const hasTitle = computed(() => !!props.title || !!slots.title)
</script>

<template>
  <section :class="centered ? 'mx-auto flex flex-col items-center justify-center' : ''">
    <component
      :is="tag"
      v-if="hasTitle"
      :class="[titleClass ?? 'mb-4 text-xl font-semibold', centered ? 'mb-8 text-center' : '']"
    >
      <slot name="title">{{ title }}</slot>
    </component>

    <slot />
  </section>
</template>
