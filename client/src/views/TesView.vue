<script setup>
import EfiPay from 'payment-token-efi'
import { onMounted, ref } from 'vue'

const cardBrand = ref('')
const installmentsList = ref([])
const paymentToken = ref('')
const cardMask = ref('')
const loading = ref(false)

/**
 * 1. Verificar bloqueio do script.
 */
async function checkScriptBlocking() {
  const isBlocked = await EfiPay.CreditCard.isScriptBlocked()

  if (isBlocked) {
    console.log('O script está bloqueado!')
  } else {
    console.log('O script não está bloqueado.')
  }
}

/**
 * 2. Identificar bandeira.
 */
async function identifyBrand() {
  try {
    const brand = await EfiPay.CreditCard.setCardNumber('4485785674290087').verifyCardBrand()
    cardBrand.value = brand
    console.log('Bandeira: ', brand)
  } catch (error) {
    console.log('Código: ', error.code)
    console.log('Nome: ', error.error)
    console.log('Mensagem: ', error.error_description)
  }
}

/**
 * 3. Buscar as informações de parcelamento.
 */
async function listInstallments() {
  try {
    const installments = await EfiPay.CreditCard.setAccount('05aca5325f9f819cc291ef9c4a74ec8f')
      .setEnvironment('sandbox') // 'production' or 'sandbox'
      .setBrand('visa')
      .setTotal(500)
      .getInstallments()

    console.log('Parcelas', installments)

    if (response && response.installments) {
      installmentsList.value = response.installments
    }
  } catch (error) {
    console.log('Código: ', error.code)
    console.log('Nome: ', error.error)
    console.log('Mensagem: ', error.error_description)
  }
}

/**
 * 4. Gerar o payment_token e card_mask.
 */
async function getPaymentToken() {
  loading.value = true

  try {
    const result = await EfiPay.CreditCard.setAccount('05aca5325f9f819cc291ef9c4a74ec8f')
      .setEnvironment('sandbox') // 'production' or 'sandbox'
      .setCreditCardData({
        brand: 'visa',
        number: '4485785674290087',
        cvv: '123',
        expirationMonth: '05',
        expirationYear: '2029',
        holderName: 'Gorbadoc Oldbuck',
        holderDocument: '94271564656',
        reuse: false,
      })
      .getPaymentToken()

    paymentToken.value = result.payment_token
    cardMask.value = result.card_mask

    console.log('payment_token', result.payment_token)
    console.log('card_mask', result.card_mask)
  } catch (error) {
    console.log('Código: ', error.code)
    console.log('Nome: ', error.error)
    console.log('Mensagem: ', error.error_description)
  } finally {
    loading.value = false
  }
}

/**
 * 5. Ativar debbuger.
 */
EfiPay.CreditCard.debugger(true)

onMounted(checkScriptBlocking)
</script>

<template>
  <div id="app">
    <div class="test-section">
      <h3>Gerar Token</h3>
      <button @click="getPaymentToken" :disabled="loading">
        {{ loading ? 'Fetching...' : 'Fetch Payment Token' }}
      </button>

      <div v-if="paymentToken && cardMask" class="result">
        <strong>Payment Token:</strong> {{ paymentToken }}<br />
        <strong>Card Mask:</strong> {{ cardMask }}
      </div>
    </div>

    <hr />

    <div class="test-section">
      <h3>Identificar Bandeira</h3>
      <button @click="identifyBrand" :disabled="loading">Testar Identificar Bandeira</button>

      <div v-if="cardBrand" class="result">
        Bandeira Detectada: <strong>{{ cardBrand }}</strong>
      </div>
    </div>

    <hr />

    <div class="test-section">
      <h3>Opções de Parcelamento</h3>
      <button @click="listInstallments" :disabled="loading">
        {{ loading ? 'Buscando...' : 'Consultar Opções de Parcelamento' }}
      </button>

      <div v-if="installmentsList.length > 0" class="result installments-box">
        <label for="parcelas-select">Selecione a forma de parcelamento:</label>
        <select id="parcelas-select" class="select-field">
          <option
            v-for="item in installmentsList"
            :key="item.installment"
            :value="item.installment"
          >
            {{ item.installment }}x de {{ item.currency }} {{ (item.value / 100).toFixed(2) }}
            {{ item.has_interest ? '(com juros)' : '(sem juros)' }}
          </option>
        </select>
      </div>
    </div>
  </div>
</template>

<style scoped>
.test-section {
  margin: 20px 0;
  padding: 10px;
}
.result {
  margin-top: 10px;
  padding: 10px;
  background-color: #2c2c2c;
  border-radius: 4px;
  display: inline-block;
}
button {
  padding: 8px 16px;
  cursor: pointer;
}
</style>
