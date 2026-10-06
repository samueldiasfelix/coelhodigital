<template>
  <div
    class="relative z-50 flex min-h-10 w-full items-center justify-center bg-orange-400 px-4 py-2 text-center text-sm font-medium text-white shadow-sm transition-all"
  >
    <div class="flex items-center gap-2">
      <i-mingcute:alert-line class="size-4 shrink-0" />

      <span>
        <slot />
      </span>

      <button class="ml-2 underline decoration-white/50 underline-offset-4 hover:decoration-white">
        Reenviar
      </button>
    </div>
  </div>
</template>
