<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  src: { type: String, default: '/audio/bgm2.mp3' },
  title: { type: String, default: 'Portfolio Ambience' },
  artist: { type: String, default: 'Background Music' },
  initialVolume: { type: Number, default: 0.35 }
})

const playerRef = ref(null)
const audioRef = ref(null)
const isPlaying = ref(false)
const isMuted = ref(false)
const isExpanded = ref(false)
const volume = ref(props.initialVolume)
const userPaused = ref(false)
const waitingInteraction = ref(false)

const removeUnlockListeners = () => {
  window.removeEventListener('pointerdown', handleFirstInteraction)
  window.removeEventListener('keydown', handleFirstInteraction)
}

const tryPlay = async () => {
  const audio = audioRef.value
  if (!audio || userPaused.value) return
  try {
    audio.volume = volume.value
    await audio.play()
    waitingInteraction.value = false
    removeUnlockListeners()
  } catch {
    // Browser memblokir autoplay sebelum ada interaksi pertama
    waitingInteraction.value = true
  }
}

const handleFirstInteraction = (e) => {
  // Klik di dalam pemutar ditangani tombolnya sendiri,
  // supaya musik tidak langsung terjeda lagi
  if (playerRef.value?.contains(e.target)) return
  tryPlay()
}

const togglePlay = () => {
  const audio = audioRef.value
  if (!audio) return
  if (isPlaying.value) {
    userPaused.value = true
    waitingInteraction.value = false
    removeUnlockListeners()
    audio.pause()
  } else {
    userPaused.value = false
    tryPlay()
  }
}

const toggleMute = () => {
  isMuted.value = !isMuted.value
  if (audioRef.value) audioRef.value.muted = isMuted.value
}

const handleVolumeChange = (e) => {
  volume.value = Number(e.target.value)
  const audio = audioRef.value
  if (!audio) return
  audio.volume = volume.value
  if (volume.value > 0 && isMuted.value) toggleMute()
}

onMounted(() => {
  window.addEventListener('pointerdown', handleFirstInteraction, { passive: true })
  window.addEventListener('keydown', handleFirstInteraction, { passive: true })
  tryPlay()
})

onUnmounted(() => {
  removeUnlockListeners()
  audioRef.value?.pause()
})
</script>

<template>
  <div
    ref="playerRef"
    class="font-body fixed bottom-4 right-4 z-40 flex max-w-[calc(100vw-2rem)] items-center gap-3 rounded-full border border-[#D2B29B]/40 bg-[#120C0C]/95 p-1.5 pr-4 text-[#EDE3DC] shadow-2xl sm:bottom-6 sm:right-6"
  >
    <audio
      ref="audioRef"
      :src="src"
      loop
      preload="metadata"
      @play="isPlaying = true"
      @pause="isPlaying = false"
    ></audio>

    <!-- Putar / jeda -->
    <button
      type="button"
      :aria-label="isPlaying ? 'Jeda musik latar' : 'Putar musik latar'"
      class="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#D2B29B] text-[#120C0C] transition-colors hover:bg-[#EDE3DC]"
      @click="togglePlay"
    >
      <span
        v-if="waitingInteraction && !isPlaying"
        aria-hidden="true"
        class="pointer-events-none absolute inset-0 rounded-full border border-[#D2B29B] motion-safe:animate-ping"
      ></span>
      <svg v-if="isPlaying" aria-hidden="true" class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor">
        <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
      </svg>
      <svg v-else aria-hidden="true" class="h-4 w-4 translate-x-0.5" viewBox="0 0 24 24" fill="currentColor">
        <path d="M8 5v14l11-7z" />
      </svg>
    </button>

    <!-- Info lagu, klik untuk membuka volume -->
    <button type="button" :aria-expanded="isExpanded" class="flex min-w-0 items-center gap-3 text-left" @click="isExpanded = !isExpanded">
      <span aria-hidden="true" class="flex h-3.5 shrink-0 items-end gap-0.5">
        <span
          v-for="n in 3"
          :key="n"
          class="eq-bar w-0.5 bg-[#B4535F]"
          :class="{ playing: isPlaying }"
          :style="{ animationDelay: `${n * 0.18}s` }"
        ></span>
      </span>
      <span class="min-w-0 max-w-[8rem]">
        <span class="block truncate text-[11px] uppercase tracking-wider">{{ title }}</span>
        <span class="block truncate text-[10px] text-[#EDE3DC]/55">
          {{ isPlaying ? 'Sedang diputar' : waitingInteraction ? 'Klik untuk musik' : artist }}
        </span>
      </span>
    </button>

    <!-- Volume -->
    <div v-if="isExpanded" class="flex items-center gap-2 border-l border-[#33262A] pl-3">
      <button type="button" class="text-[10px] uppercase tracking-wider text-[#D2B29B]" @click="toggleMute">
        {{ isMuted || volume === 0 ? 'Bisu' : 'Suara' }}
      </button>
      <input
        type="range"
        min="0"
        max="1"
        step="0.05"
        :value="isMuted ? 0 : volume"
        aria-label="Atur volume musik"
        class="h-1 w-16 accent-[#D2B29B]"
        @input="handleVolumeChange"
      />
    </div>
  </div>
</template>

<style scoped>
.font-body { font-family: 'Inter', sans-serif; }

.eq-bar { height: 5px; }
.eq-bar.playing { animation: eq 0.8s ease-in-out infinite; }

@keyframes eq {
  0%, 100% { height: 4px; }
  50% { height: 14px; }
}

@media (prefers-reduced-motion: reduce) {
  .eq-bar.playing { animation: none; height: 10px; }
}
</style>