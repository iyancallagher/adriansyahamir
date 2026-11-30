<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  about: { type: Object, default: null }
})

// Interaktivitas: Expand/Collapse biografi jika teks panjang agar tetap proporsional di layar
const isExpanded = ref(false)
const BIO_LIMIT = 450

const isLongBio = computed(() => {
  return (props.about?.biography?.length || 0) > BIO_LIMIT
})

const displayedBio = computed(() => {
  const text = props.about?.biography || ''
  if (!isLongBio.value || isExpanded.value) return text
  return text.slice(0, BIO_LIMIT).trimEnd() + '...'
})

// Estimasi waktu baca otomatis
const readingMinutes = computed(() => {
  const words = (props.about?.biography || '').trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
})

// Interaktivitas: Modal Pratinjau CV PDF
const showCvModal = ref(false)

// Interaktivitas: Salin lokasi dengan feedback instan
const copiedLocation = ref(false)
const copyLocation = async () => {
  if (!props.about?.location) return
  try {
    await navigator.clipboard.writeText(props.about.location)
    copiedLocation.value = true
    setTimeout(() => {
      copiedLocation.value = false
    }, 2000)
  } catch {
    // Abaikan jika browser membatasi clipboard
  }
}

// Interaktivitas: Efek tilt halus pada kartu foto
const photoTilt = ref({ x: 0, y: 0 })
const handlePhotoMove = (e) => {
  const rect = e.currentTarget.getBoundingClientRect()
  const x = (e.clientX - rect.left) / rect.width - 0.5
  const y = (e.clientY - rect.top) / rect.height - 0.5
  photoTilt.value = { x: y * -8, y: x * 8 }
}
const resetPhotoTilt = () => {
  photoTilt.value = { x: 0, y: 0 }
}
</script>

