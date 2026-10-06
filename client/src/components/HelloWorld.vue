<script setup lang="ts">
defineProps<{
  msg: string
}>()
</script>

<template>
  <div class="text-center lg:text-left">
    <h1 class="relative -top-2.5 text-4xl font-medium text-emerald-500">
      {{ msg }}
    </h1>

    <h3 class="text-xl">
      You’ve successfully created a project with
      <a
        href="https://vite.dev/"
        target="_blank"
        rel="noopener"
        class="text-emerald-500 transition-colors hover:bg-emerald-500/10"
        >Vite</a
      >
      +
      <a
        href="https://vuejs.org/"
        target="_blank"
        rel="noopener"
        class="text-emerald-500 transition-colors hover:bg-emerald-500/10"
        >Vue 3</a
      >. What's next?
    </h3>
  </div>
</template>
