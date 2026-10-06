<script setup lang="ts">
import IconBrazil from '@/assets/images/brazil.svg'
import { useCheckout } from '@/composables/useCheckout'
import { formatDocument } from '@/utils/formatCheckout'
import { useHead } from '@unhead/vue'

useHead({ title: 'Pagamento' })

const {
  product,
  isLoadingProduct,
  errorProduct,
  methods,
  installmentOptions,
  summaryItems,
  total,
  couponError,
  couponLoading,
  handleApplyCoupon,
  onSubmit,
} = useCheckout()
</script>

<template>
  <template v-if="isLoadingProduct">
    <CheckoutStateLoading />
  </template>

  <template v-else-if="errorProduct">
    <CheckoutStateError />
  </template>

  <template v-else-if="product">
    <div class="flex w-full flex-col items-center gap-6 pt-0 pb-8 lg:pt-8 lg:pb-25">
      <Image
        src="https://i.pinimg.com/736x/65/ee/ff/65eeff4c209bf9c7badcd8a688136363.jpg"
        class="h-54 max-h-54 rounded-2xl"
      />

      <div class="rounded-xl border border-neutral-200 bg-white">
        <CheckoutLocaleSelector label="Brasil" :flag="IconBrazil" />

        <CheckoutProduct
          :image="product.coverUrl"
          :title="product.name"
          :price="product.priceInCents"
          :description="product.description"
        />

        <CheckoutSeparator />

        <section class="flex flex-col gap-4 px-6 py-4">
          <CheckoutInput
            name="email"
            label="Seu e-mail"
            type="email"
            placeholder="Insira seu e-mail"
          />
          <CheckoutInput
            name="confirmEmail"
            label="Confirme seu e-mail"
            type="email"
            placeholder="Insira novamente seu e-mail"
          />
          <CheckoutInput
            name="name"
            label="Nome completo"
            type="text"
            placeholder="Insira seu nome completo"
          />
          <CheckoutInput
            name="document"
            label="CPF/CNPJ"
            type="text"
            placeholder="Insira seu CPF ou CNPJ"
            maxlength="18"
            :formatter="formatDocument"
          />
          <CheckoutCoupon
            title="Tem cupom de desconto?"
            :error="couponError"
            :loading="couponLoading"
            @apply="handleApplyCoupon"
          />
        </section>

        <CheckoutSeparator />

        <CheckoutPaymentMethod :methods="methods">
          <template #credit-card>
            <CheckoutCreditCardForm :installment-options="installmentOptions" />
          </template>

          <template #pix>
            <div class="mt-2 flex gap-4 rounded-lg bg-neutral-100 p-4">
              <i-mingcute:cellphone-2-ai-line class="mt-0.5 size-6 shrink-0" />
              <div class="space-y-1">
                <p class="text-sm font-semibold text-neutral-800">Pagamento rápido e direto</p>
                <p class="text-sm text-neutral-500">
                  Finalize sua compra em segundos com total segurança e confirmação imediata.
                </p>
              </div>
            </div>
          </template>
        </CheckoutPaymentMethod>

        <CheckoutSeparator withCutouts />

        <CheckoutSummary :items="summaryItems" :total="total" @submit="onSubmit" />

        <CheckoutFooter />
      </div>
    </div>
  </template>
</template>
