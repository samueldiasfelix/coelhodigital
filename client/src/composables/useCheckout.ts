import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useQuery, useMutation, useQueryCache } from '@pinia/colada'

import { getProductByIdQuery, createOrderMutation, getOrderByIdQuery } from '@/client/@pinia/colada.gen'
import { checkoutSchema, type CheckoutForm } from '@/schemas/checkout.schema'
import { useCoupon } from '@/composables/useCoupon'
import { formatPrice } from '@/utils/formatPrice'
import type { CheckoutSummaryItem } from '@/components/checkout/CheckoutSummary.vue'

import IconQrCode from '~icons/ic/baseline-pix'
import IconBankCard from '~icons/mingcute/bank-card-fill'

export function useCheckout() {
  const route = useRoute()
  const router = useRouter()

  // Inicializa o gerenciador de cache do Pinia Colada
  const queryCache = useQueryCache()

  // 1. Estados de Cupom e Produto integrados
  const { discountInCents, error: couponError, loading: couponLoading, applyCoupon } = useCoupon()

  const {
    data: product,
    isLoading: isLoadingProduct,
    error: errorProduct,
  } = useQuery(
    getProductByIdQuery({
      path: { id: String(route.params.id) },
    }),
  )

  // Configurando a mutation de criar pedido
  const { mutateAsync: createOrder, isLoading: isCreatingOrder, error: orderError } = useMutation(createOrderMutation())

  // 2. Opções estáticas de pagamento
  const installmentOptions = [
    { value: '1', label: '1x de R$ 61,66' },
    { value: '2', label: '2x de R$ 30,83' },
    { value: '3', label: '3x de R$ 20,55' },
    { value: '4', label: '4x de R$ 15,42' },
    { value: '5', label: '5x de R$ 12,33' },
    { value: '6', label: '6x de R$ 10,28' },
  ] as const

  const methods = [
    { id: 'credit-card', label: 'Cartão de crédito', icon: IconBankCard },
    { id: 'pix', label: 'PIX', icon: IconQrCode },
  ] as const

  // 3. Validação do formulário (VeeValidate)
  const { handleSubmit, values } = useForm<CheckoutForm>({
    validationSchema: toTypedSchema(checkoutSchema),
    keepValuesOnUnmount: true,
    initialValues: {
      email: '', confirmEmail: '', name: '', document: '', coupon: '',
      paymentMethod: 'pix', cardNumber: '', expiration: '', cvv: '', holderName: '', installments: '1',
    },
  })

  // 4. Lógicas do Resumo e Totais unificadas aqui
  const summaryItems = computed<CheckoutSummaryItem[]>(() => {
    if (!product.value) return []

    const items: CheckoutSummaryItem[] = [
      {
        label: product.value.name,
        value: formatPrice(product.value.priceInCents),
      },
    ]

    if (discountInCents.value > 0) {
      items.push({
        label: 'Desconto',
        value: `- ${formatPrice(discountInCents.value)}`,
        highlighted: true,
      })
    }

    return items
  })

  const total = computed(() => {
    if (!product.value) return 'R$ 0,00'
    return formatPrice(product.value.priceInCents - discountInCents.value)
  })

  /**
   * Aplica o cupom de desconto
   */
  async function handleApplyCoupon(code: string) {
    if (!product.value) return
    await applyCoupon(code, product.value.priceInCents)
  }

  /**
   * Envio do formulário
   */
  const onSubmit = handleSubmit(async (form) => {
    if (!product.value) return

    try {
      const paymentMethod = form.paymentMethod === 'credit-card' ? 'credit_card' : 'pix'

      const response = await createOrder({
        body: {
          name: form.name,
          email: form.email,
          document: form.document,
          items: [
            {
              productId: product.value.id,
              quantity: 1,
            },
          ],
          couponCode: form.coupon?.trim() || null,
          paymentMethod: paymentMethod,
        },
      })

      // Alimenta o cache do Pinia Colada preventivamente antes do redirecionamento.
      const queryInstance = getOrderByIdQuery({ path: { id: response.orderId } })
      queryCache.setQueryData(
        queryInstance.key,
        response
      )

      console.log('Pedido criado com sucesso:', response)

      // Redirecionar para a tela de sucesso
      router.push({
        name: 'checkout-order',
        params: { orderId: response.orderId }
      })

    } catch (err) {
      console.error('Erro ao criar pedido:', err)
    }
  })

  return {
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
    isCreatingOrder,
    orderError,
  }
}
