<script setup lang="ts">
import { useUserAccount } from '@/composables/useUserAccount'
import { useUserAvatar } from '@/composables/useUserAvatar'
import { useHead } from '@unhead/vue'
import { computed } from 'vue'

useHead({ title: 'Minha Conta' })

const {
  user,
  nameValue,
  nameAttrs,
  errors,
  meta,
  isUpdatingName,
  isSendingVerification,
  verificationSent,
  verificationMutationError,
  onSubmitName,
  handleSendVerificationEmail,
} = useUserAccount()

const { fileInput, isUploadingAvatar, avatarError, triggerFileSelect, handleFileChange } =
  useUserAvatar()

const isLoading = computed(() => isUpdatingName.value || isUploadingAvatar.value)
</script>

<template>
  <PageLayout>
    <PageHeader
      eyebrow="Configurações"
      title="Minha Conta"
      subtitle="Gerencie as informações do seu perfil, avatar e dados de acesso."
    />

    <div class="space-y-10">
      <div class="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
        <Avatar size="2xl" :ring="2" :src="user?.avatarUrl" :loading="isLoading" />

        <div class="space-y-2">
          <input
            ref="fileInput"
            type="file"
            accept="image/jpeg, image/png, image/webp"
            class="hidden"
            :disabled="isLoading"
            @change="handleFileChange"
          />

          <Button
            variant="solid"
            size="lg"
            shape="xl"
            :disabled="isLoading"
            @click="triggerFileSelect"
          >
            Alterar
          </Button>

          <InputError v-if="avatarError" :error="avatarError" />
        </div>
      </div>

      <form class="max-w-md space-y-6" @submit="onSubmitName">
        <div class="space-y-2">
          <Input
            v-model="nameValue"
            v-bind="nameAttrs"
            label="Nome de usuário"
            placeholder="Seu nome"
            :error="errors.name"
            :disabled="isLoading"
          />

          <Button
            type="submit"
            variant="solid"
            size="lg"
            shape="xl"
            :disabled="isLoading || !meta.dirty || !meta.valid"
          >
            Salvar
          </Button>
        </div>

        <div class="space-y-2 border-t border-white/5 pt-6">
          <span class="block text-xs font-semibold tracking-wider text-white/40 uppercase">
            Endereço de E-mail
          </span>

          <Input :model-value="user?.email ?? ''" label="email" disabled>
            <template #right>
              <Badged v-if="user?.emailVerifiedAt" label="Verificado" variant="success" />
              <Badged v-else label="Aguardando verificação" variant="warning" />
            </template>
          </Input>

          <div v-if="!user?.emailVerifiedAt" class="space-y-2 pt-1">
            <Button
              variant="outline"
              size="lg"
              shape="xl"
              :disabled="isSendingVerification || verificationSent"
              :loading="isSendingVerification"
              @click="handleSendVerificationEmail"
            >
              {{ verificationSent ? 'E-mail enviado!' : 'Enviar link de verificação' }}
            </Button>

            <InputError
              v-if="verificationMutationError || verificationSent"
              :error="
                verificationMutationError?.response?.data?.errors?.[0]?.message ||
                verificationMutationError?.response?.data?.message ||
                verificationMutationError?.message
              "
              :hint="
                verificationSent
                  ? 'Um link de confirmação foi enviado para a sua caixa de entrada.'
                  : undefined
              "
            />
          </div>
        </div>
      </form>
    </div>
  </PageLayout>
</template>
