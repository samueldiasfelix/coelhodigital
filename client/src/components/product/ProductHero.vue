<script setup lang="ts">
import type { GetProductBySlugResponse as Product } from '@/client/types.gen'

defineProps<{
  product: Product | undefined
  isLoading: boolean
  error: Error | null
}>()
</script>

<template>
  <div v-if="isLoading">Carregando...</div>

  <div v-else-if="error">Erro ao carregar produto.</div>

  <section v-else-if="product" class="flex flex-col">
    <div class="relative w-full">
      <Image :src="product.coverUrl" :alt="product.name" class="max-h-60 min-h-60 w-full" />
      <div
        class="absolute inset-0 bg-linear-to-t from-neutral-800 from-0% via-neutral-800/80 via-40% to-transparent to-100%"
      ></div>
    </div>

    <div class="relative z-10 -mt-12 flex w-full flex-col justify-end px-4">
      <div class="flex flex-col">
        <h1 class="mb-3 text-2xl font-bold">{{ product.name }}</h1>

        <ul class="mb-4 flex flex-wrap items-center gap-x-2 text-xs text-neutral-400">
          <li>
            <span
              class="flex h-6 items-center justify-center rounded bg-yellow-400 px-1.75 text-xs font-bold text-neutral-800 capitalize ring ring-yellow-100/10"
            >
              Novo Produto
            </span>
          </li>

          <li>
            <span
              class="inline-flex items-center rounded bg-white/15 px-1 py-1 capitalize ring ring-white/10"
              >Vitálico</span
            >
          </li>

          <li>10 Módulos</li>
        </ul>
      </div>

      <div class="mb-4 max-h-52 overflow-hidden">
        <p class="text-sm leading-5 text-neutral-200">
          {{ product.description }}
        </p>
      </div>

      <div class="flex w-full flex-row items-center gap-2">
        <Button variant="solid" size="full" @click="" class="h-12 font-bold">
          <i-mingcute:play-fill class="size-5" />
          Assistir
        </Button>

        <Button variant="ghost" class="size-12 shrink-0" @click="">
          <i-mingcute:bookmark-add-line class="size-6" />
        </Button>
      </div>
    </div>
  </section>
</template>
