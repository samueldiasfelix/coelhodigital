import { getCouponsValidate } from '@/client/sdk.gen'
import { getErrorMessage } from '@/utils/getErrorMessage'
import { ref } from 'vue'

export function useCoupon() {
  const discountInCents = ref(0)
  const error = ref<string | null>(null)
  const loading = ref(false)
  const couponCode = ref<string | null>(null)

  async function applyCoupon(code: string, orderAmount: number) {
    if (loading.value) return

    error.value = null
    loading.value = true

    try {
      const response = await getCouponsValidate({
        query: {
          code,
          orderAmount,
        },
      })

      if (response.error) {
        discountInCents.value = 0
        error.value = getErrorMessage(response.error, 'Cupom inválido.')
        return false
      }

      discountInCents.value = response.data?.discountInCents ?? 0
      couponCode.value = code

      return true
    } catch (err) {
      discountInCents.value = 0
      error.value = getErrorMessage(err, 'Erro ao validar cupom.')

      return false
    } finally {
      loading.value = false
    }
  }

  function clearCoupon() {
    couponCode.value = null
    discountInCents.value = 0
    error.value = null
  }

  return {
    couponCode,
    discountInCents,
    error,
    loading,
    applyCoupon,
    clearCoupon,
  }
}
