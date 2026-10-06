<script setup lang="ts">
import { formatCardNumber, formatCvv, formatExpiration } from '@/utils/formatCheckout'

defineProps<{
  installmentOptions?: Array<{
    value: string
    label: string
  }>
}>()
</script>

<template>
  <div class="flex flex-col gap-4">
    <CheckoutInput
      name="cardNumber"
      label="Número do cartão"
      placeholder="0000 0000 0000 0000"
      type="tel"
      maxlength="19"
      :formatter="formatCardNumber"
    />

    <CheckoutInput
      name="holderName"
      label="Nome do titular"
      placeholder="Insira o nome impresso no cartão"
      class="w-sm:order-3"
    />

    <div class="flex flex-col gap-4 sm:order-2 sm:grid sm:grid-cols-3">
      <CheckoutInput
        name="expiration"
        label="Validade"
        placeholder="MM/AA"
        type="tel"
        maxlength="5"
        :formatter="formatExpiration"
        class="order-1"
      />

      <CheckoutInput
        name="cvv"
        label="CVV"
        placeholder="3 ou 4 dígitos"
        type="tel"
        maxlength="4"
        :formatter="formatCvv"
        class="order-2"
      />

      <CheckoutSelect
        name="installments"
        label="Parcelas"
        :options="installmentOptions || []"
        class="order-3"
      />
    </div>
  </div>
</template>
