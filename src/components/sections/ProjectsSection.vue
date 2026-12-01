<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  projects: { type: Array, default: () => [] }
})

const selectedCategory = ref('Semua')
const searchQuery = ref('')
const activeProject = ref(null)

const categories = computed(() => [
  ...new Set(props.projects.map((p) => p.category?.trim()).filter(Boolean))
])

const filtered = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return props.projects.filter((p) => {
    const matchCategory =
      selectedCategory.value === 'Semua' || p.category?.trim() === selectedCategory.value
    const matchQuery =
      !q || [p.title, p.description, p.category].some((v) => v?.toLowerCase().includes(q))
    return matchCategory && matchQuery
  })
})

const resetFilters = () => {
  selectedCategory.value = 'Semua'
  searchQuery.value = ''
}

const pad = (n) => String(n).padStart(2, '0')

// Modal detail
const activeIndex = computed(() =>
  filtered.value.findIndex((p) => p.id === activeProject.value?.id)
)

const closeDetail = () => {
  activeProject.value = null
}

const step = (delta) => {
  const next = filtered.value[activeIndex.value + delta]
  if (next) activeProject.value = next
}

const handleKeydown = (e) => {
  if (!activeProject.value) return
  if (e.key === 'Escape') closeDetail()
  if (e.key === 'ArrowLeft') step(-1)
  if (e.key === 'ArrowRight') step(1)
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))
</script>

<template>
  <section
    v-if="projects.length"
    id="projects"
    class="font-body border-t border-[#33262A] bg-[#120C0C] py-14 text-[#EDE3DC] sm:py-20"
  >
    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <div class="border border-[#33262A]">
        <!-- Baris judul -->
        <div class="flex items-center justify-between gap-4 border-b border-[#33262A] px-5 py-4 text-xs uppercase tracking-[0.2em]">
          <span>Proyek Pilihan <span aria-hidden="true" class="text-[#D2B29B]">✦</span></span>
          <span class="text-[#EDE3DC]/50">06</span>
        </div>

        <!-- Judul besar & pencarian -->
        <div class="flex flex-col gap-5 border-b border-[#33262A] bg-[radial-gradient(circle_at_85%_0%,#4A141B,transparent_65%)] p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
          <h2 class="font-display text-6xl font-medium uppercase leading-none text-[#D2B29B] sm:text-7xl">
            Portofolio
          </h2>
          <input
            v-if="projects.length > 4"
            v-model="searchQuery"
            type="search"
            aria-label="Cari proyek"
            placeholder="Cari proyek..."
            class="w-full rounded-full border border-[#D2B29B]/60 bg-transparent px-5 py-2.5 text-sm placeholder:text-[#EDE3DC]/40 focus:border-[#D2B29B] focus:outline-none lg:w-64"
          />
        </div>

        <!-- Filter kategori -->
        <div v-if="categories.length" class="flex flex-wrap gap-2 border-b border-[#33262A] px-5 py-4">
          <button
            v-for="name in ['Semua', ...categories]"
            :key="name"
            type="button"
            :aria-pressed="selectedCategory === name"
            :class="selectedCategory === name ? 'bg-[#D2B29B] text-[#120C0C]' : 'hover:bg-[#D2B29B]/10'"
            class="rounded-full border border-[#D2B29B]/60 px-4 py-2 text-xs uppercase tracking-wider transition-colors"
            @click="selectedCategory = name"
          >
            {{ name }}
          </button>
        </div>

        <!-- Tidak ditemukan -->
        <div v-if="!filtered.length" class="space-y-4 p-10 text-center">
          <p class="text-sm text-[#EDE3DC]/65">Tidak ada proyek yang cocok.</p>
          <button type="button" class="text-xs uppercase tracking-wider text-[#D2B29B] underline underline-offset-4" @click="resetFilters">
            Tampilkan semua proyek
          </button>
        </div>

        <!-- Grid proyek -->
        <div v-else class="overflow-hidden">
          <div class="-mb-px -mr-px grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            <button
              v-for="(project, i) in filtered"
              :key="project.id"
              type="button"
              class="group flex min-w-0 flex-col gap-4 border-b border-r border-[#33262A] p-5 text-left transition-colors hover:bg-[#2A0D11]/60"
              @click="activeProject = project"
            >
              <span class="flex gap-4">
                <span class="font-display text-4xl leading-none text-[#D2B29B]">{{ pad(i + 1) }}</span>
                <span class="min-w-0">
                  <span class="block text-sm uppercase tracking-wide">{{ project.title }}</span>
                  <span v-if="project.category" class="mt-1 block text-xs text-[#EDE3DC]/55">{{ project.category }}</span>
                </span>
              </span>

              <span class="mt-auto block aspect-[4/3] overflow-hidden bg-[radial-gradient(circle_at_50%_30%,#4A141B,#1C1214_75%)]">
                <img
                  v-if="project.cover_url"
                  :src="project.cover_url"
                  :alt="project.title"
                  loading="lazy"
                  class="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span v-else aria-hidden="true" class="font-display flex h-full items-center justify-center text-6xl uppercase text-[#D2B29B]/60">
                  {{ project.title?.slice(0, 2) }}
                </span>
              </span>

              <span class="text-[11px] uppercase tracking-wider text-[#D2B29B]">Lihat detail →</span>
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal detail -->
    <div
      v-if="activeProject"
      role="dialog"
      aria-modal="true"
      :aria-label="activeProject.title"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
      @click.self="closeDetail"
    >
      <div class="flex max-h-[90svh] w-full max-w-2xl flex-col border border-[#33262A] bg-[#120C0C]">
        <div class="flex items-center justify-between gap-3 border-b border-[#33262A] px-4 py-3">
          <span class="truncate text-xs uppercase tracking-[0.2em]">
            {{ activeProject.category || 'Detail Proyek' }}
            <span aria-hidden="true" class="text-[#D2B29B]">✦</span>
          </span>
          <button
            type="button"
            class="shrink-0 rounded-full border border-[#D2B29B]/60 px-4 py-1.5 text-xs uppercase tracking-wider hover:bg-[#D2B29B] hover:text-[#120C0C]"
            @click="closeDetail"
          >
            Tutup &times;
          </button>
        </div>

        <div class="space-y-5 overflow-y-auto p-5 sm:p-6">
          <img
            v-if="activeProject.cover_url"
            :src="activeProject.cover_url"
            :alt="activeProject.title"
            class="aspect-video w-full bg-black object-contain"
          />
          <h3 class="font-display text-4xl font-medium uppercase leading-tight text-[#D2B29B] sm:text-5xl">
            {{ activeProject.title }}
          </h3>
          <p class="whitespace-pre-line text-sm leading-relaxed text-[#EDE3DC]/75 sm:text-base">
            {{ activeProject.description || 'Belum ada deskripsi untuk proyek ini.' }}
          </p>
        </div>

        <div class="flex items-center justify-between border-t border-[#33262A] px-4 py-3 text-xs uppercase tracking-wider">
          <button type="button" :disabled="activeIndex <= 0" class="disabled:opacity-30" @click="step(-1)">
            ← Sebelumnya
          </button>
          <span class="text-[#EDE3DC]/50">{{ activeIndex + 1 }} / {{ filtered.length }}</span>
          <button type="button" :disabled="activeIndex >= filtered.length - 1" class="disabled:opacity-30" @click="step(1)">
            Berikutnya →
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.font-display { font-family: 'Imbue', serif; }
.font-body { font-family: 'Inter', sans-serif; }
</style>