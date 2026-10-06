<script setup lang="ts">
import 'swiper/css'
import { Swiper, SwiperSlide } from 'swiper/vue'

interface ModuleItem {
  id: number | string
  order: number
  slug: string
  name: string
  coverUrl: string
}

defineProps<{
  modules?: ModuleItem[]
  isLoading: boolean
  error: unknown
  refetch?: () => void
}>()
</script>

<template>
  <div class="product-slider-container -mx-4 mt-4 overflow-x-hidden">
    <swiper
      v-if="isLoading"
      :slides-per-view="1.2"
      :space-between="16"
      :slides-offset-before="16"
      :slides-offset-after="16"
      :grab-cursor="true"
      class="w-full"
    >
      <swiper-slide v-for="n in 3" :key="n">
        <Skeleton class="aspect-9/13 w-full rounded-xl" />
      </swiper-slide>
    </swiper>

    <div v-else-if="error" class="mx-4">
      <div
        class="flex aspect-9/13 w-full flex-col items-center justify-center rounded-xl border border-purple-500/10 bg-purple-500/5 p-6 text-center backdrop-blur-sm"
      >
        <i-mingcute:warning-fill class="mb-3 h-8 w-8 text-purple-500" />
        <p class="mb-3 text-sm font-medium text-purple-200">
          Não foi possível carregar os conteúdos.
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
      v-else-if="modules?.length"
      :slides-per-view="1.75"
      :space-between="16"
      :slides-offset-before="16"
      :slides-offset-after="16"
      :grab-cursor="true"
      class="w-full"
    >
      <swiper-slide v-for="module in modules" :key="module.id">
        <RouterLink
          :to="{ name: 'modules-show', params: { slug: module.slug } }"
          class="group relative block overflow-hidden rounded-xl"
        >
          <Image
            :src="module.coverUrl"
            :alt="module.name"
            class="aspect-9/13 w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />

          <div class="absolute inset-0 bg-linear-to-t from-black/90 via-black/20 to-transparent" />

          <div class="absolute inset-x-0 bottom-0 p-4 text-white">
            <span class="mb-2 block text-xs font-medium text-white/70">
              Módulo {{ module.order }}
            </span>

            <h3 class="line-clamp-2 text-lg font-semibold">
              {{ module.name }}
            </h3>
          </div>
        </RouterLink>
      </swiper-slide>
    </swiper>

    <div v-else class="mx-4">
      <div
        class="flex aspect-video w-full flex-col items-center justify-center rounded-xl border border-white/5 bg-white/5 p-6 text-center"
      >
        <i-mingcute:folder-warning-line class="mb-3 h-8 w-8 text-zinc-500" />
        <p class="text-sm text-zinc-400">Nenhum conteúdo disponível no momento.</p>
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
