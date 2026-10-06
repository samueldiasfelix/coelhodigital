<script setup lang="ts">
interface Props {
  id: string
  label?: string
  autocomplete?: string
  error?: string
  type?: 'text' | 'password' | 'email' | 'number' // and more
  placeholder?: string
  disabled?: boolean
  required?: boolean
  readonly?: boolean
}

defineOptions({ inheritAttrs: false })

withDefaults(defineProps<Props>(), {
  autocomplete: 'off',
})

const model = defineModel<string>()
</script>

<template>
  <div class="flex w-full flex-col gap-1.5">
    <label v-if="label" :for="id" class="sr-only">
      {{ label }}
    </label>

    <input
      :id="id"
      v-model="model"
      v-bind="$attrs"
      :autocomplete="autocomplete"
      :placeholder="placeholder"
      :class="[
        'h-12 w-full rounded-xl border bg-neutral-800 px-4 text-neutral-100 placeholder-neutral-500 transition-all outline-none',
        error
          ? 'border-purple-500 bg-purple-600/10 focus:border-purple-500'
          : 'border-white/10 focus:border-white/30',
      ]"
    />

    <InputError :error="error" class="mt-0.5 ml-1" />
  </div>
</template>
