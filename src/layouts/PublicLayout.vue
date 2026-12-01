<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import MusicPlayer from '@/components/ui/MusicPlayer.vue'

const mobileMenuOpen = ref(false)
const activeSection = ref('hero')
const scrollProgress = ref(0)

const navLinks = [
  { id: 'hero', num: '00', label: 'Beranda' },
  { id: 'about', num: '01', label: 'Biografi' },
  { id: 'educations', num: '02', label: 'Pendidikan' },
  { id: 'work', num: '03', label: 'Pengalaman' },
  { id: 'certifications', num: '04', label: 'Sertifikasi' },
  { id: 'skills', num: '05', label: 'Keahlian' },
  { id: 'projects', num: '06', label: 'Portofolio' },
  { id: 'contact', num: '07', label: 'Kontak' }
]

const footerLinks = navLinks.filter((l) => ['about', 'work', 'projects', 'contact'].includes(l.id))

const closeMenu = () => {
  mobileMenuOpen.value = false
}

const handleScroll = () => {
  const scrollY = window.scrollY
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight
  scrollProgress.value = maxScroll > 0 ? Math.min(100, Math.max(0, (scrollY / maxScroll) * 100)) : 0

  // Di paling bawah halaman, aktifkan Kontak
  if (maxScroll > 0 && scrollY >= maxScroll - 24) {
    activeSection.value = 'contact'
    return
  }

  // Section aktif: yang terakhir melewati batas 140px dari atas
  for (let i = navLinks.length - 1; i >= 0; i--) {
    const el = document.getElementById(navLinks[i].id)
    if (el && el.getBoundingClientRect().top <= 140) {
      activeSection.value = navLinks[i].id
      break
    }
  }
}

const handleKeydown = (e) => {
  if (e.key === 'Escape') closeMenu()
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
  <div class="font-body flex min-h-screen flex-col bg-[#120C0C] text-[#EDE3DC] selection:bg-[#D2B29B] selection:text-[#120C0C]">
    <!-- Navbar, tinggi tetap 4rem agar pas dengan hero -->
    <header class="sticky top-0 z-40 border-b border-[#33262A] bg-[#120C0C]/95 backdrop-blur">
      <div class="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <a href="#hero" class="font-display shrink-0 text-2xl font-semibold uppercase text-[#D2B29B]" @click="closeMenu">
          Portofolio <span aria-hidden="true">✦</span>
        </a>

        <!-- Navigasi desktop -->
        <nav aria-label="Navigasi utama" class="hidden items-center lg:flex">
          <a
            v-for="item in navLinks"
            :key="item.id"
            :href="`#${item.id}`"
            :aria-current="activeSection === item.id ? 'location' : undefined"
            :class="activeSection === item.id ? 'border-[#D2B29B] text-[#D2B29B]' : 'border-transparent text-[#EDE3DC]/65 hover:text-[#EDE3DC]'"
            class="border-b px-2 py-1.5 text-[11px] uppercase tracking-wide transition-colors"
          >
            {{ item.label }}
          </a>
        </nav>

        <a
          href="#contact"
          class="hidden shrink-0 rounded-full border border-[#D2B29B]/60 px-4 py-2 text-[11px] uppercase tracking-wider transition-colors hover:bg-[#D2B29B] hover:text-[#120C0C] xl:inline-block"
        >
          Kolaborasi ✦
        </a>

        <button
          type="button"
          :aria-expanded="mobileMenuOpen"
          :aria-label="mobileMenuOpen ? 'Tutup menu' : 'Buka menu'"
          class="rounded-full border border-[#D2B29B]/60 px-4 py-2 text-[11px] uppercase tracking-wider lg:hidden"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          {{ mobileMenuOpen ? 'Tutup' : 'Menu' }}
        </button>
      </div>

      <!-- Progres scroll -->
      <div aria-hidden="true" class="absolute bottom-0 left-0 h-px bg-[#B4535F]" :style="{ width: `${scrollProgress}%` }"></div>

      <!-- Menu mobile -->
      <nav
        v-if="mobileMenuOpen"
        aria-label="Navigasi mobile"
        class="absolute inset-x-0 top-full max-h-[calc(100svh-4rem)] overflow-y-auto border-y border-[#33262A] bg-[#120C0C] lg:hidden"
      >
        <a
          v-for="item in navLinks"
          :key="item.id"
          :href="`#${item.id}`"
          :class="activeSection === item.id ? 'bg-[#4A141B]' : 'hover:bg-[#2A0D11]'"
          class="flex items-center gap-4 border-b border-[#33262A] px-5 py-3"
          @click="closeMenu"
        >
          <span class="font-display w-8 text-2xl text-[#D2B29B]">{{ item.num }}</span>
          <span class="text-xs uppercase tracking-[0.2em]">{{ item.label }}</span>
        </a>
      </nav>
    </header>

    <!-- Latar gelap saat menu terbuka -->
    <div v-if="mobileMenuOpen" aria-hidden="true" class="fixed inset-0 z-30 bg-black/60 lg:hidden" @click="closeMenu"></div>

    <main class="flex-1">
      <RouterView />
    </main>

    <!-- Footer; padding bawah agar tidak tertutup pemutar musik -->
    <footer class="border-t border-[#33262A] pb-24">
      <div class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 pt-8 text-xs uppercase tracking-wider sm:flex-row sm:px-6">
        <span class="text-[#EDE3DC]/55">&copy; {{ new Date().getFullYear() }} Portofolio &amp; Biografi</span>
        <div class="flex flex-wrap items-center justify-center gap-5">
          <a v-for="item in footerLinks" :key="item.id" :href="`#${item.id}`" class="hover:text-[#D2B29B]">
            {{ item.label }}
          </a>
          <a href="#hero" class="text-[#D2B29B]">Ke atas ↑</a>
        </div>
      </div>
    </footer>

    <MusicPlayer src="/audio/bgm2.mp3" title="Astaga Bercanda" artist="Maman Fvndy" />
  </div>
</template>

<style scoped>
.font-display { font-family: 'Imbue', serif; }
.font-body { font-family: 'Inter', sans-serif; }
</style>