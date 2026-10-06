<script setup lang="ts">
// Utilizando o defineModel (padrão do Vue 3.4+) para um v-model nativo, limpo e tipado
const model = defineModel<string>({ default: '' })
</script>

<template>
  <textarea
    v-model="model"
    class="min-h-32 w-full resize-y rounded-xl border border-white/7 bg-white/4 px-3 py-2.5 text-sm leading-6 text-white/75 transition-colors outline-none placeholder:text-white/20 focus:border-white/15"
  />
</template>
