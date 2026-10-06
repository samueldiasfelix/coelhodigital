<script setup lang="ts">
import Button from '@/components/Button.vue'
import { computed, ref } from 'vue'

const props = defineProps<{
  src?: string
  posterUrl?: string
  duration: number // seconds
}>()

defineEmits<{ ended: [] }>()

const playing = ref(false)
const currentTime = ref(0)
const muted = ref(false)

const playbackRates = [1, 1.5, 2]
const playbackRateIndex = ref(0)

const isFullscreen = ref(false)

const currentPlaybackRate = computed(() => playbackRates[playbackRateIndex.value])

const progress = computed(() =>
  props.duration > 0 ? (currentTime.value / props.duration) * 100 : 0,
)

const formatTime = (s: number) => {
  const m = Math.floor(s / 60)
  const sec = Math.floor(s % 60)

  return `${m}:${String(sec).padStart(2, '0')}`
}

function togglePlay() {
  playing.value = !playing.value
}

function toggleMute() {
  muted.value = !muted.value
}

function togglePlaybackRate() {
  playbackRateIndex.value = (playbackRateIndex.value + 1) % playbackRates.length
}

async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen()
      isFullscreen.value = true
    } else {
      await document.exitFullscreen()
      isFullscreen.value = false
    }
  } catch (error) {
    console.error(error)
  }
}

function seek(e: MouseEvent) {
  const bar = e.currentTarget as HTMLElement
  const rect = bar.getBoundingClientRect()

  const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))

  currentTime.value = Math.round(pct * props.duration)
}
</script>

<template>
  <div class="relative aspect-video w-full bg-black">
    <div v-if="posterUrl" class="pointer-events-none absolute inset-0 h-full w-full opacity-55">
      <Image
        src="https://i.pinimg.com/736x/36/cd/12/36cd12906400b7d18fe281f5573318e1.jpg"
        alt=""
        class="h-full w-full"
      />
    </div>

    <!-- Center play -->
    <Button
      size="md"
      shape="circle"
      variant="ghost"
      class="absolute top-1/2 left-1/2 size-12 -translate-x-1/2 -translate-y-1/2 border border-white/20 md:size-13"
      :aria-label="playing ? 'Pausar' : 'Reproduzir'"
      @click="togglePlay"
    >
      <i-mingcute:play-fill v-if="!playing" class="ml-0.5 size-5 text-white" />
      <i-mingcute:pause-fill v-else class="size-5 text-white" />
      <!-- <IconLoading v-if="isLoading" size="xl" /> -->
    </Button>

    <!-- Bottom controls -->
    <div class="absolute right-0 bottom-0 left-0 px-3 pb-2.5">
      <!-- Progress -->
      <div class="mb-2.5 h-0.75 cursor-pointer rounded-full bg-white/15" @click="seek">
        <div
          class="h-full rounded-full bg-white transition-all duration-150"
          :style="{ width: `${progress}%` }"
        />
      </div>

      <!-- Controls row -->
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <Button
            size="sm"
            shape="circle"
            variant="ghost"
            :aria-label="playing ? 'Pausar' : 'Reproduzir'"
            @click="togglePlay"
          >
            <i-mingcute:play-fill v-if="!playing" class="size-4 text-white" />
            <i-mingcute:pause-fill v-else class="size-4 text-white" />
          </Button>

          <span class="text-xs text-white/55 tabular-nums">
            {{ formatTime(currentTime) }} / {{ formatTime(duration) }}
          </span>
        </div>

        <div class="flex items-center gap-2">
          <!-- Volume -->
          <Button
            size="sm"
            shape="circle"
            variant="ghost"
            :aria-label="muted ? 'Ativar som' : 'Silenciar'"
            @click="toggleMute"
          >
            <i-mingcute:volume-off-fill v-if="muted" class="size-4 text-white" />

            <i-mingcute:volume-fill v-else class="size-4 text-white" />
          </Button>

          <!-- Playback Rate -->
          <Button
            size="sm"
            shape="circle"
            variant="ghost"
            aria-label="Velocidade"
            @click="togglePlaybackRate"
          >
            <span class="text-xs font-medium text-white"> {{ currentPlaybackRate }}×</span>
          </Button>

          <!-- Fullscreen -->
          <Button
            size="sm"
            shape="circle"
            variant="ghost"
            :aria-label="isFullscreen ? 'Sair da tela cheia' : 'Entrar em tela cheia'"
            @click="toggleFullscreen"
          >
            <i-mingcute:fullscreen-exit-fill v-if="isFullscreen" class="size-4 text-white" />

            <i-mingcute:fullscreen-fill v-else class="size-4 text-white" />
          </Button>
        </div>
      </div>
    </div>
  </div>
</template>
