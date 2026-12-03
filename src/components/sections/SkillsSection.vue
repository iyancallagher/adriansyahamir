<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  skills: { type: Array, default: () => [] }
})

const selectedGroup = ref('ALL')
const searchQuery = ref('')

const groupOf = (skill) => skill.group_name?.trim() || 'Lainnya'

const groupNames = computed(() => [...new Set(props.skills.map(groupOf))])

// Hasil filter, dikelompokkan per kategori
const groupedSkills = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  const groups = new Map()
  for (const skill of props.skills) {
    const group = groupOf(skill)
    if (selectedGroup.value !== 'ALL' && group !== selectedGroup.value) continue
    if (q && !skill.name?.toLowerCase().includes(q) && !group.toLowerCase().includes(q)) continue
    if (!groups.has(group)) groups.set(group, [])
    groups.get(group).push(skill)
  }
  return [...groups].map(([name, items]) => ({ name, items }))
})

const resetFilters = () => {
  selectedGroup.value = 'ALL'
  searchQuery.value = ''
}
</script>

<template>
  <section
    v-if="skills.length"
    id="skills"
    class="font-body border-t border-[#33262A] bg-[#120C0C] py-14 text-[#EDE3DC] sm:py-20"
  >
    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <div class="border border-[#33262A]">
        <!-- Baris judul -->
        <div class="flex items-center justify-between gap-4 border-b border-[#33262A] px-5 py-4 text-xs uppercase tracking-[0.2em]">
          <span>Soft skill dan hard skill <span aria-hidden="true" class="text-[#D2B29B]">✦</span></span>
          <span class="text-[#EDE3DC]/50">05</span>
        </div>

        <!-- Judul besar & pencarian -->
        <div class="flex flex-col gap-5 border-b border-[#33262A] bg-[radial-gradient(circle_at_15%_0%,#4A141B,transparent_65%)] p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
          <h2 class="font-display text-6xl font-medium uppercase leading-none text-[#D2B29B] sm:text-7xl">
            Keahlian
          </h2>
          <input
            v-if="skills.length > 6"
            v-model="searchQuery"
            type="search"
            aria-label="Cari teknologi"
            placeholder="Cari teknologi..."
            class="w-full rounded-full border border-[#D2B29B]/60 bg-transparent px-5 py-2.5 text-sm placeholder:text-[#EDE3DC]/40 focus:border-[#D2B29B] focus:outline-none lg:w-64"
          />
        </div>

        <!-- Filter kategori -->
        <div v-if="groupNames.length > 1" class="flex flex-wrap gap-2 border-b border-[#33262A] px-5 py-4">
          <button
            v-for="name in ['ALL', ...groupNames]"
            :key="name"
            type="button"
            :aria-pressed="selectedGroup === name"
            :class="selectedGroup === name ? 'bg-[#D2B29B] text-[#120C0C]' : 'hover:bg-[#D2B29B]/10'"
            class="rounded-full border border-[#D2B29B]/60 px-4 py-2 text-xs uppercase tracking-wider transition-colors"
            @click="selectedGroup = name"
          >
            {{ name === 'ALL' ? `Semua (${skills.length})` : name }}
          </button>
        </div>

        <!-- Tidak ditemukan -->
        <div v-if="!groupedSkills.length" class="space-y-4 p-10 text-center">
          <p class="text-sm text-[#EDE3DC]/65">Tidak ada keahlian yang cocok.</p>
          <button type="button" class="text-xs uppercase tracking-wider text-[#D2B29B] underline underline-offset-4" @click="resetFilters">
            Reset filter
          </button>
        </div>

        <!-- Daftar per kategori -->
        <div v-else class="divide-y divide-[#33262A]">
          <div v-for="group in groupedSkills" :key="group.name" class="grid grid-cols-1 gap-4 p-5 sm:p-8 lg:grid-cols-12">
            <h3 class="text-xs uppercase tracking-[0.2em] text-[#D2B29B] lg:col-span-3 lg:pt-4">
              {{ group.name }}
            </h3>
            <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:col-span-9">
              <li
                v-for="skill in group.items"
                :key="skill.id"
                class="flex min-w-0 items-center gap-3 bg-[#1C1214] p-3 transition-colors hover:bg-[#4A141B]"
              >
                <span aria-hidden="true" class="font-display flex h-9 w-9 shrink-0 items-center justify-center border border-[#D2B29B]/40 text-xl uppercase text-[#D2B29B]">
                  {{ skill.name?.slice(0, 2) }}
                </span>
                <span class="min-w-0 break-words text-xs uppercase tracking-wider">{{ skill.name }}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.font-display { font-family: 'Imbue', serif; }
.font-body { font-family: 'Inter', sans-serif; }
</style>