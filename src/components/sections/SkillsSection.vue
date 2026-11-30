<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  skills: { type: Array, default: () => [] }
})

const selectedGroup = ref('ALL')
const searchQuery = ref('')
const activeSkill = ref(null)
const hoveredGroup = ref(null)
const cardMouse = ref({ x: 0, y: 0 })

// Daftar seluruh kategori unik beserta jumlah skill-nya
const groupList = computed(() => {
  const map = new Map()
  for (const skill of props.skills) {
    const name = skill.group_name?.trim() || 'Lainnya'
    map.set(name, (map.get(name) || 0) + 1)
  }
  return Array.from(map.entries()).map(([name, count]) => ({ name, count }))
})

// Filter berdasarkan kategori & kata kunci pencarian
const filteredSkills = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return props.skills.filter((skill) => {
    const group = skill.group_name?.trim() || 'Lainnya'
    const matchGroup = selectedGroup.value === 'ALL' || group === selectedGroup.value
    const matchQuery =
      !q ||
      skill.name?.toLowerCase().includes(q) ||
      group.toLowerCase().includes(q)
    return matchGroup && matchQuery
  })
})

// Kelompokkan hasil filter ke dalam struktur Bento per kategori
const groupedSkills = computed(() => {
  const groups = {}
  for (const skill of filteredSkills.value) {
    const group = skill.group_name?.trim() || 'Lainnya'
    if (!groups[group]) groups[group] = []
    groups[group].push(skill)
  }
  return groups
})

const toggleSkillSelect = (skill) => {
  activeSkill.value = activeSkill.value?.id === skill.id ? null : skill
}

const resetFilters = () => {
  selectedGroup.value = 'ALL'
  searchQuery.value = ''
  activeSkill.value = null
}

const handleCardMove = (e, groupName) => {
  const rect = e.currentTarget.getBoundingClientRect()
  hoveredGroup.value = groupName
  cardMouse.value = {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  }
}

const handleCardLeave = () => {
  hoveredGroup.value = null
}

// Deteksi tipe ikon otomatis berdasarkan nama grup
const getGroupType = (groupName) => {
  const lower = groupName.toLowerCase()
  if (lower.includes('front') || lower.includes('ui') || lower.includes('web')) return 'frontend'
  if (lower.includes('back') || lower.includes('api') || lower.includes('server')) return 'backend'
  if (lower.includes('data') || lower.includes('ai') || lower.includes('ml') || lower.includes('analys')) return 'data'
  if (lower.includes('db') || lower.includes('database') || lower.includes('sql')) return 'database'
  if (lower.includes('net') || lower.includes('infra') || lower.includes('cloud') || lower.includes('devops')) return 'network'
  return 'tools'
}
</script>

