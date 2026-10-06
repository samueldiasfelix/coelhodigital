<script setup lang="ts">
import { useField } from 'vee-validate'
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    id?: string
    label: string
    name: string
    error?: string
    placeholder?: string
    type?: string
    disabled?: boolean
    autocomplete?: string
    formatter?: (value: string) => string
    maxlength?: string | number
  }>(),
  {
    type: 'text',
    disabled: false,
    autocomplete: 'off',
  },
)

const inputId = computed(() => props.id ?? props.name)

const { value, errorMessage } = useField<string>(() => props.name)

function onInput(event: Event) {
  const input = event.target as HTMLInputElement
  const raw = input.value

  const formatted = props.formatter ? props.formatter(raw) : raw

  value.value = formatted
  input.value = formatted
}

const displayError = computed(() => props.error ?? errorMessage.value)
</script>

<template>
  <div class="flex flex-col items-start gap-2">
    <label v-if="label" :for="inputId" class="text-sm leading-none font-medium text-neutral-800">
      {{ label }}
    </label>

    <input
      :id="inputId"
      :value="value"
      :type="type"
      :name="name"
      :placeholder="placeholder"
      :disabled="disabled"
      :maxlength="maxlength"
      :autocomplete="autocomplete"
      class="h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs transition-all duration-200 ease-out outline-none placeholder:text-neutral-400 focus:ring-2 focus:ring-neutral-800/10 disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
      :class="
        displayError
          ? 'border-red-500 focus-visible:ring-red-500/20'
          : 'border-neutral-200 focus-visible:border-neutral-800/30 focus-visible:ring-neutral-800/20'
      "
      @input="onInput"
    />

    <Transition name="error">
      <p v-if="displayError" class="text-xs text-red-500">
        {{ displayError }}
      </p>
    </Transition>
  </div>
</template>

<style scoped>
.error-enter-active,
.error-leave-active {
  transition: all 0.2s ease;
}

.error-enter-from,
.error-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
