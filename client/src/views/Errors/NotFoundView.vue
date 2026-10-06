<script setup lang="ts">
import { useHead } from '@unhead/vue'
import { useRouter } from 'vue-router'

useHead({ title: 'Página não encontrada' })

const router = useRouter()
</script>

<template>
  <section
    class="relative flex min-h-[80vh] flex-col items-center justify-center overflow-hidden px-6 text-center"
  >
    <div
      aria-hidden="true"
      class="pointer-events-none absolute top-1/2 left-1/2 h-120 w-120 -translate-x-1/2 translate-y-[-60%] rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.03)_0%,transparent_70%)]"
    />

    <div
      aria-hidden="true"
      class="text-[clamp(7rem,20vw,11rem)] leading-none font-black tracking-[-0.04em] text-transparent select-none"
      style="-webkit-text-stroke: 1px rgba(255, 255, 255, 0.08)"
    >
      404
    </div>

    <div aria-hidden="true" class="my-6 h-px w-8 bg-white/15" />

    <h1 class="text-[1.375rem] font-semibold tracking-[-0.02em] text-white/90">
      Página não encontrada
    </h1>

    <div class="mt-10 flex flex-col items-center gap-3.5">
      <Button @click="router.push('/')" variant="solid" size="xl" shape="xl">
        Voltar ao início
      </Button>
    </div>
  </section>
</template>
