<script setup lang="ts">
import { getSliderBannersQuery, listProductsQuery } from '@/client/@pinia/colada.gen'
import { faqs } from '@/datas/faq'
import { useQuery } from '@pinia/colada'

const { data: banners, isLoading, error } = useQuery(getSliderBannersQuery())

const {
  data: gridProducts,
  isLoading: isLoadingGrid,
  error: errorGrid,
} = useQuery(
  listProductsQuery({
    query: { page: 1, limit: 6 },
  }),
)
</script>

<template>
  <!-- Slider -->
  <Section class="-mx-4">
    <SliderBanner :banners="banners" :is-loading="isLoading" :error="error" />
  </Section>

  <!-- Recentes -->
  <Section title="Recentes" tag="h1" title-class="text-xl font-bold">
    <SliderGrid :products="gridProducts" :is-loading="isLoadingGrid" :error="errorGrid" />
  </Section>

  <!-- Patrocinado -->
  <Section
    title-class="mb-4 inline-flex items-center gap-1 text-sm leading-normal font-medium text-neutral-300"
  >
    <template #title>
      <i-mingcute:information-line class="size-3.5" />
      <span class="text-xs">Patrocinado</span>
    </template>

    <BannerSponsored />
  </Section>

  <!-- Recomendados -->
  <Section title="Recomendados" tag="h1" title-class="text-xl font-bold">
    <SliderGrid :products="gridProducts" :is-loading="isLoadingGrid" :error="errorGrid" />
  </Section>

  <!-- Perguntas Frequentes -->
  <Section title="Perguntas Frequentes" title-class="mb-8 text-xl font-bold" centered class="mb-8">
    <Faq :faqs="faqs" />

    <div class="flex max-w-101 flex-col items-center justify-center">
      <p class="mb-6 text-center text-balance">Mais dúvidas?</p>

      <Button
        to="https://coelhodigital.com.br/whatsapp"
        target="_blank"
        rel="noopener noreferrer"
        class="h-12 w-74 text-sm font-semibold"
      >
        Suporte
      </Button>
    </div>
  </Section>
</template>
