type ErrorPayload = {
  message?: string | string[]
  error?: string
}

type ApiError = {
  response?: {
    data?: ErrorPayload
  }
  body?: ErrorPayload
  message?: string
}

export function getErrorMessage(
  error: unknown,
  fallback = 'Ocorreu um erro.',
): string {
  if (typeof error !== 'object' || error === null) {
    return fallback
  }

  const err = error as ApiError

  const responseMessage = err.response?.data?.message

  if (typeof responseMessage === 'string') {
    return responseMessage
  }

  if (Array.isArray(responseMessage)) {
    return responseMessage.filter(Boolean).join(', ')
  }

  const bodyMessage = err.body?.message

  if (typeof bodyMessage === 'string') {
    return bodyMessage
  }

  if (Array.isArray(bodyMessage)) {
    return bodyMessage.filter(Boolean).join(', ')
  }

  if (typeof err.response?.data?.error === 'string') {
    return err.response.data.error
  }

  if (typeof err.body?.error === 'string') {
    return err.body.error
  }

  if (typeof err.message === 'string') {
    return err.message
  }

  return fallback
}
