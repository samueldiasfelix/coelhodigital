<script setup lang="ts">
import { useField } from 'vee-validate'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import CheckoutDropdown, { type DropdownOption } from './CheckoutDropdown.vue'

const props = defineProps<{
  id?: string
  name: string
  label?: string
  options: DropdownOption[]
}>()

const inputId = computed(() => props.id ?? props.name)

const { value: model, errorMessage } = useField<string>(() => props.name)

const open = ref(false)
const rootRef = ref<HTMLElement | null>(null)

// Seleciona automaticamente a primeira opção se nenhuma estiver selecionada
watch(
  () => props.options,
  (newOptions) => {
    // Verificamos se o array existe, tem itens e se o primeiro item é válido
    if (newOptions && newOptions.length > 0 && newOptions[0]) {
      const hasValidSelection = newOptions.some((o) => o.value === model.value)
      if (!hasValidSelection) {
        model.value = newOptions[0].value
      }
    }
  },
  { immediate: true },
)

const selectedLabel = computed(() => {
  return props.options.find((o) => o.value === model.value)?.label ?? 'Selecione'
})

function select(value: string) {
  model.value = value
  open.value = false
}

function handleClickOutside(event: MouseEvent) {
  if (!rootRef.value) return

  if (!rootRef.value.contains(event.target as Node)) {
    open.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<template>
  <div ref="rootRef" class="relative flex flex-col items-start gap-2">
    <label v-if="label" :for="inputId" class="text-sm leading-none font-medium text-neutral-800">
      {{ label }}
    </label>

    <button
      :id="inputId"
      type="button"
      role="combobox"
      :aria-expanded="open"
      :aria-controls="`${inputId}-listbox`"
      :aria-invalid="!!errorMessage"
      class="flex h-9 w-full items-center justify-between rounded-md border bg-transparent px-3 text-sm shadow-xs transition outline-none hover:border-neutral-400 focus:ring-2 focus:ring-neutral-800/10"
      :class="
        errorMessage
          ? 'border-red-500 focus:ring-red-500/20'
          : 'border-neutral-200 focus:border-neutral-800/30 focus:ring-neutral-800/10'
      "
      @click="open = !open"
    >
      <span class="text-sm text-neutral-800">
        {{ selectedLabel }}
      </span>

      <i-lucide:chevron-down
        class="size-4 text-neutral-400 transition-transform"
        :class="{ 'rotate-180': open }"
      />
    </button>

    <p v-if="errorMessage" class="text-xs text-red-500">
      {{ errorMessage }}
    </p>

    <CheckoutDropdown
      :id="`${inputId}-listbox`"
      :open="open"
      :options="options"
      :model-value="model"
      @select="select"
    />
  </div>
</template>
