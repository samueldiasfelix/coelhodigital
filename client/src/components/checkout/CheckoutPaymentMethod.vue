<script setup lang="ts">
import { useField } from 'vee-validate'
import type { Component } from 'vue'

export interface PaymentMethod {
  id: string
  label: string
  icon: Component
}

defineProps<{
  methods: PaymentMethod[]
}>()

const { value: paymentMethod } = useField<string>('paymentMethod')
</script>

<template>
  <section class="flex flex-col gap-4 px-6 py-4">
    <div class="flex gap-4 md:grid md:grid-cols-4">
      <CheckoutPaymentMethodItem
        v-for="method in methods"
        :key="method.id"
        :label="method.label"
        :icon="method.icon"
        :checked="paymentMethod === method.id"
        @click="paymentMethod = method.id"
      />
    </div>

    <slot :name="paymentMethod" />
  </section>
</template>
