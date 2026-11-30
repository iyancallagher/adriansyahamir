<script setup>
import { ref, computed, watch } from 'vue'
import Lightbox from '@/components/ui/Lightbox.vue'

const props = defineProps({
  workExperiences: { type: Array, default: () => [] }
})

const activeFilter = ref('all') // 'all' | 'worker' | 'intern'
const selectedId = ref(null)

const lightboxState = ref({
  open: false,
  imageUrl: '',
  caption: ''
})

const openPhoto = (doc) => {
  lightboxState.value = {
    open: true,
    imageUrl: doc.photo_url,
    caption: doc.caption || ''
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return 'Sekarang'
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })
}

const getDuration = (startStr, endStr) => {
  if (!startStr) return null
  const start = new Date(startStr)
  const end = endStr ? new Date(endStr) : new Date()
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return null

  const totalMonths =
    (end.getFullYear() - start.getFullYear()) * 12 +
    (end.getMonth() - start.getMonth()) +
    1

  if (totalMonths <= 0) return null
  const years = Math.floor(totalMonths / 12)
  const months = totalMonths % 12

  if (years > 0 && months > 0) return `${years} Thn ${months} Bln`
  if (years > 0) return `${years} Thn`
  return `${months} Bln`
}

const counts = computed(() => ({
  all: props.workExperiences.length,
  worker: props.workExperiences.filter((w) => w.type !== 'intern').length,
  intern: props.workExperiences.filter((w) => w.type === 'intern').length
}))

const filteredExperiences = computed(() => {
  if (activeFilter.value === 'intern') {
    return props.workExperiences.filter((w) => w.type === 'intern')
  }
  if (activeFilter.value === 'worker') {
    return props.workExperiences.filter((w) => w.type !== 'intern')
  }
  return props.workExperiences
})

watch(
  filteredExperiences,
  (list) => {
    if (!list.length) {
      selectedId.value = null
      return
    }
    if (!list.some((item) => item.id === selectedId.value)) {
      selectedId.value = list[0].id
    }
  },
  { immediate: true }
)

const activeIndex = computed(() =>
  filteredExperiences.value.findIndex((item) => item.id === selectedId.value)
)

const activeWork = computed(() =>
  activeIndex.value >= 0 ? filteredExperiences.value[activeIndex.value] : null
)

const sortedDocs = computed(() => {
  const docs = activeWork.value?.work_documentations || []
  return [...docs].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
})

const selectPrev = () => {
  if (activeIndex.value > 0) {
    selectedId.value = filteredExperiences.value[activeIndex.value - 1].id
  }
}

const selectNext = () => {
  if (activeIndex.value < filteredExperiences.value.length - 1) {
    selectedId.value = filteredExperiences.value[activeIndex.value + 1].id
  }
}
</script>

