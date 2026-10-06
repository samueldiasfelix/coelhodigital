<script setup lang="ts">
import PageHeader from '@/components/page/PageHeader.vue'
import PageLayout from '@/components/page/PageLayout.vue'
import PageSection from '@/components/page/PageSection.vue'
import { useHead } from '@unhead/vue'

useHead({ title: 'Política de Privacidade' })
</script>

<template>
  <PageLayout>
    <PageHeader
      eyebrow="Aviso Legal"
      title="Política de Privacidade"
      subtitle="Última atualização: 29 de Março de 2026"
    />

    <div class="flex flex-col">
      <PageSection :index="1" title="Coleta de Informações" highlighted>
        Coletamos informações que você nos fornece diretamente ao criar uma conta, como nome, e-mail
        e preferências. Também coletamos dados automaticamente sobre o seu uso da plataforma para
        melhorar sua experiência.
      </PageSection>

      <PageSection :index="2" title="Uso dos Dados">
        Seus dados são utilizados para personalizar o conteúdo, processar transações e enviar
        comunicações importantes sobre sua conta ou atualizações nos serviços.
      </PageSection>

      <PageSection :index="3" title="Cookies">
        Utilizamos cookies para manter sua sessão ativa e entender como você interage com nossos
        banners e parceiros de tecnologia.
      </PageSection>
    </div>
  </PageLayout>
</template>
