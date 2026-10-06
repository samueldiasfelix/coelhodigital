<script setup lang="ts">
// import { getProductBySlugQuery } from '@/client/@pinia/colada.gen'
import ProductHero from '@/components/product/ProductHero.vue'
import ProductModule from '@/components/product/ProductModule.vue'
import Section from '@/components/Section.vue'
import { faqs } from '@/datas/faq'
import { useQuery } from '@pinia/colada'
import { useHead } from '@unhead/vue'
import { useClipboard } from '@vueuse/core'
import { useRoute } from 'vue-router'

const route = useRoute()
const { copy, copied } = useClipboard()

// const {
//   data: product,
//   isLoading,
//   error,
// } = useQuery(
//   getProductBySlugQuery({
//     path: { slug: route.params.slug as string },
//   }),
// )

// useHead({ title: () => product.value?.name })

const PRODUCT_LICENSE = 'XXXX-XXXX-XXXX-XXXX'
</script>

<template>
  <!-- Hero -->
  <!-- <ProductHero class="-mx-4 -mt-22" :product="product" :is-loading="isLoading" :error="error" /> -->

  <!-- Conteúdos -->
  <!-- <Section title="Conteúdos">
    <ProductModule :modules="modules" :is-loading="false" :error="null" />
  </Section> -->

  <!-- Patrocinado -->
  <Section
    title-class="mb-4 inline-flex items-center gap-1 text-sm leading-normal font-medium text-neutral-300"
  >
    <template #title>
      <i-mingcute:information-line class="size-3.5" />
      <span class="text-xs">Patrocinado</span>
    </template>

    <BannerGlobal />
  </Section>

  <!-- Licença -->
  <Section title="Licenças">
    <div class="overflow-hidden rounded-2xl bg-white/5 p-4 ring ring-white/10">
      <p class="text-xs tracking-wide text-neutral-500 uppercase">Chave da licença</p>
      <div class="flex items-center gap-1">
        <p class="mt-1 font-mono text-sm">
          {{ PRODUCT_LICENSE }}
        </p>
        <button type="button" @click="copy(PRODUCT_LICENSE)">
          <i-mingcute:check-line v-if="copied" class="size-3.5" />

          <i-mingcute:copy-2-line v-else class="size-3.75" />
        </button>
      </div>
    </div>
  </Section>

  <!-- Introdução -->
  <Section title="Introdução" tag="h1">
    <Image
      src="https://i.pinimg.com/736x/9e/24/3c/9e243cbfe7a3513b2018addc7465e679.jpg"
      class="aspect-video max-h-60 rounded-xl"
    />

    <div class="mt-4 grid grid-cols-2 gap-4">
      <div v-for="i in 2" :key="i" class="rounded-xl">
        <Image src="" class="mb-2 aspect-video rounded-xl" />
      </div>
    </div>
  </Section>

  <!-- FAQ -->
  <Section title="Perguntas Frequentes" tag="h2" title-class="mb-8 text-xl font-bold" centered>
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
