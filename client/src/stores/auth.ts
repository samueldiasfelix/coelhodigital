import { getCurrentUser, logoutUser } from '@/client/sdk.gen'
import type { GetCurrentUserResponse } from '@/client/types.gen'
import router from '@/router'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

type AuthUser = GetCurrentUserResponse['user']

export const useAuthStore = defineStore('auth', () => {
  const user = ref<AuthUser | null>(null)

  const isUserLoaded = ref(false)

  let initializingPromise: Promise<void> | null = null

  const isAuthenticated = computed(() => !!user.value)
  const isEmailVerified = computed(() => !!user.value?.emailVerifiedAt)

  function setAuth(data: { user: AuthUser }) {
    user.value = data.user
    isUserLoaded.value = true
  }

  async function logout() {
    try {
      await logoutUser()
    } finally {
      user.value = null
      isUserLoaded.value = true
      router.push({ name: 'login' })
    }
  }

  async function initializeAuth() {
    if (isUserLoaded.value) return
    if (initializingPromise) return initializingPromise


    initializingPromise = (async () => {
      try {
        const { data, error } = await getCurrentUser()
        user.value = error || !data ? null : data.user
      } catch {
        user.value = null
      } finally {
        isUserLoaded.value = true
        initializingPromise = null
      }
    })()

    return initializingPromise
  }

  async function refreshUser() {
    try {
      const { data, error } = await getCurrentUser()
      if (!error && data) {
        user.value = data.user
      }
    } catch {
      // mantém estado atual
    }
  }

  return {
    user,
    isUserLoaded,

    isAuthenticated,
    isEmailVerified,

    setAuth,
    logout,
    initializeAuth,
    refreshUser,
  }
})
