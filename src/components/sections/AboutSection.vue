<script setup>
import { ref, computed, watch, onUnmounted } from 'vue'

const props = defineProps({
  about: { type: Object, default: null }
})

// Ringkas biografi panjang
const BIO_LIMIT = 450
const isExpanded = ref(false)
const isLongBio = computed(() => (props.about?.biography?.length || 0) > BIO_LIMIT)
const displayedBio = computed(() => {
  const text = props.about?.biography || ''
  if (!isLongBio.value || isExpanded.value) return text
  return text.slice(0, BIO_LIMIT).trimEnd() + '...'
})

// Salin lokasi
const copied = ref(false)
const copyLocation = async () => {
  try {
    await navigator.clipboard.writeText(props.about.location)
    copied.value = true
    setTimeout(() => (copied.value = false), 2000)
  } catch {
    // Abaikan jika clipboard dibatasi browser
  }
}

// Atribut "download" diabaikan untuk file beda domain,
// jadi untuk Supabase Storage dipakai parameter ?download
const downloadUrl = computed(() => {
  const url = props.about?.cv_url
  if (!url || !url.includes('/storage/v1/object/')) return url
  return url + (url.includes('?') ? '&' : '?') + 'download='
})

// Modal CV, bisa ditutup dengan Escape
const showCvModal = ref(false)
const onKeydown = (e) => {
  if (e.key === 'Escape') showCvModal.value = false
}
watch(showCvModal, (open) => {
  if (open) window.addEventListener('keydown', onKeydown)
  else window.removeEventListener('keydown', onKeydown)
})
onUnmounted(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <section
    v-if="about"
    id="about"
    class="font-body border-t border-[#33262A] bg-[#120C0C] py-14 text-[#EDE3DC] sm:py-20"
  >
    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <div class="border border-[#33262A]">
        <!-- Baris judul -->
        <div class="flex items-center justify-between gap-4 border-b border-[#33262A] px-5 py-4 text-xs uppercase tracking-[0.2em]">
          <span>Tentang Saya <span aria-hidden="true" class="text-[#D2B29B]">✦</span></span>
          <span class="text-[#EDE3DC]/50">01</span>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-12">
          <!-- Foto -->
          <div
            v-if="about.photo_url"
            class="border-b border-[#33262A] p-5 md:col-span-5 md:border-b-0 md:border-r"
          >
            <img
              :src="about.photo_url"
              :alt="about.title || 'Foto profil'"
              loading="lazy"
              class="aspect-[4/5] h-full w-full object-cover grayscale transition duration-500 hover:grayscale-0"
            />
          </div>

          <!-- Konten -->
          <div :class="about.photo_url ? 'md:col-span-7' : 'md:col-span-12'" class="flex flex-col">
            <div class="flex-1 space-y-5 p-6 sm:p-8">
              <h2 class="font-display text-5xl font-medium uppercase leading-none text-[#D2B29B] sm:text-7xl">
                {{ about.title || 'Biografi' }}
              </h2>

              <p v-if="about.biography" class="whitespace-pre-line text-sm leading-relaxed text-[#EDE3DC]/75 sm:text-base">
                {{ displayedBio }}
              </p>

              <button
                v-if="isLongBio"
                type="button"
                :aria-expanded="isExpanded"
                class="text-xs uppercase tracking-wider text-[#D2B29B] underline underline-offset-4"
                @click="isExpanded = !isExpanded"
              >
                {{ isExpanded ? 'Tampilkan ringkas' : 'Baca selengkapnya' }}
              </button>
            </div>

            <!-- Info -->
            <div class="grid grid-cols-1 gap-px border-t border-[#33262A] bg-[#33262A] sm:grid-cols-2">
              <button
                v-if="about.location"
                type="button"
                class="bg-[#120C0C] px-6 py-4 text-left transition-colors hover:bg-[#2A0D11]"
                @click="copyLocation"
              >
                <span class="block text-[11px] uppercase tracking-[0.2em] text-[#EDE3DC]/50">
                  Domisili · {{ copied ? 'Tersalin!' : 'Salin' }}
                </span>
                <span class="mt-1 block text-sm">{{ about.location }}</span>
              </button>
              <div :class="{ 'sm:col-span-2': !about.location }" class="bg-[#120C0C] px-6 py-4">
                <span class="block text-[11px] uppercase tracking-[0.2em] text-[#EDE3DC]/50">Fokus Utama</span>
                <span class="mt-1 block text-sm">Pengembangan Web &amp; Sistem</span>
              </div>
            </div>

            <!-- Aksi -->
            <div class="flex flex-wrap items-center gap-3 border-t border-[#33262A] px-6 py-5">
              <template v-if="about.cv_url">
                <a
                  :href="downloadUrl"
                  download
                  class="rounded-full bg-[#D2B29B] px-5 py-2.5 text-xs font-medium uppercase tracking-wider text-[#120C0C] transition hover:bg-[#EDE3DC]"
                >
                  Unduh CV ✦
                </a>
                <button
                  type="button"
                  class="rounded-full border border-[#D2B29B]/60 px-5 py-2.5 text-xs uppercase tracking-wider transition hover:bg-[#D2B29B]/10"
                  @click="showCvModal = true"
                >
                  Pratinjau CV
                </button>
              </template>
              <a href="#projects" class="ml-auto text-xs uppercase tracking-wider text-[#EDE3DC]/70 hover:text-[#D2B29B]">
                Lihat Karya →
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal CV -->
    <div
      v-if="showCvModal && about.cv_url"
      role="dialog"
      aria-modal="true"
      aria-label="Pratinjau CV"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
      @click.self="showCvModal = false"
    >
      <div class="flex h-[85vh] w-full max-w-4xl flex-col border border-[#33262A] bg-[#120C0C]">
        <div class="flex items-center justify-between gap-3 border-b border-[#33262A] px-4 py-3">
          <span class="text-xs uppercase tracking-[0.2em]">Curriculum Vitae</span>
          <div class="flex gap-2">
            <a :href="downloadUrl" download class="rounded-full bg-[#D2B29B] px-4 py-1.5 text-xs text-[#120C0C]">Unduh PDF</a>
            <button type="button" class="rounded-full border border-[#D2B29B]/60 px-4 py-1.5 text-xs" @click="showCvModal = false">Tutup</button>
          </div>
        </div>
        <iframe :src="about.cv_url" title="Curriculum Vitae" class="w-full flex-1 bg-white"></iframe>
      </div>
    </div>
  </section>
</template>

<style scoped>
.font-display { font-family: 'Imbue', serif; }
.font-body { font-family: 'Inter', sans-serif; }
</style>