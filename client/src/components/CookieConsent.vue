<script setup lang="ts">
import { useCookieConsent } from '@/composables/useCookieConsent'

const { shouldShowBanner, accept, reject } = useCookieConsent()
</script>

<template>
  <Transition name="fade">
    <aside
      v-if="shouldShowBanner"
      class="fixed right-4 bottom-4 left-4 z-50 rounded-2xl border border-white/10 bg-neutral-900 p-6 sm:left-auto sm:max-w-md"
    >
      <h2 class="mb-2 text-lg font-semibold text-white">Configurações de cookies</h2>

      <p class="mb-4 text-sm text-neutral-300">
        Utilizamos cookies para melhorar sua experiência, analisar o uso do site e aperfeiçoar
        nossos serviços. Consulte nossa
        <RouterLink :to="{ name: 'privacy-policy' }" class="underline">
          Política de Cookies </RouterLink
        >.
      </p>

      <div class="flex gap-2">
        <div class="flex-1">
          <Button
            variant="outline"
            size="full"
            shape="xl"
            class="h-10! text-sm font-semibold"
            @click="reject"
          >
            Rejeitar
          </Button>
        </div>

        <div class="flex-1">
          <Button
            variant="solid"
            size="full"
            shape="xl"
            class="h-10! text-sm font-semibold"
            @click="accept"
          >
            Aceitar
          </Button>
        </div>
      </div>
    </aside>
  </Transition>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.4s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
