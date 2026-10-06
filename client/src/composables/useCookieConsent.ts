import { computed } from 'vue'
import { useLocalStorage } from '@vueuse/core'

export type ConsentStatus = 'accepted' | 'rejected'

const consent = useLocalStorage<ConsentStatus | null>(
  'cookie-consent',
  null
)

export function useCookieConsent() {
  return {
    consent,

    shouldShowBanner: computed(
      () => consent.value === null
    ),

    accept() {
      consent.value = 'accepted'
    },

    reject() {
      consent.value = 'rejected'
    }
  }
}
