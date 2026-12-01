<script setup>
import { ref, computed, watch } from 'vue'
import Lightbox from '@/components/ui/Lightbox.vue'

const props = defineProps({
  workExperiences: { type: Array, default: () => [] }
})

const activeFilter = ref('all') // 'all' | 'worker' | 'intern'
const selectedId = ref(null)
const lightbox = ref({ open: false, imageUrl: '', caption: '' })

const openPhoto = (doc) => {
  lightbox.value = { open: true, imageUrl: doc.photo_url, caption: doc.caption || '' }
}

const typeLabel = (work) => (work.type === 'intern' ? 'Magang' : 'Pekerja')

const formatDate = (value) => {
  if (!value) return 'Sekarang'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })
}

const getDuration = (startStr, endStr) => {
  if (!startStr) return null
  const start = new Date(startStr)
  const end = endStr ? new Date(endStr) : new Date()
  const total =
    (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1
  if (!(total > 0)) return null
  const years = Math.floor(total / 12)
  const months = total % 12
  return [years && `${years} Thn`, months && `${months} Bln`].filter(Boolean).join(' ')
}

const filters = computed(() => {
  const intern = props.workExperiences.filter((w) => w.type === 'intern').length
  const all = props.workExperiences.length
  return [
    { key: 'all', label: 'Semua', count: all },
    { key: 'worker', label: 'Pekerja', count: all - intern },
    { key: 'intern', label: 'Magang', count: intern }
  ]
})

const showFilters = computed(() => filters.value.every((f) => f.count > 0))

const filtered = computed(() => {
  if (activeFilter.value === 'all') return props.workExperiences
  const wantIntern = activeFilter.value === 'intern'
  return props.workExperiences.filter((w) => (w.type === 'intern') === wantIntern)
})

watch(
  filtered,
  (list) => {
    if (!list.some((w) => w.id === selectedId.value)) selectedId.value = list[0]?.id ?? null
  },
  { immediate: true }
)

const activeIndex = computed(() => filtered.value.findIndex((w) => w.id === selectedId.value))
const activeWork = computed(() => filtered.value[activeIndex.value] ?? null)

const sortedDocs = computed(() =>
  [...(activeWork.value?.work_documentations || [])].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
  )
)

const step = (delta) => {
  const next = filtered.value[activeIndex.value + delta]
  if (next) selectedId.value = next.id
}
</script>

