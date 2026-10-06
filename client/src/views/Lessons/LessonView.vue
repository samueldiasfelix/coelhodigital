<script setup lang="ts">
import type { Lesson, Module } from '@/components/lesson/LessonSidebar.vue'
import type { Attachment } from '@/components/lesson/LessonTabs.vue'
import { useHead } from '@unhead/vue'
import { computed, ref } from 'vue'

// ── Mock data (substituir por useQuery) ──────────────────────
const modules: Module[] = [
  {
    id: 1,
    order: 1,
    name: 'Introdução',
    lessons: [
      {
        id: 1,
        slug: 'o-que-e-infoproduto',
        name: 'O que é um infoproduto',
        duration: 720,
        completed: true,
      },
      {
        id: 2,
        slug: 'escolhendo-nicho',
        name: 'Escolhendo seu nicho',
        duration: 1080,
        completed: true,
      },
    ],
  },
  {
    id: 2,
    order: 2,
    name: 'Estratégias',
    lessons: [
      {
        id: 3,
        slug: 'funil-de-vendas',
        name: 'Funil de vendas do zero',
        duration: 1320,
        completed: true,
      },
      { id: 4, slug: 'trafego', name: 'Tráfego orgânico vs pago', duration: 1680, completed: true },
      {
        id: 5,
        slug: 'monetizacao',
        name: 'Estratégias de monetização',
        duration: 2140,
        completed: false,
      },
      {
        id: 6,
        slug: 'precificacao',
        name: 'Precificação e posicionamento',
        duration: 1800,
        completed: false,
      },
      {
        id: 7,
        slug: 'copywriting',
        name: 'Copywriting para infoprodutos',
        duration: 1500,
        completed: false,
      },
    ],
  },
  {
    id: 3,
    order: 3,
    name: 'Monetizando',
    lessons: [
      { id: 8, slug: 'lancamento', name: 'Lançamento perpétuo', duration: 2400, completed: false },
      { id: 9, slug: 'upsell', name: 'Upsell e order bump', duration: 900, completed: false },
      {
        id: 10,
        slug: 'afiliados',
        name: 'Escalando com afiliados',
        duration: 1920,
        completed: false,
      },
    ],
  },
]

const attachments: Attachment[] = [
  { id: 1, name: 'Planilha de precificação', size: '48 KB', type: 'pdf', url: '#' },
  { id: 2, name: 'Roteiro do funil de vendas', size: '22 KB', type: 'doc', url: '#' },
  { id: 3, name: 'Referências externas da aula', type: 'link', url: '#' },
]
// ─────────────────────────────────────────────────────────────

const currentLessonId = ref(5)
const drawerOpen = ref(false)

const allLessons = computed(() => modules.flatMap((m) => m.lessons))
const completedCount = computed(() => allLessons.value.filter((l) => l.completed).length)

const currentLesson = computed<Lesson | undefined>(() =>
  allLessons.value.find((l) => l.id === currentLessonId.value),
)

const currentModule = computed<Module | undefined>(() =>
  modules.find((m) => m.lessons.some((l) => l.id === currentLessonId.value)),
)

const isDone = ref(false)

function selectLesson(lesson: Lesson) {
  currentLessonId.value = lesson.id
  isDone.value = lesson.completed
  drawerOpen.value = false // fecha drawer no mobile ao selecionar
}

function markDone() {
  isDone.value = !isDone.value
  if (currentLesson.value) currentLesson.value.completed = isDone.value
}

function prevLesson() {
  const idx = allLessons.value.findIndex((l) => l.id === currentLessonId.value)
  const prev = allLessons.value[idx - 1]

  if (prev) {
    selectLesson(prev)
  }
}

function nextLesson() {
  const idx = allLessons.value.findIndex((l) => l.id === currentLessonId.value)
  const next = allLessons.value[idx + 1]

  if (next) {
    selectLesson(next)
  }
}

const isFirst = computed(() => allLessons.value[0]?.id === currentLessonId.value)
const isLast = computed(() => {
  const lastLesson = allLessons.value[allLessons.value.length - 1]
  return lastLesson?.id === currentLessonId.value
})

