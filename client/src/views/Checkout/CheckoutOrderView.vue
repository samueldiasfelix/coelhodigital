<script setup lang="ts">
import { getOrderByIdQuery } from '@/client/@pinia/colada.gen'
import { formatPrice } from '@/utils/formatPrice'
import { useQuery } from '@pinia/colada'
import { useHead } from '@unhead/vue'
import { useClipboard } from '@vueuse/core'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

useHead({ title: 'Pedido Recebido' })

const route = useRoute()
const orderId = String(route.params.orderId)

// 1. Procura os detalhes do pedido vindos do servidor
const { data: order, isLoading } = useQuery(getOrderByIdQuery({ path: { id: orderId } }))

// 2. Cria uma referência computada segura que aponta diretamente para a string do PIX
const pixCode = computed(() => order.value?.payment?.gatewayDetails?.qrCodeCopyPaste ?? '')

// 3. Utiliza o VueUse para gerir a cópia de forma reativa e automática
const { copy, copied, isSupported } = useClipboard({
  source: pixCode,
})
</script>

<template>
  <div class="mx-auto max-w-md px-4 py-12">
    <!-- Loading -->
    <template v-if="isLoading">
      <div class="flex flex-col items-center justify-center space-y-4 py-12">
        <div
          class="h-8 w-8 animate-spin rounded-full border-4 border-neutral-800 border-t-transparent"
        />
        <p class="text-sm text-neutral-500">A carregar detalhes do pedido...</p>
      </div>
    </template>

    <!-- Error -->
    <template v-else-if="!order">
      <div class="py-12 text-center">
        <p class="text-base font-semibold text-red-600">Pedido não encontrado.</p>
        <router-link to="/" class="mt-4 inline-block text-sm text-neutral-600 underline">
          Voltar para a loja
        </router-link>
      </div>
    </template>

    <!-- Success -->
    <template v-else>
      <div class="space-y-6 rounded-xl border border-neutral-200 bg-white p-6 shadow-sm">
        <div class="space-y-2 text-center">
          <div
            class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-600"
          >
            <i-mingcute:check-line class="h-6 w-6" />
          </div>
          <h2 class="text-xl font-bold text-neutral-900">Pedido Recebido!</h2>
          <p class="text-xs text-neutral-500">
            ID:
            <span class="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-neutral-700">{{
              orderId
            }}</span>
          </p>
        </div>

        <div
          v-if="order.payment?.method === 'pix'"
          class="space-y-6 border-t border-neutral-100 pt-6"
        >
          <div class="space-y-3 text-center">
            <p class="text-sm font-medium text-neutral-800">
              Escaneie o QR Code abaixo para pagar:
            </p>

            <div
              class="mx-auto flex h-48 w-48 items-center justify-center rounded-lg border border-neutral-200 bg-white p-2 shadow-sm"
            >
              <img
                v-if="order.payment.gatewayDetails?.qrCodeUrl"
                :src="order.payment.gatewayDetails.qrCodeUrl"
                alt="QR Code Pix"
                class="h-full w-full object-contain"
              />
              <div v-else class="text-xs text-neutral-400">QR Code indisponível...</div>
            </div>
          </div>

          <div v-if="pixCode" class="space-y-2">
            <label class="block text-sm font-medium text-neutral-700"
              >Ou use o código PIX Copia e Cola:</label
            >
            <div class="flex items-center gap-2">
              <input
                type="text"
                readonly
                :value="pixCode"
                class="block w-full rounded-lg border border-neutral-300 bg-neutral-50 px-3 py-2.5 font-mono text-xs text-neutral-600 select-all focus:outline-none"
              />

              <button
                v-if="isSupported"
                @click="copy()"
                :disabled="copied"
                class="shrink-0 rounded-lg bg-neutral-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-neutral-700 disabled:opacity-75"
              >
                {{ copied ? 'Copiado!' : 'Copiar' }}
              </button>
            </div>
          </div>
        </div>

        <div
          v-else-if="order.payment?.method === 'credit_card'"
          class="space-y-4 border-t border-neutral-100 pt-6 text-center"
        >
          <p class="text-sm font-medium text-neutral-800">Pagamento em Análise</p>
        </div>

        <div class="flex justify-between border-t border-neutral-100 pt-4 text-sm">
          <span class="text-neutral-500">Valor total:</span>
          <span class="font-bold text-neutral-900">{{ formatPrice(order.totalInCents) }}</span>
        </div>
      </div>
    </template>
  </div>
</template>