<template>
  <section
    v-if="about"
    id="about"
    class="relative isolate overflow-hidden bg-slate-950 text-white py-14 sm:py-20 border-b border-slate-800/80"
  >
    <!-- Ambient Glow Halus -->
    <div
      aria-hidden="true"
      class="pointer-events-none absolute top-1/3 -left-24 -z-10 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl"
    ></div>
    <div
      aria-hidden="true"
      class="pointer-events-none bottom-10 right-0 -z-10 absolute h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl"
    ></div>

    <div class="max-w-6xl mx-auto px-4 sm:px-6">
      <!-- Header Section -->
      <div class="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span class="inline-block font-mono text-xs uppercase tracking-widest text-sky-400 mb-1.5">
            // 01. Tentang Saya
          </span>
          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
            {{ about.title || 'Biografi' }}
          </h2>
        </div>

        <!-- Badge Estimasi Baca -->
        <div
          v-if="about.biography"
          class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-slate-400"
        >
          <span class="h-1.5 w-1.5 rounded-full bg-sky-400"></span>
          <span>{{ readingMinutes }} mnt baca</span>
        </div>
      </div>

      <!-- Bento Grid Layout -->
      <div class="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        
        <!-- Kolom Foto Profil Interaktif -->
        <div v-if="about.photo_url" class="md:col-span-5 lg:col-span-4 flex">
          <div
            class="group relative w-full rounded-2xl bg-slate-900/80 border border-slate-800 p-3 shadow-2xl transition-transform duration-200 ease-out flex flex-col justify-between"
            :style="{
              transform: `perspective(900px) rotateX(${photoTilt.x}deg) rotateY(${photoTilt.y}deg)`
            }"
            @mousemove="handlePhotoMove"
            @mouseleave="resetPhotoTilt"
          >
            <!-- Frame Foto -->
            <div class="relative overflow-hidden rounded-xl aspect-square bg-slate-950 border border-slate-800/80">
              <img
                :src="about.photo_url"
                :alt="about.title || 'Foto profil'"
                loading="lazy"
                class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent"></div>

              <!-- Corner Frame Accents -->
              <span class="absolute top-2.5 left-2.5 h-3 w-3 border-t-2 border-l-2 border-sky-400/80 rounded-tl"></span>
              <span class="absolute top-2.5 right-2.5 h-3 w-3 border-t-2 border-r-2 border-sky-400/80 rounded-tr"></span>
              <span class="absolute bottom-2.5 left-2.5 h-3 w-3 border-b-2 border-l-2 border-sky-400/80 rounded-bl"></span>
              <span class="absolute bottom-2.5 right-2.5 h-3 w-3 border-b-2 border-r-2 border-sky-400/80 rounded-br"></span>
            </div>

            <!-- Bar Info Bawah Foto -->
            <div class="pt-3 px-1 flex items-center justify-between text-xs font-mono text-slate-400">
              <span class="inline-flex items-center gap-1.5 text-emerald-400">
                <span class="h-2 w-2 rounded-full bg-emerald-400"></span>
                Verified Profile
              </span>
              <span>ID // 01</span>
            </div>
          </div>
        </div>

        <!-- Kolom Konten Biografi & Aksi -->
        <div
          :class="about.photo_url ? 'md:col-span-7 lg:col-span-8' : 'md:col-span-12'"
          class="flex flex-col justify-between gap-5"
        >
          <!-- Strip Kartu Meta Interaktif -->
          <div v-if="about.location" class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <!-- Kartu Lokasi (Klik untuk Salin) -->
            <button
              type="button"
              title="Klik untuk menyalin lokasi"
              class="group flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-900/75 border border-slate-800 hover:border-sky-500/50 hover:bg-slate-900 transition-all text-left"
              @click="copyLocation"
            >
              <div class="flex items-center gap-3 min-w-0">
                <div class="p-2 rounded-lg bg-sky-500/10 text-sky-400 border border-sky-500/20 shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div class="min-w-0">
                  <p class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Domisili</p>
                  <p class="text-sm font-medium text-slate-100 truncate">{{ about.location }}</p>
                </div>
              </div>

              <span class="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 group-hover:text-sky-400 shrink-0">
                {{ copiedLocation ? 'Tersalin!' : 'Salin' }}
              </span>
            </button>

            <!-- Kartu Fokus / Status -->
            <div class="flex items-center gap-3 p-3.5 rounded-xl bg-slate-900/75 border border-slate-800">
              <div class="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
              </div>
              <div class="min-w-0">
                <p class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Fokus Utama</p>
                <p class="text-sm font-medium text-slate-100 truncate">Pengembangan Sistem &amp; Solusi Digital</p>
              </div>
            </div>
          </div>

          <!-- Kartu Teks Biografi -->
          <div
            v-if="about.biography"
            class="flex-1 rounded-2xl bg-slate-900/65 border border-slate-800 p-5 sm:p-6 flex flex-col justify-between space-y-4"
          >
            <p class="text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line">
              {{ displayedBio }}
            </p>

            <div v-if="isLongBio">
              <button
                type="button"
                class="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-sky-400 hover:text-sky-300 transition-colors"
                @click="isExpanded = !isExpanded"
              >
                <span>{{ isExpanded ? 'Tampilkan Lebih Ringkas' : 'Baca Selengkapnya' }}</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  :class="['h-3.5 w-3.5 transition-transform duration-200', isExpanded ? 'rotate-180' : '']"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
            </div>
          </div>

          <!-- Bar Tombol Aksi -->
          <div class="flex flex-wrap items-center gap-3 pt-1">
            <a
              v-if="about.cv_url"
              :href="about.cv_url"
              target="_blank"
              rel="noopener noreferrer"
              download
              class="group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-slate-950 text-sm font-semibold shadow-lg shadow-sky-500/10 hover:bg-sky-50 transition-all duration-200 hover:-translate-y-0.5"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 transition-transform duration-200 group-hover:translate-y-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span>Unduh CV</span>
            </a>

            <button
              v-if="about.cv_url"
              type="button"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-slate-200 border border-slate-700/80 text-sm font-medium hover:bg-slate-800 hover:border-slate-600 hover:text-white transition-all duration-200"
              @click="showCvModal = true"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              <span>Pratinjau CV</span>
            </button>

            <a
              href="#projects"
              class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-medium text-slate-400 hover:text-sky-400 transition-colors"
            >
              <span>Lihat Karya</span>
              <span>&rarr;</span>
            </a>
          </div>
        </div>

      </div>
    </div>

    <!-- Modal Pratinjau CV PDF -->
    <div
      v-if="showCvModal && about.cv_url"
      role="dialog"
      aria-modal="true"
      aria-label="Pratinjau CV"
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4"
      @click.self="showCvModal = false"
    >
      <div class="w-full max-w-4xl h-[85vh] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <div class="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
          <span class="text-sm font-semibold text-white">Pratinjau Curriculum Vitae</span>
          <div class="flex items-center gap-2">
            <a
              :href="about.cv_url"
              target="_blank"
              rel="noopener noreferrer"
              download
              class="px-3 py-1.5 rounded-lg bg-sky-500 text-slate-950 text-xs font-semibold hover:bg-sky-400 transition-colors"
            >
              Unduh PDF
            </a>
            <button
              type="button"
              class="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-300 text-xs hover:bg-slate-700 hover:text-white"
              @click="showCvModal = false"
            >
              Tutup
            </button>
          </div>
        </div>
        <iframe
          :src="about.cv_url"
          title="Curriculum Vitae"
          class="w-full flex-1 bg-white"
        ></iframe>
      </div>
    </div>
  </section>
</template>