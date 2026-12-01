<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  src: { type: String, default: '/audio/bgm2.mp3' },
  title: { type: String, default: 'Portfolio Ambience' },
  artist: { type: String, default: 'Background Music' },
  initialVolume: { type: Number, default: 0.35 }
})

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
    audio.volume = isMuted.value ? 0 : volume.value
    await audio.play()
    isPlaying.value = true
    waitingInteraction.value = false
    removeUnlockListeners()
  } catch {
    // Browser memblokir autoplay sebelum ada klik/sentuhan pertama
    isPlaying.value = false
    waitingInteraction.value = true
  }
}

const handleFirstInteraction = () => {
  if (!userPaused.value && !isPlaying.value) {
    tryPlay()
  }
}

const togglePlay = async () => {
  const audio = audioRef.value
  if (!audio) return

  if (isPlaying.value) {
    audio.pause()
    isPlaying.value = false
    userPaused.value = true
    waitingInteraction.value = false
    removeUnlockListeners()
  } else {
    userPaused.value = false
    await tryPlay()
  }
}

const toggleMute = () => {
  const audio = audioRef.value
  if (!audio) return
  isMuted.value = !isMuted.value
  audio.muted = isMuted.value
}

const handleVolumeChange = (e) => {
  const val = Number(e.target.value)
  volume.value = val
  if (audioRef.value) {
    audioRef.value.volume = val
    if (val > 0 && isMuted.value) {
      isMuted.value = false
      audioRef.value.muted = false
    }
  }
}

onMounted(() => {
  tryPlay()
  window.addEventListener('pointerdown', handleFirstInteraction, { passive: true })
  window.addEventListener('keydown', handleFirstInteraction, { passive: true })
})

onUnmounted(() => {
  removeUnlockListeners()
  if (audioRef.value) {
    audioRef.value.pause()
  }
})
</script>

<template>
  <div class="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 flex items-center justify-end">
    <audio
      ref="audioRef"
      :src="src"
      loop
      preload="metadata"
      @play="isPlaying = true"
      @pause="isPlaying = false"
    ></audio>

    <!-- Floating Glassmorphic Player -->
    <div
      class="flex items-center gap-2.5 p-2 rounded-2xl bg-slate-900/85 backdrop-blur-xl border border-slate-800/90 shadow-2xl shadow-slate-950/80 transition-all duration-300"
      @mouseenter="isExpanded = true"
      @mouseleave="isExpanded = false"
    >
      <!-- Tombol Play / Pause Utama -->
      <button
        type="button"
        :aria-label="isPlaying ? 'Jeda musik latar' : 'Putar musik latar'"
        class="relative h-10 w-10 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400 hover:bg-sky-500/25 hover:text-white flex items-center justify-center transition-all shrink-0 cursor-pointer"
        @click="togglePlay"
      >
        <!-- Ping halus jika menunggu interaksi pertama -->
        <span
          v-if="waitingInteraction && !isPlaying"
          class="animate-ping absolute inset-0 rounded-xl bg-sky-400/25 pointer-events-none"
        ></span>

        <!-- Ikon Pause -->
        <svg
          v-if="isPlaying"
          xmlns="http://www.w3.org/2000/svg"
          class="h-4 w-4"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <rect x="6" y="5" width="4" height="14" rx="1" />
          <rect x="14" y="5" width="4" height="14" rx="1" />
        </svg>

        <!-- Ikon Play -->
        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          class="h-4 w-4 translate-x-0.5"
          viewBox="0 0 24 24"
          fill="currentColor"
        >
          <path d="M8 5.14v14l11-7-11-7z" />
        </svg>
      </button>

      <!-- Equalizer Bars + Info Lagu -->
      <button
        type="button"
        class="flex items-center gap-2.5 pr-1 text-left cursor-pointer"
        @click="isExpanded = !isExpanded"
      >
        <!-- Animasi Equalizer -->
        <div class="flex items-end gap-0.5 h-3.5 w-4 shrink-0" aria-hidden="true">
          <span
            :class="[
              'w-1 bg-sky-400 rounded-full transition-all',
              isPlaying ? 'eq-bar-1' : 'h-1.5 opacity-50'
            ]"
          ></span>
          <span
            :class="[
              'w-1 bg-emerald-400 rounded-full transition-all',
              isPlaying ? 'eq-bar-2' : 'h-2.5 opacity-50'
            ]"
          ></span>
          <span
            :class="[
              'w-1 bg-sky-400 rounded-full transition-all',
              isPlaying ? 'eq-bar-3' : 'h-1 opacity-50'
            ]"
          ></span>
        </div>

        <div class="min-w-0 max-w-[130px] sm:max-w-[160px]">
          <p class="text-xs font-semibold text-slate-100 truncate leading-tight">
            {{ title }}
          </p>
          <p class="text-[10px] font-mono text-slate-400 truncate mt-0.5">
            {{ isPlaying ? 'Sedang diputar' : (waitingInteraction ? 'Klik untuk musik' : artist) }}
          </p>
        </div>
      </button>

      <!-- Kontrol Volume & Mute (Muncul saat di-hover / di-klik) -->
      <div
        v-if="isExpanded"
        class="flex items-center gap-2 pl-2 border-l border-slate-800 pr-1"
      >
        <button
          type="button"
          :aria-label="isMuted ? 'Nyalakan suara' : 'Bisukan suara'"
          class="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          @click="toggleMute"
        >
          <!-- Ikon Muted -->
          <svg
            v-if="isMuted || volume === 0"
            xmlns="http://www.w3.org/2000/svg"
            class="h-4 w-4 text-rose-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
          </svg>

          <!-- Ikon Volume Aktif -->
          <svg
            v-else
            xmlns="http://www.w3.org/2000/svg"
            class="h-4 w-4 text-sky-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
          </svg>
        </button>

        <input
          type="range"
          min="0"
          max="1"
          step="0.05"
          :value="isMuted ? 0 : volume"
          aria-label="Atur volume musik"
          class="w-16 accent-sky-400 cursor-pointer h-1 bg-slate-800 rounded-lg"
          @input="handleVolumeChange"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes eqPulse {
  0%, 100% { height: 4px; }
  50% { height: 14px; }
}
.eq-bar-1 {
  animation: eqPulse 0.85s ease-in-out infinite;
}
.eq-bar-2 {
  animation: eqPulse 0.65s ease-in-out infinite 0.2s;
}
.eq-bar-3 {
  animation: eqPulse 0.95s ease-in-out infinite 0.35s;
}
</style>