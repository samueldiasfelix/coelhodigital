<script setup lang="ts">
import { useField } from 'vee-validate'
import { ref } from 'vue'
import IconLoading from '../icon/IconLoading.vue'

defineProps<{
  title?: string
  error?: string
  loading?: boolean
}>()

const emit = defineEmits<{
  apply: [coupon: string]
}>()

const { value, errorMessage } = useField<string>('coupon')

const isOpen = ref(false)

function applyCoupon() {
  const coupon = value.value?.trim()
  if (coupon) {
    emit('apply', coupon)
  }
}
</script>

<template>
  <div class="rounded-md border border-neutral-200">
    <h3 class="flex">
      <button
        type="button"
        :aria-expanded="isOpen"
        class="flex flex-1 items-start justify-between gap-4 rounded-md px-3 py-2 text-left text-sm font-medium transition-all outline-none"
        @click="isOpen = !isOpen"
      >
        <div class="flex items-center gap-2">
          <i-mingcute:ticket-fill class="size-4 shrink-0" />

          <span class="text-sm font-medium">
            {{ title }}
          </span>
        </div>

        <i-lucide:chevron-down
          class="pointer-events-none size-4 shrink-0 translate-y-0.5 transition-transform duration-200"
          :class="{ 'rotate-180': isOpen }"
        />
      </button>
    </h3>

    <div v-show="isOpen">
      <div class="px-3 pb-2">
        <div class="flex items-start gap-2">
          <div class="flex-1">
            <CheckoutInput name="coupon" :error="error" label="" placeholder="Insira o código" />
          </div>

          <button
            type="button"
            class="flex h-9 w-23 shrink-0 items-center justify-center rounded-md border border-neutral-200 bg-white px-4 text-sm font-medium shadow-xs transition-all hover:bg-neutral-50 active:scale-98"
            @click="applyCoupon"
            :disabled="loading"
          >
            <IconLoading v-if="loading" size="md" />
            <template v-else>Aplicar</template>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
