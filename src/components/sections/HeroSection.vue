<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  hero: { type: Object, default: null }
})

// State spotlight section
const sectionRef = ref(null)
const mouseX = ref(0)
const mouseY = ref(0)
const isHovering = ref(false)

// State 3D Glass Card & Glare
const cardRef = ref(null)
const cardTilt = ref({ x: 0, y: 0 })
const glare = ref({ x: 50, y: 50, opacity: 0 })
const copiedLink = ref(false)

// Jam real-time lokal (WITA)
const currentTime = ref('')
let timer = null

const updateClock = () => {
  try {
    currentTime.value =
      new Intl.DateTimeFormat('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        timeZone: 'Asia/Makassar'
      }).format(new Date()) + ' WITA'
  } catch {
    currentTime.value = new Date().toLocaleTimeString('id-ID')
  }
}

onMounted(() => {
  updateClock()
  timer = setInterval(updateClock, 1000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})

const handleSectionMove = (e) => {
  if (!sectionRef.value) return
  const rect = sectionRef.value.getBoundingClientRect()
  mouseX.value = e.clientX - rect.left
  mouseY.value = e.clientY - rect.top
}

const handleCardMove = (e) => {
  if (!cardRef.value) return
  const rect = cardRef.value.getBoundingClientRect()
  const relX = e.clientX - rect.left
  const relY = e.clientY - rect.top
  const pctX = (relX / rect.width) * 100
  const pctY = (relY / rect.height) * 100

  cardTilt.value = {
    x: ((relY - rect.height / 2) / (rect.height / 2)) * -5,
    y: ((relX - rect.width / 2) / (rect.width / 2)) * 5
  }
  glare.value = { x: pctX, y: pctY, opacity: 1 }
}

const handleCardLeave = () => {
  cardTilt.value = { x: 0, y: 0 }
  glare.value = { ...glare.value, opacity: 0 }
}

const copyPortfolioUrl = async () => {
  try {
    await navigator.clipboard.writeText(window.location.href)
    copiedLink.value = true
    setTimeout(() => {
      copiedLink.value = false
    }, 2000)
  } catch {
    // Abaikan jika clipboard dibatasi browser
  }
}

const spotlightStyle = computed(() => ({
  background: isHovering.value
    ? `radial-gradient(600px circle at ${mouseX.value}px ${mouseY.value}px, rgba(56, 189, 248, 0.13), transparent 70%)`
    : 'none'
}))

const cardStyle = computed(() => ({
  transform: `perspective(1000px) rotateX(${cardTilt.value.x}deg) rotateY(${cardTilt.value.y}deg)`
}))

const glareStyle = computed(() => ({
  opacity: glare.value.opacity,
  background: `radial-gradient(280px circle at ${glare.value.x}% ${glare.value.y}%, rgba(255, 255, 255, 0.12), transparent 70%)`
}))

const isExternalLink = computed(() => {
  return props.hero?.button_link?.startsWith('http')
})

const bentoShortcuts = [
  { num: '01', title: 'Biografi', subtitle: 'Profil & CV', href: '#about', accent: 'group-hover:text-sky-400' },
  { num: '02', title: 'Pengalaman', subtitle: 'Karier & Magang', href: '#work', accent: 'group-hover:text-emerald-400' },
  { num: '03', title: 'Keahlian', subtitle: 'Tech Stack', href: '#skills', accent: 'group-hover:text-indigo-400' },
  { num: '04', title: 'Portofolio', subtitle: 'Karya Pilihan', href: '#projects', accent: 'group-hover:text-cyan-400' }
]
</script>

<template>
  <section
    v-if="hero"
    id="hero"
    ref="sectionRef"
    class="relative isolate overflow-hidden bg-slate-950 text-white min-h-[calc(100svh-4rem)] flex flex-col justify-between py-6 sm:py-8 border-b border-slate-800/80"
    @mousemove="handleSectionMove"
    @mouseenter="isHovering = true"
    @mouseleave="isHovering = false"
  >
    <!-- 1. Gambar Latar Opsional -->
    <div v-if="hero.background_url" class="absolute inset-0 -z-20">
      <img
        :src="hero.background_url"
        :alt="hero.name || 'Latar belakang hero'"
        loading="lazy"
        class="h-full w-full object-cover opacity-20"
      />
      <div class="absolute inset-0 bg-gradient-to-b from-slate-950/85 via-slate-950/75 to-slate-950"></div>
    </div>

    <!-- 2. Pola Grid & Ambient Glow -->
    <div
      aria-hidden="true"
      class="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_45%,#000_60%,transparent_100%)] opacity-35"
    ></div>
    <div
      aria-hidden="true"
      class="pointer-events-none absolute -top-20 left-1/4 -z-10 h-64 w-64 rounded-full bg-sky-500/15 blur-3xl"
    ></div>
    <div
      aria-hidden="true"
      class="pointer-events-none bottom-0 right-1/4 -z-10 absolute h-64 w-64 rounded-full bg-indigo-500/15 blur-3xl"
    ></div>

    <!-- 3. Interactive Cursor Spotlight -->
    <div
      aria-hidden="true"
      class="pointer-events-none absolute inset-0 -z-10 transition-opacity duration-300"
      :style="spotlightStyle"
    ></div>

    <!-- 4. Konten Utama (Pas 1 Layar) -->
    <div class="w-full max-w-6xl mx-auto px-4 sm:px-6 my-auto">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        
        <!-- Kolom Kiri: Teks & CTA -->
        <div class="lg:col-span-7 space-y-4">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/90 border border-slate-800 text-xs font-medium text-slate-300">
            <span class="relative flex h-2 w-2">
              <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>Tersedia untuk kolaborasi &amp; proyek</span>
          </div>

          <div class="space-y-2">
            <h1 class="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              <span class="bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
                {{ hero.name }}
              </span>
            </h1>

            <p
              v-if="hero.headline"
              class="text-base sm:text-xl font-semibold text-sky-400 tracking-tight"
            >
              {{ hero.headline }}
            </p>
          </div>

          <p
            v-if="hero.subheadline"
            class="max-w-2xl text-sm sm:text-base text-slate-300/90 leading-relaxed line-clamp-3 whitespace-pre-line"
          >
            {{ hero.subheadline }}
          </p>

          <div class="pt-1 flex flex-wrap items-center gap-3">
            <a
              v-if="hero.button_text && hero.button_link"
              :href="hero.button_link"
              :target="isExternalLink ? '_blank' : undefined"
              :rel="isExternalLink ? 'noopener noreferrer' : undefined"
              class="group inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-slate-950 font-semibold text-sm shadow-lg shadow-sky-500/10 hover:bg-sky-50 transition-all duration-200 hover:-translate-y-0.5"
            >
              <span>{{ hero.button_text }}</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="2"
              >
                <path stroke-linecap="round" stroke-linejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </a>

            <a
              href="#contact"
              class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900/80 text-slate-200 border border-slate-700/80 font-medium text-sm hover:bg-slate-800 hover:border-slate-600 hover:text-white transition-all duration-200"
            >
              <span>Hubungi Saya</span>
            </a>
          </div>
        </div>

        <!-- Kolom Kanan: Glassmorphic Visual & Bento Showcase Card -->
        <div class="lg:col-span-5">
          <div
            ref="cardRef"
            class="relative rounded-3xl bg-slate-900/75 backdrop-blur-xl border border-slate-800/90 p-3.5 shadow-2xl transition-transform duration-200 ease-out overflow-hidden space-y-3"
            :style="cardStyle"
            @mousemove="handleCardMove"
            @mouseleave="handleCardLeave"
          >
            <!-- Efek Kilau Kaca Mengikuti Kursor -->
            <div
              aria-hidden="true"
              class="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
              :style="glareStyle"
            ></div>

            <!-- Visual Banner / Spotlight Header -->
            <div class="relative h-36 sm:h-40 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
              <img
                v-if="hero.background_url"
                :src="hero.background_url"
                :alt="hero.name"
                class="h-full w-full object-cover opacity-80 transition-transform duration-700 hover:scale-105"
              />
              <!-- Fallback Visual Gradient Mesh jika tanpa background_url -->
              <div
                v-else
                class="h-full w-full bg-gradient-to-br from-sky-500/20 via-indigo-500/15 to-slate-950 relative"
              >
                <div class="absolute -right-6 -top-6 h-28 w-28 rounded-full bg-sky-400/20 blur-2xl"></div>
                <div class="absolute left-6 bottom-2 h-20 w-20 rounded-full bg-indigo-400/20 blur-xl"></div>
              </div>

              <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent"></div>

              <!-- Pill Waktu Lokal di Sudut Kiri Atas -->
              <div class="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-950/75 backdrop-blur-md border border-slate-700/70 text-[11px] font-mono text-slate-200">
                <span class="h-1.5 w-1.5 rounded-full bg-sky-400"></span>
                <span>{{ currentTime }}</span>
              </div>

              <!-- Identitas Singkat di Bawah Visual -->
              <div class="absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
                <div class="min-w-0">
                  <p class="text-sm font-bold text-white truncate">{{ hero.name }}</p>
                  <p v-if="hero.headline" class="text-xs text-sky-300 truncate">{{ hero.headline }}</p>
                </div>
                <span class="shrink-0 px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-semibold text-emerald-300">
                  Active
                </span>
              </div>
            </div>

            <!-- Grid Bento 2x2 Navigasi Cepat -->
            <div class="grid grid-cols-2 gap-2">
              <a
                v-for="item in bentoShortcuts"
                :key="item.href"
                :href="item.href"
                class="group p-2.5 rounded-xl bg-slate-950/75 border border-slate-800/90 hover:border-sky-500/40 hover:bg-slate-900 transition-all duration-200 flex items-center justify-between gap-2"
              >
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="font-mono text-[10px] text-slate-500">{{ item.num }}</span>
                    <span :class="['text-xs font-semibold text-slate-200 truncate transition-colors', item.accent]">
                      {{ item.title }}
                    </span>
                  </div>
                  <p class="text-[11px] text-slate-400 truncate mt-0.5">{{ item.subtitle }}</p>
                </div>

                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-3.5 w-3.5 text-slate-500 group-hover:text-sky-400 group-hover:translate-x-0.5 transition-all shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </a>
            </div>

            <!-- Footer Bar Kartu: Salin Tautan Portofolio -->
            <div class="pt-0.5 flex items-center justify-between gap-2 px-1">
              <span class="text-[11px] text-slate-400">Bagikan profil ini</span>
              <button
                type="button"
                class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-[11px] font-medium text-slate-200 hover:text-sky-300 transition-colors"
                @click="copyPortfolioUrl"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <span>{{ copiedLink ? 'Tautan Tersalin!' : 'Salin Link' }}</span>
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>

    <!-- 5. Indikator Scroll Bawah -->
    <div class="pt-3 flex justify-center">
      <a
        href="#about"
        aria-label="Gulir ke bawah"
        class="inline-flex items-center gap-2 text-[11px] text-slate-400 hover:text-white transition-colors"
      >
        <span class="w-4 h-6 rounded-full border border-slate-700 flex justify-center pt-1">
          <span class="w-1 h-1.5 rounded-full bg-sky-400 animate-bounce"></span>
        </span>
        <span class="tracking-widest uppercase">Scroll</span>
      </a>
    </div>
  </section>
</template>