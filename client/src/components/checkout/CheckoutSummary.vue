<script setup lang="ts">
import CheckoutSummaryRow from './CheckoutSummaryRow.vue'

export interface CheckoutSummaryItem {
  label: string
  value: string
  highlighted?: boolean
}

defineProps<{
  items: CheckoutSummaryItem[]
  total: string
  buttonLabel?: string
}>()

const emit = defineEmits<{
  (e: 'submit'): void
}>()
</script>

<template>
  <section class="px-6 py-4">
    <div class="flex flex-col gap-4">
      <div class="flex flex-col gap-2">
        <h4 class="text-sm font-semibold text-neutral-800">Resumo</h4>

        <CheckoutSummaryRow
          v-for="item in items"
          :key="item.label"
          :label="item.label"
          :value="item.value"
          :highlighted="item.highlighted"
        />

        <div class="flex items-center justify-between">
          <span class="text-sm font-semibold text-neutral-500"> Total </span>

          <span class="text-sm font-semibold text-neutral-800">
            {{ total }}
          </span>
        </div>
      </div>

      <button
        type="button"
        class="inline-flex h-10 w-full items-center justify-center rounded-md bg-green-700 px-6 text-sm font-medium text-white hover:bg-green-700 active:scale-98"
        @click="emit('submit')"
      >
        {{ buttonLabel ?? 'Comprar agora' }}
      </button>
    </div>
  </section>
</template>
