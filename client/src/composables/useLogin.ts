import { computed, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useMutation } from '@pinia/colada'
import { useForm } from 'vee-validate'
import { toTypedSchema } from '@vee-validate/zod'
import { useAuthStore } from '@/stores/auth'
import { sendOtpMutation, verifyOtpMutation } from '@/client/@pinia/colada.gen'
import { zSendOtpData, zVerifyOtpData } from '@/client/zod.gen'

interface LoginForm {
  email: string
  code: string
}

export function useLogin() {
  const router = useRouter()
  const authStore = useAuthStore()

  const step = ref<'email' | 'otp'>('email')
  const isLoggingInGoogle = ref(false)

  // 1. Schema Dinâmico baseado no passo atual
  const schema = computed(() => {
    return step.value === 'email'
      ? toTypedSchema(zSendOtpData.shape.body)
      : toTypedSchema(zVerifyOtpData.shape.body)
  })

  // 2. Configuração do Form (Vee-Validate)
  const { errors, defineField, handleSubmit, setFieldError, setFieldValue } = useForm<LoginForm>({
    validationSchema: schema,
    initialValues: { email: '', code: '' },
  })

  const [email, emailProps] = defineField('email')
  const [code, codeProps] = defineField('code')

  // Limpa o código ao voltar para o e-mail
  watch(step, (newStep) => {
    if (newStep === 'email') setFieldValue('code', '')
  })

  // 3. Mutações
  const { mutate: sendOtp, isLoading: isSendingOtp } = useMutation({
    ...sendOtpMutation(),
    onSuccess: () => (step.value = 'otp'),
    onError: (error: any) => {
      setFieldError('email', error.response?.data?.message || 'Erro ao enviar o código')
    },
  })

  const { mutate: verifyOtp, isLoading: isVerifyingOtp } = useMutation({
    ...verifyOtpMutation(),
    onSuccess: (data) => {
      authStore.setAuth({ user: data.user })
      router.push({ name: 'home' })
    },
    onError: (error: any) => {
      setFieldError('code', error.response?.data?.message || 'Código inválido')
    },
  })

  // 4. Ações
  const handleNext = handleSubmit((values) => {
    sendOtp({ body: { email: values.email } })
  })

  const onLogin = handleSubmit((values) => {
    verifyOtp({
      body: { email: values.email, code: values.code },
    })
  })

  const onOtpComplete = (value: string) => {
    if (value.length === 6) onLogin()
  }

  const loginWithGoogle = () => {
    isLoggingInGoogle.value = true
    const API_URL = import.meta.env.VITE_API_BASE_URL
    window.location.href = `${API_URL}/auth/google/redirect`
  }

  const isLoading = computed(
    () => isSendingOtp.value || isVerifyingOtp.value || isLoggingInGoogle.value
  )

  return {
    // State
    step,
    email,
    emailProps,
    code,
    codeProps,
    errors,
    isLoading,
    isLoggingInGoogle,
    // Actions
    handleNext,
    onLogin,
    onOtpComplete,
    loginWithGoogle,
    setStep: (val: 'email' | 'otp') => (step.value = val)
  }
}
