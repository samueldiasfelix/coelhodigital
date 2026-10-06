<script setup lang="ts">
import { ref } from 'vue'
import FaqItem from './FaqItem.vue'

export interface FaqItemType {
  question: string
  answer: string
}

defineProps<{
  faqs: FaqItemType[]
}>()

const openIndex = ref<number | null>(null)

const toggle = (index: number) => {
  openIndex.value = openIndex.value === index ? null : index
}
</script>

<template>
  <div class="mb-8 w-full max-w-210.5">
    <div class="flex flex-col gap-4">
      <FaqItem
        v-for="(faq, index) in faqs"
        :key="faq.question"
        :faq="faq"
        :index="index"
        :is-open="openIndex === index"
        @toggle="toggle"
      />
    </div>
  </div>
</template>
