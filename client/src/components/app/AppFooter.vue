<script setup lang="ts">
import type { Component } from 'vue'
import type { RouteLocationRaw } from 'vue-router'
import IconInstagram from '~icons/mingcute/ins-line'
import IconX from '~icons/mingcute/social-x-line'
import IconWhatsapp from '~icons/mingcute/whatsapp-line'
import IconYoutube from '~icons/mingcute/youtube-line'

interface FooterLinkItem {
  label: string
  to: RouteLocationRaw
}

interface SocialLink {
  icon: Component
  href: string
  label: string
}

const props = withDefaults(
  defineProps<{
    links?: FooterLinkItem[]
    socials?: SocialLink[]
  }>(),
  {
    links: () => [
      { label: 'Política de Privacidade', to: { name: 'privacy-policy' } },
      { label: 'Termos de Uso', to: { name: 'terms-of-use' } },
      { label: 'Política de Reembolso', to: { name: 'refund-policy' } },
    ],
    socials: () => [
      { label: 'X', href: 'https://www.x.com/@CoelhoDigital', icon: IconX },
      { label: 'Instagram', href: 'https://www.instagram.com/@CoelhoDigital', icon: IconInstagram },
      { label: 'Whatsapp', href: 'https://wa.com', icon: IconWhatsapp },
      { label: 'Youtube', href: 'https://www.youtube.com/@CoelhoDigitaI', icon: IconYoutube },
    ],
  },
)

const currentYear = new Date().getFullYear()
</script>

<template>
  <footer class="mt-auto w-full px-4 py-8">
    <div class="mx-auto flex max-w-5xl flex-col items-center justify-between gap-8 md:flex-row">
      <nav class="flex flex-wrap justify-center gap-x-6 gap-y-4">
        <RouterLink
          v-for="link in links"
          :key="link.label"
          :to="link.to"
          class="group flex items-center gap-1.5 text-sm font-medium text-neutral-400 transition-colors hover:text-white"
        >
          {{ link.label }}
          <i-mingcute:external-link-line
            class="size-3.5 opacity-40 transition-opacity group-hover:opacity-100"
          />
        </RouterLink>
      </nav>

      <div class="flex items-center gap-5">
        <a
          v-for="social in socials"
          :key="social.label"
          :href="social.href"
          target="_blank"
          rel="noopener noreferrer"
          :aria-label="social.label"
          class="text-neutral-400 transition-all duration-200 hover:scale-110 hover:text-white"
        >
          <component :is="social.icon" class="size-5" />
        </a>
      </div>

      <div class="text-center text-xs font-light tracking-wide text-neutral-500 sm:text-right">
        <p>
          © {{ currentYear }} <span class="font-normal text-neutral-400">Coelho Digital</span>. All
          rights reserved.
        </p>
        <p class="mt-0.5 opacity-80">CNPJ: 67.046.952/0001-17</p>
      </div>
    </div>
  </footer>
</template>
