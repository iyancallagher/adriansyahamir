<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  projects: { type: Array, default: () => [] }
})

const selectedCategory = ref('Semua')
const searchQuery = ref('')
const activeProject = ref(null)
const hoveredId = ref(null)
const cardMouse = ref({ x: 0, y: 0 })

// Daftar kategori unik beserta jumlah proyek
const categoryList = computed(() => {
  const map = new Map()
  for (const project of props.projects) {
    const cat = project.category?.trim()
    if (cat) {
      map.set(cat, (map.get(cat) || 0) + 1)
    }
  }
  return Array.from(map.entries()).map(([name, count]) => ({ name, count }))
})

const filteredProjects = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return props.projects.filter((p) => {
    const matchCat =
      selectedCategory.value === 'Semua' || p.category?.trim() === selectedCategory.value
    const matchQuery =
      !q ||
      p.title?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q) ||
      p.category?.toLowerCase().includes(q)
    return matchCat && matchQuery
  })
})

const activeProjectIndex = computed(() => {
  if (!activeProject.value) return -1
  return filteredProjects.value.findIndex((p) => p.id === activeProject.value.id)
})

const openDossier = (project) => {
  activeProject.value = project
}

const closeDossier = () => {
  activeProject.value = null
}

const prevProject = () => {
  if (activeProjectIndex.value > 0) {
    activeProject.value = filteredProjects.value[activeProjectIndex.value - 1]
  }
}

const nextProject = () => {
  if (activeProjectIndex.value < filteredProjects.value.length - 1) {
    activeProject.value = filteredProjects.value[activeProjectIndex.value + 1]
  }
}

const handleKeydown = (e) => {
  if (!activeProject.value) return
  if (e.key === 'Escape') closeDossier()
  if (e.key === 'ArrowLeft') prevProject()
  if (e.key === 'ArrowRight') nextProject()
}

onMounted(() => window.addEventListener('keydown', handleKeydown))
onUnmounted(() => window.removeEventListener('keydown', handleKeydown))

const handleCardMove = (e, id) => {
  const rect = e.currentTarget.getBoundingClientRect()
  hoveredId.value = id
  cardMouse.value = {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  }
}

const handleCardLeave = () => {
  hoveredId.value = null
}

const resetFilters = () => {
  selectedCategory.value = 'Semua'
  searchQuery.value = ''
}
</script>

