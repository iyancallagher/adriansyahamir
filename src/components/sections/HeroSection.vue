<script setup>
import { computed } from 'vue'

const props = defineProps({
  hero: { type: Object, default: null }
})

const isExternalLink = computed(() => props.hero?.button_link?.startsWith('http'))

const shortcuts = [
  { num: '01', title: 'Biografi', subtitle: 'Profil & CV', href: '#about' },
  { num: '02', title: 'Pengalaman', subtitle: 'Karier & Magang', href: '#work' },
  { num: '03', title: 'Keahlian', subtitle: 'Tech Stack', href: '#skills' },
  { num: '04', title: 'Portofolio', subtitle: 'Karya Pilihan', href: '#projects' }
]
</script>

<template>
  <section
    v-if="hero"
    id="hero"
    class="font-body relative isolate flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden bg-[#120C0C] text-[#EDE3DC]"
  >
    <!-- Latar gradasi marun -->
    <div
      aria-hidden="true"
      class="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_65%_at_50%_30%,#4A141B_0%,#2A0D11_45%,#120C0C_100%)]"
    ></div>

    <!-- Label atas -->
    <div class="mx-auto flex w-full max-w-6xl justify-between gap-4 px-4 pt-5 text-[10px] uppercase tracking-[0.2em] sm:px-6 sm:text-xs">
      <span>{{ hero.name }}</span>
      <span class="text-right">Web Developer</span>
    </div>

    <!-- Panggung utama -->
    <div class="relative mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 sm:px-6">
      <h1 class="sr-only">Portofolio {{ hero.name }}</h1>

      <!-- Judul raksasa, selalu pas selebar layar -->
      <svg aria-hidden="true" viewBox="0 0 1000 300" class="relative z-0 mt-3 w-full">
        <text
          x="0"
          y="285"
          textLength="1000"
          lengthAdjust="spacingAndGlyphs"
          class="font-display fill-[#D2B29B] text-[360px] font-semibold"
        >PORTFOLIO</text>
      </svg>

      <!-- Foto menimpa judul -->
      <div class="relative z-10 -mt-[16%] flex flex-1 items-end justify-center lg:absolute lg:inset-x-0 lg:bottom-0 lg:top-20 lg:mt-0">
        <img
          v-if="hero.background_url"
          :src="hero.background_url"
          :alt="hero.name"
          fetchpriority="high"
          class="max-h-[55svh] w-auto max-w-full object-contain object-bottom [mask-image:linear-gradient(to_bottom,#000_85%,transparent)] lg:h-full lg:max-h-full"
        />
      </div>

      <!-- Teks kiri dan kanan -->
      <div class="relative z-20 flex flex-1 flex-col gap-8 py-6 lg:flex-row lg:items-end lg:justify-between">
        <div class="space-y-5 lg:max-w-xs">
          <p v-if="hero.headline" class="text-xl font-light uppercase leading-snug tracking-wide sm:text-2xl">
            {{ hero.headline }}
          </p>

          <div class="flex flex-wrap gap-3">
            <a
              v-if="hero.button_text && hero.button_link"
              :href="hero.button_link"
              :target="isExternalLink ? '_blank' : undefined"
              :rel="isExternalLink ? 'noopener noreferrer' : undefined"
              class="inline-flex items-center gap-3 rounded-full bg-[#D2B29B] px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-[#120C0C] transition hover:bg-[#EDE3DC]"
            >
              {{ hero.button_text }} <span aria-hidden="true">✦</span>
            </a>
            <a
              href="#contact"
              class="inline-flex items-center rounded-full border border-[#D2B29B]/60 px-5 py-2.5 text-xs uppercase tracking-wider transition hover:bg-[#D2B29B]/10"
            >
              Hubungi Saya
            </a>
          </div>

          <p class="font-script text-4xl text-[#B4535F]">{{ hero.name }}</p>
        </div>

        <div class="space-y-6 lg:max-w-[15rem]">
          <p v-if="hero.subheadline" class="line-clamp-5 whitespace-pre-line text-sm leading-relaxed text-[#EDE3DC]/75">
            {{ hero.subheadline }}
          </p>
          <p class="text-[11px] uppercase leading-loose tracking-[0.2em] text-[#EDE3DC]/70">
            Tersedia untuk<br />kolaborasi &amp; proyek
          </p>
        </div>
      </div>
    </div>

    <!-- Navigasi bergrid -->
    <nav aria-label="Navigasi cepat" class="relative z-20 border-t border-[#33262A] bg-[#120C0C]">
      <div class="mx-auto grid max-w-6xl grid-cols-2 gap-px bg-[#33262A] lg:grid-cols-4">
        <a
          v-for="item in shortcuts"
          :key="item.href"
          :href="item.href"
          class="group flex items-start gap-3 bg-[#120C0C] px-4 py-4 transition-colors hover:bg-[#2A0D11]"
        >
          <span class="font-display text-2xl leading-none text-[#D2B29B]">{{ item.num }}</span>
          <span class="min-w-0 flex-1">
            <span class="block text-xs uppercase tracking-wider">{{ item.title }}</span>
            <span class="block text-[11px] text-[#EDE3DC]/55">{{ item.subtitle }}</span>
          </span>
          <span aria-hidden="true" class="text-[#D2B29B] transition-transform group-hover:translate-x-1">→</span>
        </a>
      </div>
    </nav>
  </section>
</template>

<style scoped>
.font-display { font-family: 'Imbue', serif; }
.font-script { font-family: 'Pinyon Script', cursive; }
.font-body { font-family: 'Inter', sans-serif; }
</style>