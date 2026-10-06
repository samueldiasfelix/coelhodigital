<script setup lang="ts">
import type { GetSliderBannersResponse as Banner } from '@/client/types.gen'
import 'swiper/css'
import { Autoplay } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { computed } from 'vue'

type BannerItem = Banner[number]

const props = withDefaults(
  defineProps<{
    banners?: Banner
    isLoading?: boolean
    error?: unknown
    refetch?: () => void
  }>(),
  {
    banners: () => [],
    isLoading: false,
    error: undefined,
    refetch: undefined,
  },
)

const modules = [Autoplay]

// Ativa o loop apenas se houver mais de 1 banner original carregado
const isLoopActive = computed(() => props.banners.length > 1)

/**
 * Duplica os banners caso a lista seja menor que 6 para o Swiper Loop funcionar corretamente.
 */
const formattedBanners = computed<BannerItem[]>(() => {
  if (!props.banners?.length) return []

  if (props.banners.length > 1 && props.banners.length < 6) {
    const factor = Math.ceil(6 / props.banners.length)
    return Array.from({ length: factor }, () => props.banners).flat()
  }

  return props.banners
})

/**
 * Retorna a rota correta para o banner.
 */
const resolveRoute = (banner: BannerItem): string => {
  if (banner.product?.slug) {
    return `/produtos/${banner.product.slug}`
  }
  return banner.linkUrl || ''
}
</script>

<template>
  <div class="w-full overflow-x-hidden py-10">
    <swiper
      v-if="isLoading"
      :centered-slides="true"
      :space-between="0"
      :slides-per-view="1.14"
      :breakpoints="{
        '768': { slidesPerView: 1.5 },
        '1024': { slidesPerView: 2.2 },
      }"
      class="w-full"
    >
      <swiper-slide v-for="n in 3" :key="n">
        <Skeleton class="h-125 w-full rounded-3xl" />
      </swiper-slide>
    </swiper>

    <div v-else-if="error" class="mx-4">
      <div
        class="flex h-125 w-full flex-col items-center justify-center rounded-3xl border border-purple-500/10 bg-purple-500/5 p-6 text-center backdrop-blur-sm"
      >
        <i-mingcute:warning-fill class="mb-3 h-8 w-8 text-purple-500" />
        <p class="mb-3 text-sm font-medium text-purple-200">
          Não foi possível carregar os banners de destaque.
        </p>
        <button
          v-if="refetch"
          @click="refetch"
          class="rounded-lg bg-purple-500/20 px-4 py-1.5 text-xs font-semibold text-purple-300 transition-colors hover:bg-purple-500/30"
        >
          Tentar novamente
        </button>
      </div>
    </div>

    <swiper
      v-else-if="banners.length > 0"
      :modules="modules"
      :loop="isLoopActive"
      :centered-slides="true"
      :space-between="0"
      :slides-per-view="1.14"
      :breakpoints="{
        '768': { slidesPerView: 1.5 },
        '1024': { slidesPerView: 2.2 },
      }"
      :autoplay="{ delay: 4000 }"
      class="w-full"
    >
      <swiper-slide v-for="(banner, index) in formattedBanners" :key="`${banner.id}-${index}`">
        <RouterLink v-if="banner.product?.slug || banner.linkUrl" :to="resolveRoute(banner)">
          <Image :src="banner.imageUrl" :alt="banner.title" class="h-125 w-full rounded-3xl" />
        </RouterLink>

        <Image v-else :src="banner.imageUrl" :alt="banner.title" class="h-125 w-full rounded-3xl" />
      </swiper-slide>
    </swiper>

    <div v-else class="mx-4">
      <div
        class="flex h-125 w-full flex-col items-center justify-center rounded-3xl border border-zinc-500/10 bg-zinc-500/5 p-6 text-center backdrop-blur-sm"
      >
        <i-mingcute:folder-warning-line class="mb-3 h-8 w-8 text-zinc-500" />
        <p class="text-sm text-zinc-400">Nenhum banner em destaque disponível.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.swiper {
  overflow: visible;
}

.swiper-slide {
  transition: all 0.5s ease;
  filter: blur(2px);
  opacity: 0.5;
  transform: scale(0.9);
}

.swiper-slide-active {
  filter: blur(0);
  opacity: 1;
  transform: scale(1.05);
}
</style>
