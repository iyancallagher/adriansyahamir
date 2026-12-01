<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import MusicPlayer from '@/components/ui/MusicPlayer.vue'

const mobileMenuOpen = ref(false)
const activeSection = ref('hero')
const scrollProgress = ref(0)
const isScrolled = ref(false)

const navLinks = [
  { id: 'hero', num: '00', label: 'Beranda', href: '#hero' },
  { id: 'about', num: '01', label: 'Biografi', href: '#about' },
  { id: 'educations', num: '02', label: 'Pendidikan', href: '#educations' },
  { id: 'work', num: '03', label: 'Pengalaman', href: '#work' },
  { id: 'certifications', num: '04', label: 'Sertifikasi', href: '#certifications' },
  { id: 'skills', num: '05', label: 'Keahlian', href: '#skills' },
  { id: 'projects', num: '06', label: 'Portofolio', href: '#projects' },
  { id: 'contact', num: '07', label: 'Kontak', href: '#contact' }
]

const closeMenu = () => {
  mobileMenuOpen.value = false
}

const handleScroll = () => {
  const scrollY = window.scrollY
  isScrolled.value = scrollY > 16

  // Hitung persentase progres baca halaman
  const docHeight = document.documentElement.scrollHeight - window.innerHeight
  scrollProgress.value = docHeight > 0
    ? Math.min(100, Math.max(0, (scrollY / docHeight) * 100))
    : 0

  // Jika sudah di paling bawah halaman, aktifkan section Kontak
  if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 24) {
    activeSection.value = 'contact'
    return
  }

  // Deteksi section aktif berdasarkan posisi viewport (offset 140px dari atas)
  const triggerPoint = 140
  for (let i = navLinks.length - 1; i >= 0; i--) {
    const el = document.getElementById(navLinks[i].id)
    if (el) {
      const rect = el.getBoundingClientRect()
      if (rect.top <= triggerPoint) {
        activeSection.value = navLinks[i].id
        break
      }
    }
  }
}

const handleKeydown = (e) => {
  if (e.key === 'Escape' && mobileMenuOpen.value) {
    closeMenu()
  }
}

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('keydown', handleKeydown)
})
</script>