<template>
  <section
    v-if="workExperiences.length"
    id="work"
    class="font-body border-t border-[#33262A] bg-[#120C0C] py-14 text-[#EDE3DC] sm:py-20"
  >
    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <div class="border border-[#33262A]">
        <!-- Baris judul -->
        <div class="flex items-center justify-between gap-4 border-b border-[#33262A] px-5 py-4 text-xs uppercase tracking-[0.2em]">
          <span>Karier &amp; Pengalaman <span aria-hidden="true" class="text-[#D2B29B]">✦</span></span>
          <span class="text-[#EDE3DC]/50">03</span>
        </div>

        <!-- Judul besar & filter -->
        <div class="flex flex-col gap-5 border-b border-[#33262A] bg-[radial-gradient(circle_at_15%_0%,#4A141B,transparent_65%)] p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
          <h2 class="font-display text-6xl font-medium uppercase leading-none text-[#D2B29B] sm:text-7xl">
            Pengalaman Kerja
          </h2>
          <div v-if="showFilters" class="flex flex-wrap gap-2">
            <button
              v-for="f in filters"
              :key="f.key"
              type="button"
              :aria-pressed="activeFilter === f.key"
              :class="activeFilter === f.key ? 'bg-[#D2B29B] text-[#120C0C]' : 'hover:bg-[#D2B29B]/10'"
              class="rounded-full border border-[#D2B29B]/60 px-4 py-2 text-xs uppercase tracking-wider transition-colors"
              @click="activeFilter = f.key"
            >
              {{ f.label }} ({{ f.count }})
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12">
          <!-- Daftar pengalaman -->
          <div class="flex min-w-0 overflow-x-auto border-b border-[#33262A] lg:col-span-4 lg:flex-col lg:overflow-visible lg:border-b-0 lg:border-r">
            <button
              v-for="(work, i) in filtered"
              :key="work.id"
              type="button"
              :aria-pressed="selectedId === work.id"
              :class="selectedId === work.id ? 'bg-[#4A141B]' : 'hover:bg-[#2A0D11]'"
              class="flex w-72 shrink-0 gap-4 border-r border-[#33262A] p-5 text-left transition-colors lg:w-full lg:border-b lg:border-r-0"
              @click="selectedId = work.id"
            >
              <span class="font-display text-4xl leading-none text-[#D2B29B]">
                {{ String(i + 1).padStart(2, '0') }}
              </span>
              <span class="min-w-0">
                <span class="block truncate text-sm uppercase tracking-wide">{{ work.position }}</span>
                <span class="block truncate text-xs text-[#EDE3DC]/65">{{ work.company }}</span>
                <span class="mt-2 block text-[11px] uppercase tracking-wider text-[#EDE3DC]/50">
                  {{ formatDate(work.start_date) }} – {{ formatDate(work.end_date) }}
                </span>
              </span>
            </button>
          </div>

          <!-- Detail -->
          <article v-if="activeWork" :key="activeWork.id" class="min-w-0 space-y-6 p-6 sm:p-8 lg:col-span-8">
            <header class="space-y-2">
              <p class="text-[11px] uppercase tracking-[0.2em] text-[#D2B29B]">
                {{ typeLabel(activeWork) }}
                <template v-if="!activeWork.end_date"> · Aktif saat ini</template>
              </p>
              <h3 class="font-display text-4xl font-medium uppercase leading-tight sm:text-5xl">
                {{ activeWork.position }}
              </h3>
              <p class="text-sm text-[#EDE3DC]/75">
                {{ [activeWork.company, activeWork.location].filter(Boolean).join(' · ') }}
              </p>
              <p class="text-xs text-[#EDE3DC]/50">
                {{ formatDate(activeWork.start_date) }} – {{ formatDate(activeWork.end_date) }}
                <template v-if="getDuration(activeWork.start_date, activeWork.end_date)">
                  ({{ getDuration(activeWork.start_date, activeWork.end_date) }})
                </template>
              </p>
            </header>

            <p v-if="activeWork.description" class="whitespace-pre-line border-t border-[#33262A] pt-5 text-sm leading-relaxed text-[#EDE3DC]/75 sm:text-base">
              {{ activeWork.description }}
            </p>

            <!-- Dokumentasi -->
            <div v-if="sortedDocs.length" class="space-y-3">
              <h4 class="text-xs uppercase tracking-[0.2em]">
                Dokumentasi ({{ sortedDocs.length }}) <span aria-hidden="true" class="text-[#D2B29B]">✦</span>
              </h4>
              <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <button
                  v-for="doc in sortedDocs"
                  :key="doc.id"
                  type="button"
                  class="group border border-[#33262A] p-1.5 text-left transition-colors hover:border-[#D2B29B]/60"
                  @click="openPhoto(doc)"
                >
                  <img
                    :src="doc.photo_url"
                    :alt="doc.caption || `Dokumentasi ${activeWork.company}`"
                    loading="lazy"
                    class="aspect-video w-full object-cover grayscale-[60%] transition duration-500 group-hover:grayscale-0"
                  />
                  <span v-if="doc.caption" class="mt-1.5 block truncate text-[11px] text-[#EDE3DC]/65">
                    {{ doc.caption }}
                  </span>
                </button>
              </div>
            </div>

            <!-- Navigasi -->
            <div v-if="filtered.length > 1" class="flex items-center justify-between border-t border-[#33262A] pt-5 text-xs uppercase tracking-wider">
              <button type="button" :disabled="activeIndex <= 0" class="disabled:opacity-30" @click="step(-1)">
                ← Sebelumnya
              </button>
              <span class="text-[#EDE3DC]/50">{{ activeIndex + 1 }} / {{ filtered.length }}</span>
              <button type="button" :disabled="activeIndex >= filtered.length - 1" class="disabled:opacity-30" @click="step(1)">
                Berikutnya →
              </button>
            </div>
          </article>
        </div>
      </div>
    </div>

    <Lightbox
      :open="lightbox.open"
      :image-url="lightbox.imageUrl"
      :caption="lightbox.caption"
      @close="lightbox.open = false"
    />
  </section>
</template>

<style scoped>
.font-display { font-family: 'Imbue', serif; }
.font-body { font-family: 'Inter', sans-serif; }
</style>