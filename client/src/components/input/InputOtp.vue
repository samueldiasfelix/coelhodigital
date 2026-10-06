<script setup lang="ts">
import { nextTick, ref, watch } from 'vue'

const props = defineProps<{
  modelValue?: string
  error?: string
  label?: string
  autofocus?: boolean
}>()

const emit = defineEmits<{
  'update:modelValue': [value: string]
  complete: [value: string]
}>()

const digits = ref<string[]>(Array(6).fill(''))
const inputs = ref<HTMLInputElement[]>([])

// Sincroniza valor externo (ex: reset de formulário)
watch(
  () => props.modelValue,
  (val) => {
    const str = val ?? ''
    digits.value = Array(6)
      .fill('')
      .map((_, i) => str[i] ?? '')
  },
  { immediate: true },
)

watch(
  () => props.autofocus,
  (val) => {
    if (val) {
      nextTick(() => inputs.value[0]?.focus())
    }
  },
  { immediate: true },
)

function emitValue() {
  const value = digits.value.join('')
  emit('update:modelValue', value)
  if (value.length === 6 && digits.value.every((d) => d !== '')) {
    emit('complete', value)
  }
}

function onInput(index: number, event: Event) {
  const target = event.target as HTMLInputElement
  const char = target.value.replace(/\D/g, '').slice(-1)
  digits.value[index] = char

  if (char && index < 5) {
    inputs.value[index + 1]?.focus()
  }

  emitValue()
}

function onKeydown(index: number, event: KeyboardEvent) {
  if (event.key === 'Backspace') {
    if (digits.value[index]) {
      digits.value[index] = ''
      emitValue()
    } else if (index > 0) {
      inputs.value[index - 1]?.focus()
    }
  }

  if (event.key === 'ArrowLeft' && index > 0) inputs.value[index - 1]?.focus()
  if (event.key === 'ArrowRight' && index < 5) inputs.value[index + 1]?.focus()
}

function onPaste(event: ClipboardEvent) {
  const pasted = event.clipboardData?.getData('text').replace(/\D/g, '').slice(0, 6) ?? ''
  if (!pasted) return
  event.preventDefault()

  digits.value = Array(6)
    .fill('')
    .map((_, i) => pasted[i] ?? '')

  emitValue()
  inputs.value[Math.min(pasted.length, 5)]?.focus()
}
</script>

<template>
  <div class="w-full space-y-2">
    <label v-if="label" class="ml-1 text-sm font-medium text-neutral-400">
      {{ label }}
    </label>

    <div class="flex gap-2 sm:gap-3">
      <input
        v-for="(_, index) in digits"
        :key="index"
        ref="inputs"
        :value="digits[index]"
        type="text"
        inputmode="numeric"
        maxlength="1"
        autocomplete="one-time-code"
        class="h-12 w-full rounded-xl border bg-neutral-800 text-center text-xl font-semibold text-neutral-100 transition-all outline-none"
        :class="[
          error
            ? 'border-purple-500 focus:border-purple-500'
            : 'border-white/10 focus:border-white/30',
          digits[index] ? 'border-white/20' : '',
        ]"
        @input="onInput(index, $event)"
        @keydown="onKeydown(index, $event)"
        @paste="onPaste"
      />
    </div>

    <InputError class="mt-1.5 ml-1" :error="error" />
  </div>
</template>
