<script setup lang="ts">
import { useLogin } from '@/composables/useLogin'

const isOpen = defineModel<boolean>({ default: false })

const {
  step,
  email,
  emailProps,
  code,
  codeProps,
  errors,
  isLoading,
  isLoggingInGoogle,
  handleNext,
  onLogin,
  onOtpComplete,
  loginWithGoogle,
  setStep,
} = useLogin()
</script>

<template>
  <Drawer v-model="isOpen">
    <div class="w-full p-7">
      <h1 class="pb-6 text-center text-2xl text-neutral-100">Entrar na conta</h1>

      <div class="flex flex-col gap-5">
        <template v-if="step === 'email'">
          <Button
            @click="loginWithGoogle"
            :loading="isLoggingInGoogle"
            variant="outline"
            size="full"
            shape="xl"
          >
            <img
              v-if="!isLoggingInGoogle"
              src="@/assets/images/google.svg"
              alt="Logo do Google"
              class="size-4"
            />
            Continuar com Google
          </Button>

          <div class="flex items-center justify-center">
            <span class="text-3xs tracking-widest text-neutral-400 uppercase">ou</span>
          </div>

          <form @submit.prevent="handleNext" class="flex flex-col gap-4">
            <Input
              id="email"
              v-model="email"
              v-bind="emailProps"
              label="E-mail"
              type="email"
              placeholder="Digite seu e-mail"
              :error="errors.email"
              required
            />
            <Button :loading="isLoading" variant="primary" size="full" shape="xl" type="submit">
              Continuar com e-mail
            </Button>
          </form>
        </template>

        <template v-else>
          <form @submit.prevent="onLogin" class="flex flex-col gap-4">
            <div class="w-full space-y-0.5 text-center">
              <p class="text-sm text-neutral-400">Para continuar, digite o código enviado para</p>
              <p class="truncate font-medium text-neutral-200" :title="email">{{ email }}</p>
            </div>

            <InputOtp
              v-model="code"
              v-bind="codeProps"
              placeholder="000000"
              :error="errors.code"
              autofocus
              @complete="onOtpComplete"
            />

            <Button :loading="isLoading" variant="primary" size="full" shape="xl" type="submit">
              Verificar código
            </Button>

            <button
              type="button"
              @click="setStep('email')"
              class="text-xs text-neutral-400 transition-colors hover:text-neutral-200"
            >
              ← Usar outro e-mail
            </button>
          </form>
        </template>
      </div>

      <footer class="mt-6 text-center">
        <p class="text-xs leading-relaxed text-neutral-500">
          Ao continuar, você concorda com a
          <RouterLink
            @click="isOpen = false"
            :to="{ name: 'privacy-policy' }"
            class="underline underline-offset-4 transition-colors hover:text-neutral-100"
          >
            Política de Privacidade</RouterLink
          >.
        </p>
      </footer>
    </div>
  </Drawer>
</template>
