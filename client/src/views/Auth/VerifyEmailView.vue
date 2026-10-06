<script setup lang="ts">
import { verifyEmailQuery } from '@/client/@pinia/colada.gen'
import AuthFeedbackState from '@/components/auth/AuthFeedbackState.vue'
import { useAuthStore } from '@/stores/auth'
import { useQuery } from '@pinia/colada'
import { useHead } from '@unhead/vue'
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

useHead({ title: 'Verificar E-mail' })

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const token = computed(() => String(route.query.token))

const { state, asyncStatus } = useQuery(
  verifyEmailQuery({
    query: { token: token.value },
  }),
)

watch(
  () => state.value.status,
  async (status) => {
    if (status === 'success') {
      await authStore.refreshUser()
      setTimeout(() => router.push({ name: 'account' }), 3000)
    }
  },
)
</script>

<template>
  <div class="flex min-h-screen items-center justify-center px-4">
    <div class="w-full max-w-sm">
      <AuthFeedbackState
        v-if="!token"
        title="Link inválido"
        description="Nenhum token foi encontrado. Verifique se o link está correto."
      >
        <template #icon>
          <i-mingcute:warning-line class="size-7 text-white/40" />
        </template>
        <template #actions>
          <Button variant="solid" size="lg" shape="xl" @click="router.push({ name: 'account' })">
            Ir para Minha Conta
          </Button>
        </template>
      </AuthFeedbackState>

      <AuthFeedbackState
        v-else-if="asyncStatus === 'loading'"
        title="Verificando e-mail"
        description="Aguarde enquanto confirmamos seu e-mail..."
      >
        <template #icon>
          <IconLoading size="lg" />
        </template>
      </AuthFeedbackState>

      <AuthFeedbackState
        v-else-if="state.status === 'success'"
        variant="success"
        title="E-mail verificado!"
        :description="state.data.message"
      >
        <template #icon>
          <i-mingcute:check-2-line class="size-7 text-emerald-400" />
        </template>
        <template #actions>
          <div
            class="flex items-center gap-2 rounded-xl bg-white/5 px-4 py-2.5 ring-1 ring-white/5"
          >
            <IconLoading size="sm" />
            <span class="text-xs text-white/40">Redirecionando para Minha Conta...</span>
          </div>
        </template>
      </AuthFeedbackState>

      <AuthFeedbackState
        v-else-if="state.status === 'error'"
        variant="error"
        title="Falha na verificação"
        :description="state.error?.response?.data?.message ?? 'Link inválido ou expirado.'"
      >
        <template #icon>
          <i-mingcute:close-line class="size-7 text-purple-400" />
        </template>
        <template #actions>
          <Button variant="solid" size="lg" shape="xl" @click="router.push({ name: 'account' })">
            Solicitar novo link
          </Button>
        </template>
      </AuthFeedbackState>
    </div>
  </div>
</template>