<template>
  <section
    v-if="projects.length"
    id="projects"
    class="relative isolate overflow-hidden bg-slate-950 text-white py-14 sm:py-20 border-b border-slate-800/80"
  >
    <!-- Ambient Glow -->
    <div
      aria-hidden="true"
      class="pointer-events-none absolute top-20 left-1/4 -z-10 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl"
    ></div>
    <div
      aria-hidden="true"
      class="pointer-events-none bottom-10 right-1/4 -z-10 absolute h-72 w-72 rounded-full bg-sky-500/10 blur-3xl"
    ></div>

    <div class="max-w-6xl mx-auto px-4 sm:px-6">
      <!-- Header Section -->
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span class="inline-block font-mono text-xs uppercase tracking-widest text-cyan-400 mb-1.5">
            // 06. Karya &amp; Proyek
          </span>
          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
            Portofolio
          </h2>
        </div>

        <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-slate-400 self-start sm:self-auto">
          <span class="h-1.5 w-1.5 rounded-full bg-cyan-400"></span>
          <span>{{ filteredProjects.length }} dari {{ projects.length }} Proyek</span>
        </div>
      </div>

      <!-- Toolbar Filter Kategori & Pencarian -->
      <div
        v-if="categoryList.length > 0 || projects.length > 4"
        class="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-8"
      >
        <!-- Pill Filter Kategori -->
        <div
          v-if="categoryList.length > 0"
          class="flex flex-wrap items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800"
        >
          <button
            type="button"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
              selectedCategory === 'Semua'
                ? 'bg-slate-800 text-cyan-300 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            ]"
            @click="selectedCategory = 'Semua'"
          >
            Semua ({{ projects.length }})
          </button>

          <button
            v-for="cat in categoryList"
            :key="cat.name"
            type="button"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
              selectedCategory === cat.name
                ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                : 'text-slate-400 hover:text-slate-200'
            ]"
            @click="selectedCategory = cat.name"
          >
            {{ cat.name }} ({{ cat.count }})
          </button>
        </div>

        <!-- Input Pencarian Proyek -->
        <div v-if="projects.length > 4" class="relative w-full md:w-64">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            class="h-4 w-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
          >
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Cari proyek..."
            class="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/60"
          />
          <button
            v-if="searchQuery"
            type="button"
            aria-label="Bersihkan pencarian"
            class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-sm"
            @click="searchQuery = ''"
          >
            &times;
          </button>
        </div>
      </div>

      <!-- Empty State Filter -->
      <div
        v-if="!filteredProjects.length"
        class="rounded-2xl bg-slate-900/70 border border-slate-800 p-8 text-center space-y-3"
      >
        <p class="text-sm text-slate-400">
          Tidak ada proyek yang sesuai dengan filter saat ini.
        </p>
        <button
          type="button"
          class="px-4 py-1.5 rounded-lg bg-slate-800 text-xs font-medium text-cyan-300 hover:bg-slate-700 transition-colors"
          @click="resetFilters"
        >
          Tampilkan Semua Proyek
        </button>
      </div>

      <!-- Grid Kartu Proyek -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <article
          v-for="(project, idx) in filteredProjects"
          :key="project.id"
          class="group relative rounded-2xl bg-slate-900/75 backdrop-blur-sm border border-slate-800 hover:border-cyan-500/50 overflow-hidden shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col cursor-pointer"
          @mousemove="handleCardMove($event, project.id)"
          @mouseleave="handleCardLeave"
          @click="openDossier(project)"
        >
          <!-- Spotlight Kursor Lokal -->
          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-0 transition-opacity duration-300 z-10"
            :style="{
              opacity: hoveredId === project.id ? 1 : 0,
              background: `radial-gradient(320px circle at ${cardMouse.x}px ${cardMouse.y}px, rgba(34, 211, 238, 0.12), transparent 70%)`
            }"
          ></div>

          <!-- Cover Image atau Blueprint Fallback -->
          <div class="relative aspect-video bg-slate-950 overflow-hidden border-b border-slate-800/80">
            <img
              v-if="project.cover_url"
              :src="project.cover_url"
              :alt="project.title"
              loading="lazy"
              class="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
            />

            <!-- Fallback jika cover_url kosong -->
            <div
              v-else
              class="w-full h-full bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:1.5rem_1.5rem] flex items-center justify-center"
            >
              <div class="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 text-cyan-400">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                </svg>
              </div>
            </div>

            <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent"></div>

            <!-- Nomor Indeks Proyek -->
            <span class="absolute top-3 left-3 px-2.5 py-0.5 rounded-md bg-slate-950/80 backdrop-blur border border-slate-800 font-mono text-[10px] text-slate-300">
              PRJ // {{ String(idx + 1).padStart(2, '0') }}
            </span>

            <!-- Badge Kategori di Sudut Kanan Atas -->
            <span
              v-if="project.category"
              class="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-cyan-950/85 backdrop-blur border border-cyan-500/30 text-[11px] font-medium text-cyan-300"
            >
              {{ project.category }}
            </span>
          </div>

          <!-- Konten Kartu -->
          <div class="p-5 flex-1 flex flex-col justify-between gap-4">
            <div class="space-y-2">
              <h3 class="font-bold text-lg text-white leading-snug group-hover:text-cyan-300 transition-colors">
                {{ project.title }}
              </h3>

              <p
                v-if="project.description"
                class="text-sm text-slate-400 leading-relaxed line-clamp-3 whitespace-pre-line"
              >
                {{ project.description }}
              </p>
            </div>

            <!-- Footer Aksi Kartu -->
            <div class="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <span class="font-mono text-slate-500">
                Status: <span class="text-emerald-400">Live</span>
              </span>

              <span class="inline-flex items-center gap-1 font-semibold text-cyan-400 group-hover:text-cyan-300 transition-colors">
                <span>Detail Proyek</span>
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  class="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </span>
            </div>
          </div>
        </article>
      </div>
    </div>

    <!-- Modal Dossier Detail Proyek -->
    <div
      v-if="activeProject"
      role="dialog"
      aria-modal="true"
      :aria-label="activeProject.title"
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4"
      @click.self="closeDossier"
    >
      <div class="w-full max-w-2xl max-h-[90vh] bg-slate-900 border border-slate-700/90 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        <!-- Header Modal -->
        <div class="px-5 py-3.5 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="font-mono text-xs text-cyan-400 shrink-0">
              PRJ // {{ String(activeProjectIndex + 1).padStart(2, '0') }}
            </span>
            <span
              v-if="activeProject.category"
              class="px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-[11px] font-medium text-cyan-300 truncate"
            >
              {{ activeProject.category }}
            </span>
          </div>

          <button
            type="button"
            aria-label="Tutup detail proyek"
            class="p-1.5 rounded-lg bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
            @click="closeDossier"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <!-- Body Scrollable -->
        <div class="overflow-y-auto p-5 sm:p-6 space-y-5">
          <div
            v-if="activeProject.cover_url"
            class="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 aspect-video"
          >
            <img
              :src="activeProject.cover_url"
              :alt="activeProject.title"
              class="w-full h-full object-cover"
            />
          </div>

          <div class="space-y-3">
            <h3 class="text-xl sm:text-2xl font-bold text-white leading-snug">
              {{ activeProject.title }}
            </h3>

            <p
              v-if="activeProject.description"
              class="text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line"
            >
              {{ activeProject.description }}
            </p>
            <p v-else class="text-sm text-slate-500 italic">
              Belum ada deskripsi detail untuk proyek ini.
            </p>
          </div>
        </div>

        <!-- Footer Navigasi Antar Proyek -->
        <div class="px-5 py-3 bg-slate-950/70 border-t border-slate-800 flex items-center justify-between text-xs">
          <button
            type="button"
            :disabled="activeProjectIndex <= 0"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors"
            @click="prevProject"
          >
            <span>&larr;</span>
            <span>Proyek Sebelumnya</span>
          </button>

          <span class="font-mono text-slate-500">
            {{ activeProjectIndex + 1 }} / {{ filteredProjects.length }}
          </span>

          <button
            type="button"
            :disabled="activeProjectIndex >= filteredProjects.length - 1"
            class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors"
            @click="nextProject"
          >
            <span>Proyek Berikutnya</span>
            <span>&rarr;</span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>