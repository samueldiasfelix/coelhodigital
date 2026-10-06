import { requestEmailVerificationMutation, updateUserMutation } from '@/client/@pinia/colada.gen'
import { zUpdateUserData } from '@/client/zod.gen'
import { useAuthStore } from '@/stores/auth'
import { useMutation } from '@pinia/colada'
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { computed, ref } from 'vue'

export function useUserAccount() {
  const authStore = useAuthStore()
  const verificationSent = ref(false)

 const { handleSubmit, defineField, resetForm, meta, errors, setFieldError } = useForm({
    validationSchema: toTypedSchema(zUpdateUserData.shape.body),
    initialValues: { name: authStore.user?.name ?? '' },
  })

  const [nameValue, nameAttrs] = defineField('name')

  const { mutate: updateUser, isLoading: isUpdatingName } = useMutation({
    ...updateUserMutation(),
    onSuccess: (data) => {
      authStore.user = data
      resetForm({ values: { name: data.name } })
    },
    onError: (error) => {
      setFieldError(
        'name',
        error.response?.data?.errors?.[0]?.message ||
          error.response?.data?.message ||
          error.message,
      )
    },
  })

  const {
    mutate: requestEmailVerification,
    isLoading: isSendingVerification,
    error: verificationMutationError,
  } = useMutation({
    ...requestEmailVerificationMutation(),
    onSuccess: () => {
      verificationSent.value = true
    },
  })

  const onSubmitName = handleSubmit((values) => {
    updateUser({ body: values })
  })

  const handleSendVerificationEmail = () => {
    verificationSent.value = false
    requestEmailVerification({})
  }

  const user = computed(() => authStore.user)

  return {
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
  }
}
