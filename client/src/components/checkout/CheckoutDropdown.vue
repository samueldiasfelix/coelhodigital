<script setup lang="ts">
export type DropdownOption = {
  value: string
  label: string
}

defineProps<{
  id?: string
  open: boolean
  options: DropdownOption[]
  modelValue?: string
}>()

const emit = defineEmits<{
  (e: 'select', value: string): void
}>()
</script>

<template>
  <Transition
    enter-active-class="transition duration-150 ease-out"
    enter-from-class="opacity-0 scale-95 translate-y-1"
    enter-to-class="opacity-100 scale-100 translate-y-0"
    leave-active-class="transition duration-100 ease-in"
    leave-from-class="opacity-100 scale-100 translate-y-0"
    leave-to-class="opacity-0 scale-95 translate-y-1"
  >
    <div
      v-if="open"
      :id="id"
      role="listbox"
      class="absolute top-full left-0 z-50 mt-1 w-full rounded-md border border-neutral-200 bg-white shadow-md"
    >
      <div class="p-1">
        <button
          v-for="opt in options"
          :key="opt.value"
          type="button"
          role="option"
          :aria-selected="modelValue === opt.value"
          :class="[
            'flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-sm hover:bg-neutral-100',
            modelValue === opt.value && 'bg-neutral-100',
          ]"
          @click="emit('select', opt.value)"
        >
          <span>{{ opt.label }}</span>

          <i-lucide:check v-if="modelValue === opt.value" class="size-4 text-neutral-500" />
        </button>
      </div>
    </div>
  </Transition>
</template>
