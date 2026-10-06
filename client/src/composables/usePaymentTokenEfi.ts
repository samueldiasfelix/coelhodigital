import EfiPay from 'payment-token-efi'
import { onMounted, ref } from 'vue'

export interface UsePaymentTokenEfiOptions {
  /** Identificador de conta Efí (payee_code) */
  account: string
  /** Ambiente de execução. Padrão: 'sandbox' */
  environment?: 'production' | 'sandbox'
  /** Ativar modo debug da biblioteca. Padrão: false */
  debug?: boolean
}

export function usePaymentTokenEfi(options: UsePaymentTokenEfiOptions) {
  const { account, environment = 'sandbox', debug = false } = options

  // Estado Reativo
  const isScriptBlocked = ref<boolean>(false)
  const paymentToken = ref<string>('')
  const cardMask = ref<string>('')
  const cardBrand = ref<string>('')
  const loading = ref<boolean>(false)
  const error = ref<EfiPay.CreditCard.ErrorResponse | null>(null)

  // 🚀 NOVO ESTADO: Guarda o array de parcelas retornado pela Efí
  const installments = ref<EfiPay.CreditCard.Installment[]>([])

  // Ativa o debugger se configurado como true
  if (debug && typeof (EfiPay.CreditCard as any).debugger === 'function') {
    ;(EfiPay.CreditCard as any).debugger(true)
  }

  /**
   * Verifica se o script de fingerprint está bloqueado pelo navegador.
   */
  async function checkScriptBlocking(): Promise<boolean> {
    const isBlocked = await EfiPay.CreditCard.isScriptBlocked()
    isScriptBlocked.value = isBlocked

    if (isBlocked) {
      console.log('O script está bloqueado!')
    } else {
      console.log('O script não está bloqueado.')
    }
    return isBlocked
  }

  /**
   * Identifica a bandeira do cartão a partir do número digitado.
   */
  async function identifyBrand(cardNumber: string): Promise<string> {
    error.value = null
    try {
      const brand = await EfiPay.CreditCard.setCardNumber(cardNumber).verifyCardBrand()
      cardBrand.value = brand
      console.log('Bandeira: ', brand)
      return brand
    } catch (err: any) {
      error.value = err
      console.log('Código: ', err.code)
      console.log('Nome: ', err.error)
      console.log('Mensagem: ', err.error_description)
      throw err
    }
  }

  /**
   * 🚀 NOVO MÉTODO: Busca as informações de parcelamento de forma dinâmica.
   * @param brand - Bandeira do cartão (ex: 'visa', 'mastercard')
   * @param total - Valor total em centavos (ex: 28990 para R$ 289,90)
   */
  async function listInstallments(brand: string, total: number) {
    error.value = null
    loading.value = true
    try {
      const result = await EfiPay.CreditCard.setAccount(account)
        .setEnvironment(environment)
        .setBrand(brand)
        .setTotal(total)
        .getInstallments()

      if (result && 'error' in result) {
        const err = result as EfiPay.CreditCard.ErrorResponse
        error.value = err
        console.log('Código: ', err.code)
        console.log('Nome: ', err.error)
        console.log('Mensagem: ', err.error_description)
        return result
      }

      installments.value = result.installments
      console.log('Parcelas', result)
      return result
    } catch (err: any) {
      error.value = err
      console.log('Código: ', err.code)
      console.log('Nome: ', err.error)
      console.log('Mensagem: ', err.error_description)
      // ❌ REMOVA OU COMENTE A LINHA ABAIXO:
      // throw err
    } finally {
      loading.value = false
    }
  }
  /**
   * Gera o payment_token e card_mask a partir dos dados do cartão.
   */
  async function generatePaymentToken(cardData: EfiPay.CreditCard.CreditCardData) {
    error.value = null
    loading.value = true
    try {
      const result = await EfiPay.CreditCard.setAccount(account)
        .setEnvironment(environment)
        .setCreditCardData(cardData)
        .getPaymentToken()

      if (result && 'error' in result) {
        const err = result as EfiPay.CreditCard.ErrorResponse
        error.value = err
        console.log('Código: ', err.code)
        console.log('Nome: ', err.error)
        console.log('Mensagem: ', err.error_description)
        return result
      }

      paymentToken.value = result.payment_token
      cardMask.value = result.card_mask
      console.log('payment_token', result.payment_token)
      console.log('card_mask', result.card_mask)
      return result
    } catch (err: any) {
      error.value = err
      console.log('Código: ', err.code)
      console.log('Nome: ', err.error)
      console.log('Mensagem: ', err.error_description)
      throw err
    } finally {
      loading.value = false
    }
  }

  /**
   * Limpa o estado local
   */
  function reset() {
    paymentToken.value = ''
    cardMask.value = ''
    cardBrand.value = ''
    installments.value = []
    error.value = null
  }

  onMounted(checkScriptBlocking)

  return {
    // Estado Reativo
    isScriptBlocked,
    paymentToken,
    cardMask,
    cardBrand,
    installments, // Exposto para o componente listar no <select> ou lista
    loading,
    error,

    // Métodos
    checkScriptBlocking,
    identifyBrand,
    listInstallments,
    generatePaymentToken,
    reset,
  }
}
