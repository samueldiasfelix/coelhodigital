<script setup lang="ts">
interface Faq {
  question: string
  answer: string
}

defineProps<{
  faq: Faq
  index: number
  isOpen: boolean
}>()

const emit = defineEmits<{
  toggle: [index: number]
}>()

function enter(el: Element) {
  const element = el as HTMLElement

  element.style.height = '0'
  element.style.opacity = '0'

  requestAnimationFrame(() => {
    element.style.transition = 'height 500ms ease-in-out, opacity 500ms ease-in-out'
    element.style.height = `${element.scrollHeight}px`
    element.style.opacity = '1'
  })
}

function afterEnter(el: Element) {
  const element = el as HTMLElement

  element.style.height = 'auto'
  element.style.transition = ''
}

function leave(el: Element) {
  const element = el as HTMLElement

  element.style.height = `${element.scrollHeight}px`
  element.style.opacity = '1'

  requestAnimationFrame(() => {
    element.style.transition = 'height 300ms ease-in-out, opacity 300ms ease-in-out'
    element.style.height = '0'
    element.style.opacity = '0'
  })
}
</script>

<template>
  <article class="rounded-2xl border border-neutral-700/70">
    <h3>
      <button
        :id="`faq-trigger-${index}`"
        type="button"
        class="flex w-full items-center justify-between gap-2.5 px-6 py-5 text-left text-neutral-200"
        :aria-expanded="isOpen"
        :aria-controls="`faq-panel-${index}`"
        @click="emit('toggle', index)"
      >
        <span class="font-semibold"> {{ index + 1 }}. {{ faq.question }} </span>

        <i-mingcute:add-fill
          class="size-4 shrink-0 transition-transform duration-300"
          :class="{ 'rotate-180': isOpen }"
        />
      </button>
    </h3>

    <Transition @enter="enter" @after-enter="afterEnter" @leave="leave">
      <div
        v-show="isOpen"
        :id="`faq-panel-${index}`"
        role="region"
        :aria-labelledby="`faq-trigger-${index}`"
        class="overflow-hidden"
      >
        <div class="px-6 pb-5 text-neutral-300">
          <div class="space-y-3 leading-6.75" v-html="faq.answer" />
        </div>
      </div>
    </Transition>
  </article>
</template>
