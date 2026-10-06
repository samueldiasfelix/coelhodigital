<template>
  <div
    class="flex h-16 w-full items-center justify-between gap-2 bg-amber-200 px-6 text-neutral-800"
  >
    <div>
      <p class="mb-0.5 text-xs font-bold">Sua conta não está verificada</p>
      <p class="text-3xs">
        Verifique seu e-mail para liberar todos os recursos e garantir sua segurança.
      </p>
    </div>

    <Button
      variant="primary"
      size="full"
      shape="xl"
      :to="{ name: 'account' }"
      class="h-10! max-w-30 bg-amber-50! text-xs"
    >
      Verificar
      <i-mingcute:arrow-right-line class="size-3.5 shrink-0" />
    </Button>
  </div>
</template>
