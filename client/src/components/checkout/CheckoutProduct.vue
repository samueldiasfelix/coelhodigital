<script setup lang="ts">
import { formatPrice } from '@/utils/formatPrice'
import { computed, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    image: string
    title: string
    price: number
    description?: string
    maxDescriptionLength?: number
  }>(),
  {
    description: '',
    maxDescriptionLength: 80,
  },
)

const expanded = ref(false)

const isTruncated = computed(() => props.description.length > props.maxDescriptionLength)

const displayedDescription = computed(() => {
  if (expanded.value || !isTruncated.value) {
    return props.description
  }

  return `${props.description.slice(0, props.maxDescriptionLength)}...`
})
</script>

<template>
  <section class="flex flex-col gap-4 p-6 pb-4">
    <div class="flex w-full flex-col gap-3 lg:flex-row lg:items-center">
      <div class="flex min-w-0 flex-1 gap-4">
        <Image :src="image" :alt="title" class="size-18.5 shrink-0 rounded-md" />

        <div class="flex min-w-0 flex-1 flex-col gap-1">
          <p class="font-medium">
            {{ title }}
          </p>

          <p class="font-semibold">
            {{ formatPrice(price) }}
          </p>

          <p v-if="description" class="text-sm text-neutral-500">
            {{ displayedDescription }}

            <button
              v-if="isTruncated"
              type="button"
              class="text-primary ml-1 inline cursor-pointer font-medium text-neutral-800"
              @click="expanded = !expanded"
            >
              {{ expanded ? 'Ver menos' : 'Ver mais' }}
            </button>
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