<template>
  <section
    v-if="skills.length"
    id="skills"
    class="relative isolate overflow-hidden bg-slate-950 text-white py-14 sm:py-20 border-b border-slate-800/80"
  >
    <!-- Ambient Glow -->
    <div
      aria-hidden="true"
      class="pointer-events-none absolute top-16 right-1/4 -z-10 h-72 w-72 rounded-full bg-indigo-500/12 blur-3xl"
    ></div>
    <div
      aria-hidden="true"
      class="pointer-events-none bottom-10 left-1/4 -z-10 absolute h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl"
    ></div>

    <div class="max-w-6xl mx-auto px-4 sm:px-6">
      <!-- Header Section -->
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span class="inline-block font-mono text-xs uppercase tracking-widest text-indigo-400 mb-1.5">
            // 05. Stack &amp; Kompetensi
          </span>
          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
            Keahlian
          </h2>
        </div>

        <!-- Ringkasan Telemetry -->
        <div class="flex flex-wrap items-center gap-2 self-start sm:self-auto">
          <span
            v-if="activeSkill"
            class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/15 border border-indigo-500/40 text-xs font-mono text-indigo-300"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
            <span>Dipilih: {{ activeSkill.name }}</span>
            <button
              type="button"
              aria-label="Hapus pilihan"
              class="text-indigo-300/80 hover:text-white ml-0.5"
              @click="activeSkill = null"
            >
              &times;
            </button>
          </span>

          <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-slate-400">
            <span class="h-1.5 w-1.5 rounded-full bg-indigo-400"></span>
            <span>{{ skills.length }} Skill &bull; {{ groupList.length }} Kategori</span>
          </div>
        </div>
      </div>

      <!-- Toolbar Filter Kategori & Pencarian Cepat -->
      <div
        v-if="groupList.length > 1 || skills.length > 6"
        class="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-7"
      >
        <!-- Tab Kategori -->
        <div
          v-if="groupList.length > 1"
          class="flex flex-wrap items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800"
        >
          <button
            type="button"
            :class="[
              'px-3 py-1 rounded-lg text-xs font-medium transition-all',
              selectedGroup === 'ALL'
                ? 'bg-slate-800 text-indigo-300 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            ]"
            @click="selectedGroup = 'ALL'"
          >
            Semua ({{ skills.length }})
          </button>

          <button
            v-for="grp in groupList"
            :key="grp.name"
            type="button"
            :class="[
              'px-3 py-1 rounded-lg text-xs font-medium transition-all',
              selectedGroup === grp.name
                ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30'
                : 'text-slate-400 hover:text-slate-200'
            ]"
            @click="selectedGroup = grp.name"
          >
            {{ grp.name }} ({{ grp.count }})
          </button>
        </div>

        <!-- Input Pencarian Skill -->
        <div v-if="skills.length > 6" class="relative w-full md:w-64">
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
            placeholder="Cari teknologi..."
            class="w-full pl-9 pr-8 py-2 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500/60"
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

      <!-- Empty State saat Pencarian Tidak Ditemukan -->
      <div
        v-if="!Object.keys(groupedSkills).length"
        class="rounded-2xl bg-slate-900/70 border border-slate-800 p-8 text-center space-y-3"
      >
        <p class="text-sm text-slate-400">
          Tidak ada keahlian yang cocok dengan kata kunci "<span class="text-white font-medium">{{ searchQuery }}</span>".
        </p>
        <button
          type="button"
          class="px-4 py-1.5 rounded-lg bg-slate-800 text-xs font-medium text-indigo-300 hover:bg-slate-700 transition-colors"
          @click="resetFilters"
        >
          Reset Filter
        </button>
      </div>

      <!-- Bento Grid Modul Keahlian -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        <div
          v-for="(items, groupName, idx) in groupedSkills"
          :key="groupName"
          class="group relative rounded-2xl bg-slate-900/75 backdrop-blur-sm border border-slate-800 hover:border-indigo-500/50 p-5 sm:p-6 shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden"
          @mousemove="handleCardMove($event, groupName)"
          @mouseleave="handleCardLeave"
        >
          <!-- Spotlight Kursor per Modul -->
          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-0 transition-opacity duration-300"
            :style="{
              opacity: hoveredGroup === groupName ? 1 : 0,
              background: `radial-gradient(300px circle at ${cardMouse.x}px ${cardMouse.y}px, rgba(99, 102, 241, 0.13), transparent 70%)`
            }"
          ></div>

          <div class="relative space-y-4">
            <!-- Header Modul Kategori -->
            <div class="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-800/80">
              <div class="flex items-center gap-3 min-w-0">
                <!-- Ikon Kategori Otomatis -->
                <div class="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 shrink-0">
                  <!-- Frontend -->
                  <svg v-if="getGroupType(groupName) === 'frontend'" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <!-- Backend -->
                  <svg v-else-if="getGroupType(groupName) === 'backend'" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" />
                  </svg>
                  <!-- Data / AI -->
                  <svg v-else-if="getGroupType(groupName) === 'data'" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                  </svg>
                  <!-- Database -->
                  <svg v-else-if="getGroupType(groupName) === 'database'" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <ellipse cx="12" cy="5" rx="9" ry="3" />
                    <path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" />
                    <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                  </svg>
                  <!-- Network / Infra -->
                  <svg v-else-if="getGroupType(groupName) === 'network'" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                  </svg>
                  <!-- Default Code / Tools -->
                  <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                  </svg>
                </div>

                <h3 class="font-bold text-base text-white truncate">
                  {{ groupName }}
                </h3>
              </div>

              <span class="font-mono text-[11px] px-2 py-0.5 rounded-md bg-slate-950 border border-slate-800 text-slate-400 shrink-0">
                {{ String(items.length).padStart(2, '0') }}
              </span>
            </div>

            <!-- Daftar Chip Skill Interaktif -->
            <div class="flex flex-wrap gap-2">
              <button
                v-for="skill in items"
                :key="skill.id"
                type="button"
                :class="[
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium border transition-all duration-200 cursor-pointer',
                  activeSkill?.id === skill.id
                    ? 'bg-indigo-500/20 border-indigo-400 text-white shadow-sm shadow-indigo-500/20 -translate-y-0.5'
                    : 'bg-slate-950/80 border-slate-800 text-slate-300 hover:border-indigo-500/50 hover:text-white hover:bg-slate-900 hover:-translate-y-0.5'
                ]"
                @click="toggleSkillSelect(skill)"
              >
                <span
                  :class="[
                    'h-1.5 w-1.5 rounded-full transition-colors',
                    activeSkill?.id === skill.id ? 'bg-cyan-400' : 'bg-indigo-400/70'
                  ]"
                ></span>
                <span>{{ skill.name }}</span>
              </button>
            </div>
          </div>

          <!-- Footer Indeks Modul -->
          <div class="relative mt-5 pt-3 border-t border-slate-800/60 flex items-center justify-between text-[11px] font-mono text-slate-500">
            <span>MOD // {{ String(idx + 1).padStart(2, '0') }}</span>
            <span class="group-hover:text-indigo-400 transition-colors">Klik chip untuk sorot</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>