<template>
  <section
    v-if="workExperiences.length"
    id="work"
    class="relative isolate overflow-hidden bg-slate-950 text-white py-14 sm:py-20 border-b border-slate-800/80"
  >
    <!-- Ambient Glow -->
    <div
      aria-hidden="true"
      class="pointer-events-none absolute top-20 left-1/3 -z-10 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl"
    ></div>
    <div
      aria-hidden="true"
      class="pointer-events-none bottom-10 right-10 -z-10 absolute h-72 w-72 rounded-full bg-sky-500/10 blur-3xl"
    ></div>

    <div class="max-w-6xl mx-auto px-4 sm:px-6">
      <!-- Header & Filter Tabs -->
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <span class="inline-block font-mono text-xs uppercase tracking-widest text-emerald-400 mb-1.5">
            // 03. Karier &amp; Pengalaman
          </span>
          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
            Pengalaman Kerja
          </h2>
        </div>

        <!-- Filter Tipe (Semua / Pekerja / Magang) -->
        <div
          v-if="counts.worker > 0 && counts.intern > 0"
          class="inline-flex items-center p-1 rounded-xl bg-slate-900 border border-slate-800 self-start sm:self-auto"
        >
          <button
            type="button"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              activeFilter === 'all'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            ]"
            @click="activeFilter = 'all'"
          >
            Semua ({{ counts.all }})
          </button>
          <button
            type="button"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              activeFilter === 'worker'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200'
            ]"
            @click="activeFilter = 'worker'"
          >
            Pekerja ({{ counts.worker }})
          </button>
          <button
            type="button"
            :class="[
              'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
              activeFilter === 'intern'
                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                : 'text-slate-400 hover:text-slate-200'
            ]"
            @click="activeFilter = 'intern'"
          >
            Magang ({{ counts.intern }})
          </button>
        </div>
      </div>

      <!-- Master-Detail Split Layout (Berbeda dari Timeline Pendidikan) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        <!-- Panel Kiri: Daftar Step / Pilihan Pengalaman -->
        <div
          role="tablist"
          aria-label="Daftar Pengalaman Kerja"
          class="lg:col-span-4 flex lg:flex-col gap-2.5 overflow-x-auto pb-2 lg:pb-0 snap-x"
        >
          <button
            v-for="(work, idx) in filteredExperiences"
            :key="work.id"
            type="button"
            role="tab"
            :aria-selected="selectedId === work.id"
            :class="[
              'snap-start shrink-0 w-64 sm:w-72 lg:w-full text-left p-4 rounded-2xl border transition-all duration-200 relative overflow-hidden group',
              selectedId === work.id
                ? 'bg-slate-900 border-emerald-500/60 shadow-lg shadow-emerald-500/5'
                : 'bg-slate-900/50 border-slate-800/90 hover:bg-slate-900/80 hover:border-slate-700'
            ]"
            @click="selectedId = work.id"
          >
            <!-- Indikator Aktif di Sisi Kiri -->
            <span
              v-if="selectedId === work.id"
              class="hidden lg:block absolute left-0 top-3 bottom-3 w-1 rounded-r bg-emerald-400"
            ></span>

            <div class="flex items-center justify-between gap-2 mb-1.5">
              <span class="font-mono text-[11px] text-slate-500">
                STEP {{ String(idx + 1).padStart(2, '0') }}
              </span>

              <span
                :class="[
                  'text-[11px] font-semibold px-2 py-0.5 rounded-full border',
                  work.type === 'intern'
                    ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                    : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                ]"
              >
                {{ work.type === 'intern' ? 'Magang' : 'Pekerja' }}
              </span>
            </div>

            <h3
              :class="[
                'font-bold text-sm sm:text-base truncate transition-colors',
                selectedId === work.id ? 'text-white' : 'text-slate-300 group-hover:text-white'
              ]"
            >
              {{ work.position }}
            </h3>

            <p class="text-xs text-slate-400 truncate mt-0.5">
              {{ work.company }}
            </p>

            <div class="mt-3 pt-2.5 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-500">
              <span>{{ formatDate(work.start_date) }} – {{ formatDate(work.end_date) }}</span>
              <span v-if="work.work_documentations?.length" class="text-sky-400">
                {{ work.work_documentations.length }} foto
              </span>
            </div>
          </button>
        </div>

        <!-- Panel Kanan: Detail Pengalaman Aktif & Galeri Dokumentasi -->
        <div class="lg:col-span-8">
          <Transition
            mode="out-in"
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="opacity-0 translate-y-1"
            enter-to-class="opacity-100 translate-y-0"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="opacity-100 translate-y-0"
            leave-to-class="opacity-0 -translate-y-1"
          >
            <div
              v-if="activeWork"
              :key="activeWork.id"
              role="tabpanel"
              class="rounded-2xl bg-slate-900/80 backdrop-blur-md border border-slate-800 p-5 sm:p-7 shadow-2xl space-y-6"
            >
              <!-- Header Kartu Detail -->
              <div class="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-800">
                <div class="space-y-1.5">
                  <div class="flex flex-wrap items-center gap-2">
                    <span
                      :class="[
                        'inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full border',
                        activeWork.type === 'intern'
                          ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                          : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                      ]"
                    >
                      {{ activeWork.type === 'intern' ? 'Magang' : 'Pekerja' }}
                    </span>

                    <span
                      v-if="!activeWork.end_date"
                      class="inline-flex items-center gap-1.5 text-xs font-mono px-2.5 py-0.5 rounded-full bg-sky-500/10 text-sky-300 border border-sky-500/30"
                    >
                      <span class="h-1.5 w-1.5 rounded-full bg-sky-400 animate-pulse"></span>
                      Aktif Saat Ini
                    </span>
                  </div>

                  <h3 class="text-xl sm:text-2xl font-bold text-white">
                    {{ activeWork.position }}
                  </h3>

                  <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-300">
                    <span class="font-medium text-emerald-400">{{ activeWork.company }}</span>
                    <span v-if="activeWork.location" class="text-slate-600">&bull;</span>
                    <span v-if="activeWork.location" class="inline-flex items-center gap-1 text-slate-400">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {{ activeWork.location }}
                    </span>
                  </div>
                </div>

                <!-- Kotak Periode & Durasi -->
                <div class="sm:text-right shrink-0 bg-slate-950/70 border border-slate-800 rounded-xl px-3.5 py-2.5">
                  <p class="text-xs font-mono text-slate-300">
                    {{ formatDate(activeWork.start_date) }} &ndash; {{ formatDate(activeWork.end_date) }}
                  </p>
                  <p
                    v-if="getDuration(activeWork.start_date, activeWork.end_date)"
                    class="text-[11px] font-mono text-emerald-400 mt-0.5"
                  >
                    Durasi: {{ getDuration(activeWork.start_date, activeWork.end_date) }}
                  </p>
                </div>
              </div>

              <!-- Deskripsi Tugas & Pencapaian -->
              <div v-if="activeWork.description" class="space-y-2">
                <h4 class="text-xs font-mono uppercase tracking-wider text-slate-400">
                  Deskripsi &amp; Kontribusi
                </h4>
                <p class="text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line">
                  {{ activeWork.description }}
                </p>
              </div>

              <!-- Galeri Dokumentasi Kerja -->
              <div v-if="sortedDocs.length" class="space-y-3 pt-1">
                <div class="flex items-center justify-between">
                  <h4 class="text-xs font-mono uppercase tracking-wider text-slate-400">
                    Dokumentasi Kegiatan ({{ sortedDocs.length }})
                  </h4>
                  <span class="text-[11px] text-slate-500">Klik foto untuk memperbesar</span>
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <button
                    v-for="doc in sortedDocs"
                    :key="doc.id"
                    type="button"
                    class="group relative aspect-video rounded-xl overflow-hidden border border-slate-800 bg-slate-950 focus:outline-none focus:ring-2 focus:ring-emerald-400 text-left"
                    @click="openPhoto(doc)"
                  >
                    <img
                      :src="doc.photo_url"
                      :alt="doc.caption || `Dokumentasi ${activeWork.company}`"
                      loading="lazy"
                      class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div class="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity"></div>

                    <!-- Ikon Zoom -->
                    <span class="absolute top-2 right-2 p-1.5 rounded-lg bg-slate-950/75 text-white opacity-0 group-hover:opacity-100 transition-opacity border border-slate-700/70">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                      </svg>
                    </span>

                    <!-- Caption Bawah -->
                    <p
                      v-if="doc.caption"
                      class="absolute bottom-2 left-2.5 right-2.5 text-[11px] text-slate-200 line-clamp-1"
                    >
                      {{ doc.caption }}
                    </p>
                  </button>
                </div>
              </div>

              <!-- Footer Navigasi Step (Prev / Next) -->
              <div
                v-if="filteredExperiences.length > 1"
                class="pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs"
              >
                <button
                  type="button"
                  :disabled="activeIndex <= 0"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors"
                  @click="selectPrev"
                >
                  <span>&larr;</span>
                  <span>Sebelumnya</span>
                </button>

                <span class="font-mono text-slate-500">
                  {{ activeIndex + 1 }} / {{ filteredExperiences.length }}
                </span>

                <button
                  type="button"
                  :disabled="activeIndex >= filteredExperiences.length - 1"
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white disabled:opacity-40 disabled:pointer-events-none transition-colors"
                  @click="selectNext"
                >
                  <span>Berikutnya</span>
                  <span>&rarr;</span>
                </button>
              </div>
            </div>
          </Transition>
        </div>

      </div>
    </div>

    <Lightbox
      :open="lightboxState.open"
      :image-url="lightboxState.imageUrl"
      :caption="lightboxState.caption"
      @close="lightboxState.open = false"
    />
  </section>
</template>