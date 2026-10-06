<script setup lang="ts">
import type { ListProductsResponse } from '@/client/types.gen'
import 'swiper/css'
import { Swiper, SwiperSlide } from 'swiper/vue'

defineProps<{
  products: ListProductsResponse | undefined
  isLoading: boolean
  error: unknown
  refetch?: () => void
}>()
</script>

<template>
  <div class="product-slider-container -mx-4 mt-4 overflow-x-hidden">
    <!-- Loading -->
    <swiper
      v-if="isLoading || !products"
      :slides-per-view="1.2"
      :space-between="16"
      :slides-offset-before="16"
      :slides-offset-after="16"
      :grab-cursor="true"
      class="w-full"
    >
      <swiper-slide v-for="n in 3" :key="n">
        <Skeleton class="aspect-video w-full rounded-xl" />
      </swiper-slide>
    </swiper>

    <!-- Error -->
    <div v-else-if="error" class="mx-4">
      <div
        class="flex aspect-video w-full flex-col items-center justify-center rounded-xl border border-purple-500/10 bg-purple-500/5 p-6 text-center backdrop-blur-sm"
      >
        <i-mingcute:warning-fill class="mb-3 h-8 w-8 text-purple-500" />
        <p class="mb-3 text-sm font-medium text-purple-200">
          Não foi possível carregar os produtos.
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

    <!-- Response -->
    <swiper
      v-else-if="products && products.length > 0"
      :slides-per-view="1.2"
      :space-between="16"
      :slides-offset-before="16"
      :slides-offset-after="16"
      :grab-cursor="true"
      class="w-full"
    >
      <swiper-slide v-for="product in products" :key="product.id">
        <RouterLink :to="{ name: '', params: { slug: product.slug } }" class="w-full rounded-xl">
          <Image
            :src="product.coverUrl"
            :alt="product.name"
            class="aspect-video w-full rounded-lg"
          />
        </RouterLink>
      </swiper-slide>
    </swiper>

    <!-- Empty -->
    <div v-else class="mx-4">
      <div
        class="flex aspect-video w-full flex-col items-center justify-center rounded-xl border border-white/5 bg-white/5 p-6 text-center"
      >
        <i-mingcute:folder-warning-line class="mb-3 h-8 w-8 text-zinc-500" />
        <p class="text-sm text-zinc-400">Nenhum produto disponível no momento.</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.swiper {
  overflow: visible;
}

.swiper-slide {
  transition: opacity 0.3s ease;
}

.swiper-slide:not(.swiper-slide-active) {
  opacity: 0.7;
}
</style>
