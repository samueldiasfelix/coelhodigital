<script setup lang="ts">
defineProps<{
  index: number
  title: string
  highlighted?: boolean
}>()
</script>

<template>
  <article
    class="flex gap-6 py-7"
    :class="
      highlighted ? 'rounded-xl bg-white/2.5 px-5' : 'border-b border-white/5 last:border-none'
    "
  >
    <span class="text-white/18] min-w-7 shrink-0 pt-1 text-[0.6875rem] font-bold tracking-wider">
      {{ String(index).padStart(2, '0') }}
    </span>
    <div>
      <h2 class="mb-2.5 text-[0.9375rem] font-semibold tracking-[-0.01em] text-white/85">
        {{ title }}
      </h2>
      <p class="text-sm leading-[1.75] text-white/45">
        <slot />
      </p>
    </div>
  </article>
</template>