<template>
  <div class="min-h-screen flex flex-col bg-slate-950 text-slate-100 selection:bg-sky-500/30 selection:text-sky-200">
    <!-- Sticky Dark Navbar (Tinggi tetap h-16 / 4rem agar presisi dengan Hero 100svh) -->
    <header
      :class="[
        'sticky top-0 z-40 transition-all duration-300 border-b',
        isScrolled
          ? 'bg-slate-950/85 backdrop-blur-md border-slate-800/90 shadow-lg shadow-slate-950/60'
          : 'bg-slate-950/95 backdrop-blur-sm border-slate-800/60'
      ]"
    >
      <div class="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <!-- Brand Logo -->
        <a
          href="#hero"
          class="group inline-flex items-center gap-2.5 shrink-0"
          @click="closeMenu"
        >
          <span class="h-8 w-8 rounded-xl bg-sky-500/10 border border-sky-500/30 text-sky-400 flex items-center justify-center font-mono text-xs font-bold group-hover:bg-sky-500/20 group-hover:border-sky-400/50 transition-all">
            &lt;/&gt;
          </span>
          <span class="font-bold text-base sm:text-lg tracking-tight text-white group-hover:text-sky-300 transition-colors">
            Portofolio
          </span>
          <span class="relative flex h-2 w-2 ml-0.5" title="Online">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
        </a>

        <!-- Desktop Nav (lg ke atas agar 8 item muat lega tanpa terpotong) -->
        <nav aria-label="Navigasi Utama" class="hidden lg:flex items-center gap-1">
          <a
            v-for="item in navLinks"
            :key="item.href"
            :href="item.href"
            :aria-current="activeSection === item.id ? 'page' : undefined"
            :class="[
              'relative px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 flex items-center gap-1.5 border',
              activeSection === item.id
                ? 'bg-slate-900 text-sky-400 border-slate-800 shadow-xs'
                : 'text-slate-400 border-transparent hover:text-white hover:bg-slate-900/60'
            ]"
          >
            <span
              v-if="activeSection === item.id"
              class="h-1.5 w-1.5 rounded-full bg-sky-400"
            ></span>
            <span>{{ item.label }}</span>
          </a>
        </nav>

        <!-- Quick Action Button (Desktop) -->
        <div class="hidden lg:flex items-center shrink-0">
          <a
            href="#contact"
            class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-500/10 border border-sky-500/30 text-xs font-semibold text-sky-300 hover:bg-sky-500/20 hover:border-sky-400/50 hover:text-white transition-all"
          >
            <span>Kolaborasi</span>
            <span>&rarr;</span>
          </a>
        </div>

        <!-- Mobile & Tablet Menu Button -->
        <button
          type="button"
          class="lg:hidden inline-flex items-center justify-center p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-colors"
          :aria-expanded="mobileMenuOpen"
          aria-label="Buka menu navigasi"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <svg
            v-if="!mobileMenuOpen"
            xmlns="http://www.w3.org/2000/svg"
            class="h-5 w-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
          <svg
            v-else
            xmlns="http://www.w3.org/2000/svg"
            class="h-5 w-5 text-sky-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Indikator Progres Scroll di Tepi Bawah Navbar -->
      <div
        aria-hidden="true"
        class="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-sky-400 via-cyan-400 to-indigo-400 transition-[width] duration-150 ease-out"
        :style="{ width: `${scrollProgress}%` }"
      ></div>

      <!-- Mobile & Tablet Nav Drawer -->
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 -translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-2"
      >
        <nav
          v-if="mobileMenuOpen"
          aria-label="Navigasi Mobile"
          class="lg:hidden border-t border-slate-800 bg-slate-950/95 backdrop-blur-xl px-4 py-4 shadow-2xl"
        >
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            <a
              v-for="item in navLinks"
              :key="item.href"
              :href="item.href"
              :class="[
                'flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium border transition-colors',
                activeSection === item.id
                  ? 'bg-slate-900 border-sky-500/40 text-sky-300'
                  : 'bg-slate-900/40 border-slate-800/80 text-slate-300 hover:bg-slate-900 hover:text-white'
              ]"
              @click="closeMenu"
            >
              <div class="flex items-center gap-2.5">
                <span class="font-mono text-[11px] text-slate-500">{{ item.num }}</span>
                <span>{{ item.label }}</span>
              </div>
              <span
                v-if="activeSection === item.id"
                class="h-1.5 w-1.5 rounded-full bg-sky-400"
              ></span>
            </a>
          </div>
        </nav>
      </Transition>
    </header>

    <!-- Backdrop saat Menu Mobile Terbuka -->
    <div
      v-if="mobileMenuOpen"
      aria-hidden="true"
      class="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-xs lg:hidden"
      @click="closeMenu"
    ></div>

    <!-- Main Content -->
    <main class="flex-1">
      <RouterView />
    </main>

    <!-- Dark Footer -->
    <footer class="border-t border-slate-800/80 bg-slate-950 text-slate-400">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div class="flex items-center gap-2.5 text-xs sm:text-sm">
          <span class="font-mono text-sky-400">&lt;/&gt;</span>
          <span>&copy; {{ new Date().getFullYear() }} Portofolio &amp; Biografi.</span>
        </div>

        <!-- Pintasan Navigasi & Tombol Kembali ke Atas -->
        <div class="flex flex-wrap items-center justify-center gap-4 text-xs">
          <a href="#about" class="hover:text-white transition-colors">Biografi</a>
          <a href="#work" class="hover:text-white transition-colors">Pengalaman</a>
          <a href="#projects" class="hover:text-white transition-colors">Portofolio</a>
          <a href="#contact" class="hover:text-white transition-colors">Kontak</a>

          <a
            href="#hero"
            aria-label="Kembali ke atas"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:border-sky-500/50 hover:text-sky-300 transition-colors"
          >
            <span>Ke Atas</span>
            <span>&uarr;</span>
          </a>
        </div>
      </div>
    </footer>
    <!-- Floating Music Player -->
    <MusicPlayer
      src="/audio/bgm2.mp3"
      title="Astaga Bercanda"
      artist="Maman Fvndy"
    />
  </div>
</template>