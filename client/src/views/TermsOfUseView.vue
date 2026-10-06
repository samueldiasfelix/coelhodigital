<script setup lang="ts">
import PageHeader from '@/components/page/PageHeader.vue'
import PageLayout from '@/components/page/PageLayout.vue'
import PageSection from '@/components/page/PageSection.vue'
import { useHead } from '@unhead/vue'

useHead({ title: 'Termos de Uso' })
</script>

<template>
  <PageLayout>
    <PageHeader
      eyebrow="Aviso Legal"
      title="Termos de Uso"
      subtitle="Ao utilizar nossos serviços, você concorda com os termos abaixo."
    />

    <div class="flex flex-col">
      <PageSection :index="1" title="Aceitação dos Termos" highlighted>
        O acesso e uso desta plataforma estão condicionados à aceitação total destes termos. Se você
        não concorda com qualquer parte, não deve utilizar nossos serviços.
      </PageSection>

      <PageSection :index="2" title="Propriedade Intelectual">
        Todo o conteúdo, incluindo logos, banners de parceiros e tecnologias proprietárias, são
        protegidos por direitos autorais e marcas registradas.
      </PageSection>

      <PageSection :index="3" title="Limitação de Responsabilidade">
        Não nos responsabilizamos por interrupções temporárias de serviço ou por conteúdos externos
        fornecidos por nossos parceiros e anunciantes.
      </PageSection>
    </div>
  </PageLayout>
</template>
