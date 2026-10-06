<script setup lang="ts">
import { onKeyStroke } from '@vueuse/core'
import { computed, nextTick, ref, watch } from 'vue'

export interface Lesson {
  id: number
  slug: string
  name: string
  duration: number // seconds
  completed: boolean
}

export interface Module {
  id: number
  order: number
  name: string
  lessons: Lesson[]
}

const props = defineProps<{
  modules: Module[]
  currentLessonId: number
  completedCount: number
  totalCount: number
}>()

const emit = defineEmits<{
  select: [lesson: Lesson]
}>()

const formatTime = (s: number) => `${Math.floor(s / 60)} min`

const progress = (completed: number, total: number) =>
  total > 0 ? Math.round((completed / total) * 100) : 0

// --- LÓGICA DE NAVEGAÇÃO COM VUEUSE ---
const containerRef = ref<HTMLElement | null>(null)
const lessonRefs = ref<HTMLButtonElement[]>([])

const flatLessons = computed(() => {
  return props.modules.flatMap((mod) => mod.lessons)
})

const currentLessonIndex = computed(() => {
  return flatLessons.value.findIndex((l) => l.id === props.currentLessonId)
})

// Intercepta as setas para cima/baixo apenas quando o foco estiver dentro do containerRef
onKeyStroke(
  ['ArrowUp', 'ArrowDown'],
  (e) => {
    e.preventDefault()

    let targetIndex = currentLessonIndex.value

    if (e.key === 'ArrowDown' && targetIndex < flatLessons.value.length - 1) {
      targetIndex++
    } else if (e.key === 'ArrowUp' && targetIndex > 0) {
      targetIndex--
    }

    const targetLesson = flatLessons.value[targetIndex]
    if (targetLesson) {
      emit('select', targetLesson)

      nextTick(() => {
        lessonRefs.value[targetIndex]?.focus()
      })
    }
  },
  { target: containerRef },
)

watch(
  () => props.currentLessonId,
  () => {
    nextTick(() => {
      if (currentLessonIndex.value !== -1) {
        lessonRefs.value[currentLessonIndex.value]?.focus()
      }
    })
  },
)
</script>

<template>
  <div
    ref="containerRef"
    class="flex h-full min-h-0 flex-col focus:outline-none md:bg-black/20"
    tabindex="0"
  >
    <!-- Cabeçalho -->
    <div class="shrink-0 border-b border-white/7 px-4 py-4">
      <p class="text-3xs mb-1 font-semibold tracking-widest text-white/30 uppercase">
        Conteúdo do curso
      </p>

      <p class="text-sm font-medium text-white/85">Playlist de aulas</p>

      <div class="mt-3 flex items-center gap-2">
        <div class="h-0.5 flex-1 rounded-full bg-white/7">
          <div
            class="h-full rounded-full bg-white/40 transition-[width] duration-300"
            :style="{ width: `${progress(completedCount, totalCount)}%` }"
          />
        </div>

        <span class="text-2xs whitespace-nowrap text-white/30 tabular-nums">
          {{ completedCount }} / {{ totalCount }} aulas
        </span>
      </div>
    </div>

    <!-- Lista -->
    <div class="min-h-0 flex-1 overflow-y-auto">
      <div v-for="mod in modules" :key="mod.id">
        <div
          class="sticky top-0 z-10 border-b border-white/4 bg-neutral-900/30 px-4 py-2.5 backdrop-blur-sm"
        >
          <span class="text-3xs font-semibold tracking-widest text-white/30 uppercase">
            {{ String(mod.order).padStart(2, '0') }} · {{ mod.name }}
          </span>
        </div>

        <button
          v-for="lesson in mod.lessons"
          :key="lesson.id"
          ref="lessonRefs"
          class="flex w-full items-start gap-2.5 border-b border-white/4 px-4 py-3 text-left transition-colors focus:bg-white/10 focus:outline-none"
          :class="
            lesson.id === currentLessonId ? 'bg-white/7' : 'hover:bg-white/4 active:bg-white/6'
          "
          :aria-current="lesson.id === currentLessonId ? 'true' : undefined"
          @click="emit('select', lesson)"
        >
          <span class="mt-0.5 flex min-w-4 shrink-0 items-center justify-center">
            <i-mingcute:check-circle-fill
              v-if="lesson.completed && lesson.id !== currentLessonId"
              class="size-3.5 text-white/25"
            />

            <i-mingcute:play-fill
              v-else-if="lesson.id === currentLessonId"
              class="size-3 text-white/60"
            />

            <span v-else class="text-3xs leading-none font-medium text-white/25 tabular-nums">
              {{ String(lesson.id).padStart(2, '0') }}
            </span>
          </span>

          <div class="min-w-0 flex-1">
            <p
              class="truncate text-xs leading-snug font-medium"
              :class="lesson.id === currentLessonId ? 'text-white/85' : 'text-white/55'"
            >
              {{ lesson.name }}
            </p>

            <p class="text-2xs mt-0.5 text-white/30">
              <span v-if="lesson.id === currentLessonId" class="text-white/45"> Assistindo </span>

              <span v-else>
                {{ formatTime(lesson.duration) }}
              </span>
            </p>
          </div>
        </button>
      </div>
    </div>
  </div>
</template>
