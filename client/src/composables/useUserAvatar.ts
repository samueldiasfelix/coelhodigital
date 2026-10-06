import { updateAvatarMutation } from '@/client/@pinia/colada.gen'
import { useAuthStore } from '@/stores/auth'
import { useMutation } from '@pinia/colada'
import { computed, ref } from 'vue'

const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp']
const MAX_FILE_SIZE = 1 * 1024 * 1024

export function useUserAvatar() {
  const authStore = useAuthStore()
  const fileInput = ref<HTMLInputElement | null>(null)
  const localAvatarError = ref<string | null>(null)

  const {
    mutate: uploadAvatar,
    isLoading: isUploadingAvatar,
    error: uploadAvatarError,
  } = useMutation({
    ...updateAvatarMutation(),
    onSuccess: (data) => {
      authStore.user = data
    },
  })

  const triggerFileSelect = () => fileInput.value?.click()

  const handleFileChange = (event: Event) => {
    const target = event.target as HTMLInputElement
    const file = target.files?.[0]
    if (!file) return

    localAvatarError.value = null

    if (!ALLOWED_MIMES.includes(file.type)) {
      localAvatarError.value = 'Formato de imagem inválido. Use JPEG, PNG ou WebP.'
      target.value = ''
      return
    }

    if (file.size > MAX_FILE_SIZE) {
      localAvatarError.value = 'O tamanho da imagem não pode exceder 1 MB.'
      target.value = ''
      return
    }

    uploadAvatar({ body: { avatar: file } })
    target.value = ''
  }

  const avatarError = computed(() => {
    if (localAvatarError.value) return localAvatarError.value
    return (
      uploadAvatarError.value?.response?.data?.errors?.[0]?.message ||
      uploadAvatarError.value?.response?.data?.message ||
      uploadAvatarError.value?.message ||
      null
    )
  })

  return {
    fileInput,
    isUploadingAvatar,
    avatarError,
    triggerFileSelect,
    handleFileChange,
  }
}
