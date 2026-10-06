<script setup lang="ts">
import PageHeader from '@/components/page/PageHeader.vue'
import PageLayout from '@/components/page/PageLayout.vue'
import PageSection from '@/components/page/PageSection.vue'
import { useHead } from '@unhead/vue'

useHead({ title: 'Política de Reembolso' })
</script>

<template>
  <PageLayout>
    <PageHeader
      eyebrow="Aviso Legal"
      title="Política de Reembolso"
      subtitle="Entenda as regras de devolução, cancelamento e reembolso."
    />

    <div class="flex flex-col">
      <PageSection :index="1" title="Prazo de arrependimento" highlighted>
        Conforme o Artigo 49 do CDC, você tem até 7 dias corridos a partir da compra para solicitar
        o cancelamento e receber 100% do valor de volta, sem precisar se justificar.
      </PageSection>

      <PageSection :index="2" title="Bloqueio de Acesso">
        Assim que o reembolso for aprovado, seu acesso ao produto digital (área de membros, arquivos
        e downloads) será cortado imediatamente.
      </PageSection>

      <PageSection :index="3" title="Como Pedir">
        Envie um e-mail para o nosso suporte com o número do pedido e o e-mail que você usou na
        compra.
      </PageSection>

      <PageSection :index="4" title="Forma de Devolução">
        O dinheiro volta pelo mesmo meio de pagamento da compra: Pix em até 24h úteis ou cartão de
        crédito em até 2 faturas (prazo padrão das operadoras).
      </PageSection>
    </div>
  </PageLayout>
</template>
