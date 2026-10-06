<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

const currentYear = new Date().getFullYear()

type FooterLink = {
  label: string
  to: RouteLocationRaw
}

const footerLinks: FooterLink[] = [
  {
    label: 'Política de Privacidade',
    to: { name: 'privacy-policy' },
  },
  {
    label: 'Política de Reembolso',
    to: { name: 'refund-policy' },
  },
  {
    label: 'Termos de Uso',
    to: { name: 'terms-of-use' },
  },
]
</script>

<template>
  <footer class="mb-2 flex flex-col items-center bg-white px-6 py-4">
    <div class="flex items-center gap-2.5 px-5 py-2">
      <div class="flex size-8 items-center justify-center rounded-full bg-neutral-100">
        <i-mingcute:safety-certificate-line class="size-4 text-neutral-800" />
      </div>

      <div class="space-y-1.5 text-xs leading-3">
        <p class="font-semibold">Ambiente seguro</p>
        <p class="text-neutral-500">Seus dados confidenciais</p>
      </div>
    </div>

    <div class="space-y-4 px-6 pt-2 text-center text-xs text-neutral-500">
      <p class="max-w-138">
        Ao clicar em "Comprar agora", declaro que concordo com a

        <template v-for="(link, index) in footerLinks" :key="link.label">
          <RouterLink class="underline" :to="link.to">
            {{ link.label }}
          </RouterLink>

          <span v-if="index < footerLinks.length - 1"> e </span> </template
        >.
      </p>

      <div class="text-center text-xs font-light tracking-wide sm:text-right">
        <p>
          © {{ currentYear }} <span class="font-normal">Coelho Digital</span>. All rights reserved.
        </p>
        <p class="mt-0.5">CNPJ: 67.046.952/0001-17</p>
      </div>
    </div>
  </footer>
</template>