useHead({ title: () => currentLesson.value?.name ?? 'Aula' })
</script>

<template>
  <div class="relative -mx-4 -mt-16 flex flex-col md:grid md:grid-cols-[1fr_300px]">
    <div class="flex flex-col">
      <LessonPlayer
        poster-url="https://i.pinimg.com/736x/61/0d/d8/610dd8551df435ccfedff4ac56151d04.jpg"
        :duration="currentLesson?.duration ?? 0"
        @ended="nextLesson"
      />

      <div class="border-b border-white/7 px-4 py-4 md:px-5">
        <p class="text-3xs mb-1.5 font-semibold tracking-wider text-white/30 uppercase">
          Módulo {{ String(currentModule?.order ?? 1).padStart(2, '0') }} · Aula
          {{ String(currentLesson?.id ?? 1).padStart(2, '0') }}
        </p>
        <h1 class="mb-3 leading-snug font-semibold text-white/85">
          {{ currentLesson?.name }}
        </h1>

        <div class="flex flex-wrap items-center gap-2">
          <span
            class="text-2xs flex items-center gap-1 rounded-full border border-white/7 px-2.5 py-1 text-white/40"
          >
            <i-mingcute:time-line class="size-3" />
            {{ Math.floor((currentLesson?.duration ?? 0) / 60) }} min
          </span>
          <span class="text-2xs rounded-full border border-white/7 px-2.5 py-1 text-white/40"
            >Introdução</span
          >
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2 border-b border-white/7 px-4 py-3 md:px-5">
        <Button
          size="md"
          variant="ghost"
          class="w-full flex-1 text-xs font-medium sm:w-auto sm:flex-none"
          :class="
            isDone
              ? 'border-white/20 bg-white! font-bold! text-neutral-800! hover:bg-white/80!'
              : 'text-white/45'
          "
          @click="markDone"
        >
          <i-mingcute:check-circle-fill v-if="isDone" class="size-3.5" />
          <i-mingcute:check-circle-line v-else class="size-3.5" />
          {{ isDone ? 'Concluída' : 'Marcar como concluída' }}
        </Button>

        <div class="flex min-w-25 flex-1 flex-row gap-2">
          <Button
            size="md"
            variant="ghost"
            shape="rounded"
            class="flex-1"
            :disabled="isFirst"
            @click="prevLesson"
          >
            <i-mingcute:arrow-left-line class="size-3.5" />
          </Button>

          <Button
            size="md"
            variant="ghost"
            shape="rounded"
            class="flex-1"
            :disabled="isLast"
            @click="nextLesson"
          >
            <i-mingcute:arrow-right-line class="size-3.5" />
          </Button>
        </div>
      </div>

      <LessonTabs
        description="Nesta aula você vai aprender as principais estratégias para monetizar seu conhecimento através de infoprodutos..."
        :attachments="attachments"
      />
    </div>

    <div class="hidden overflow-hidden border-l border-white/7 md:flex md:flex-col">
      <LessonSidebar
        :modules="modules"
        :current-lesson-id="currentLessonId"
        :completed-count="completedCount"
        :total-count="allLessons.length"
        @select="selectLesson"
      />
    </div>

    <!-- Patrocinado -->

    <BannerGlobal class="p-4" />

    <Drawer v-model="drawerOpen">
      <LessonSidebar
        :modules="modules"
        :current-lesson-id="currentLessonId"
        :completed-count="completedCount"
        :total-count="allLessons.length"
        @select="selectLesson"
      />
    </Drawer>

    <Button
      size="lg"
      variant="ghost"
      shape="circle"
      class="fixed! right-4 bottom-5 z-30 border border-white/15 bg-white/10 text-xs font-medium text-white/75 shadow-xl backdrop-blur-md transition-colors active:bg-white/20 md:hidden"
      @click="drawerOpen = true"
    >
      <i-mingcute:list-check-fill class="size-4" />
      Aulas
      <span class="text-white/40 tabular-nums">{{ completedCount }}/{{ allLessons.length }}</span>
    </Button>
  </div>
</template>
