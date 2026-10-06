<script setup lang="ts">
import { useRouter } from 'vue-router'

const router = useRouter()

function goBack() {
  if (window.history.length > 1) {
    router.back()
  } else {
    router.push('/')
  }
}
</script>

<template>
  <section
    class="relative flex min-h-[80vh] flex-col items-center justify-center overflow-hidden px-6 text-center"
  >
    <div
      aria-hidden="true"
      class="pointer-events-none absolute top-1/2 left-1/2 h-120 w-120 -translate-x-1/2 translate-y-[-60%] rounded-full bg-[radial-gradient(circle,rgba(0,0,0,0.15)_0%,transparent_70%)]"
    />

    <div
      aria-hidden="true"
      class="text-[clamp(7rem,20vw,11rem)] leading-none font-black tracking-[-0.04em] text-transparent select-none"
      style="-webkit-text-stroke: 1px rgba(0, 0, 0, 1)"
    >
      404
    </div>

    <div aria-hidden="true" class="my-6 h-px w-8 bg-black/15" />

    <h1 class="text-[1.375rem] font-semibold tracking-[-0.02em] text-black/80">
      Produto não encontrado ou indisponível.
    </h1>

    <div class="mt-10 flex flex-col items-center gap-3.5">
      <Button
        @click="goBack"
        variant="solid"
        size="xl"
        shape="xl"
        class="bg-black! text-neutral-100!"
      >
        Voltar ao início
      </Button>
    </div>
  </section>
</template>
