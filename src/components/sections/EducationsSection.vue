<script setup>
import { ref } from 'vue'

defineProps({
  educations: { type: Array, default: () => [] }
})

// Interaktivitas: melacak kartu yang sedang disorot & status expand deskripsi panjang
const activeId = ref(null)
const expandedIds = ref(new Set())
const DESC_LIMIT = 180

const toggleExpand = (id) => {
  const next = new Set(expandedIds.value)
  if (next.has(id)) {
    next.delete(id)
  } else {
    next.add(id)
  }
  expandedIds.value = next
}

const isLongDesc = (text) => (text?.length || 0) > DESC_LIMIT

const getDisplayedDesc = (edu) => {
  const text = edu.description || ''
  if (!isLongDesc(text) || expandedIds.value.has(edu.id)) return text
  return text.slice(0, DESC_LIMIT).trimEnd() + '...'
}

const formatPeriod = (edu) => {
  if (edu.start_year && edu.end_year) return `${edu.start_year} – ${edu.end_year}`
  if (edu.start_year && edu.end_year === null) return `${edu.start_year} – Sekarang`
  if (edu.end_year === null) return 'Sekarang'
  return `${edu.end_year}`
}

const getDuration = (edu) => {
  if (!edu.start_year) return null
  const end = edu.end_year ?? new Date().getFullYear()
  const diff = end - Number(edu.start_year)
  if (diff <= 0) return null
  return `${diff} Thn`
}
</script>

<template>
  <section
    v-if="educations.length"
    id="educations"
    class="relative isolate overflow-hidden bg-slate-950 text-white py-14 sm:py-20 border-b border-slate-800/80"
  >
    <!-- Ambient Glow Halus -->
    <div
      aria-hidden="true"
      class="pointer-events-none absolute top-16 right-1/4 -z-10 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl"
    ></div>
    <div
      aria-hidden="true"
      class="pointer-events-none bottom-10 left-10 -z-10 absolute h-72 w-72 rounded-full bg-indigo-500/10 blur-3xl"
    ></div>

    <div class="max-w-6xl mx-auto px-4 sm:px-6">
      <!-- Header Section -->
      <div class="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <span class="inline-block font-mono text-xs uppercase tracking-widest text-sky-400 mb-1.5">
            // 02. Akademik
          </span>
          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
            Pendidikan
          </h2>
        </div>

        <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-slate-400">
          <span class="h-1.5 w-1.5 rounded-full bg-sky-400"></span>
          <span>{{ educations.length }} Riwayat</span>
        </div>
      </div>

      <!-- Timeline Interaktif -->
      <ol class="relative border-l border-slate-800 ml-3 sm:ml-4 space-y-6">
        <li
          v-for="(edu, index) in educations"
          :key="edu.id"
          class="pl-7 sm:pl-9 relative group"
          @mouseenter="activeId = edu.id"
          @mouseleave="activeId = null"
        >
          <!-- Titik Node Timeline -->
          <span
            :class="[
              'absolute -left-[9px] top-6 w-4 h-4 rounded-full border-2 border-slate-950 transition-all duration-300 flex items-center justify-center',
              activeId === edu.id || edu.end_year === null
                ? 'bg-sky-400 scale-125 shadow-[0_0_14px_rgba(56,189,248,0.75)]'
                : 'bg-slate-700 group-hover:bg-sky-400'
            ]"
          >
            <span
              v-if="edu.end_year === null"
              class="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75"
            ></span>
          </span>

          <!-- Kartu Pendidikan -->
          <div
            :class="[
              'rounded-2xl bg-slate-900/75 backdrop-blur-sm border p-5 sm:p-6 transition-all duration-300',
              activeId === edu.id
                ? 'border-sky-500/60 bg-slate-900 shadow-xl shadow-sky-500/5 -translate-y-0.5'
                : 'border-slate-800 hover:border-slate-700'
            ]"
          >
            <div class="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5">
              <!-- Logo Institusi -->
              <div
                v-if="edu.logo_url"
                class="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-white/95 border border-slate-700/60 p-1.5 flex items-center justify-center shrink-0 shadow-sm overflow-hidden"
              >
                <img
                  :src="edu.logo_url"
                  :alt="edu.school_name"
                  loading="lazy"
                  class="w-full h-full object-contain transition-transform duration-300 group-hover:scale-105"
                />
              </div>

              <!-- Fallback Ikon Jika Tanpa Logo -->
              <div
                v-else
                class="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-slate-950 border border-slate-800 text-sky-400 flex items-center justify-center shrink-0"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75">
                  <path d="M12 14l9-5-9-5-9 5 9 5z" />
                  <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                </svg>
              </div>

              <!-- Detail Teks -->
              <div class="flex-1 min-w-0 space-y-2">
                <div class="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="font-mono text-[11px] text-slate-500">
                        #{{ String(index + 1).padStart(2, '0') }}
                      </span>
                      <h3 class="font-bold text-lg sm:text-xl text-white group-hover:text-sky-300 transition-colors">
                        {{ edu.school_name }}
                      </h3>
                    </div>

                    <p v-if="edu.degree || edu.major" class="text-sm font-medium text-sky-400 mt-0.5">
                      {{ [edu.degree, edu.major].filter(Boolean).join(' — ') }}
                    </p>
                  </div>

                  <!-- Badge Periode & Durasi -->
                  <div
                    v-if="edu.start_year || edu.end_year !== undefined"
                    class="flex items-center gap-2 shrink-0"
                  >
                    <span
                      :class="[
                        'inline-flex items-center gap-1.5 text-xs font-mono px-3 py-1 rounded-full border',
                        edu.end_year === null
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                          : 'bg-slate-950/80 text-slate-300 border-slate-800'
                      ]"
                    >
                      <span
                        v-if="edu.end_year === null"
                        class="h-1.5 w-1.5 rounded-full bg-emerald-400"
                      ></span>
                      {{ formatPeriod(edu) }}
                    </span>

                    <span
                      v-if="getDuration(edu)"
                      class="hidden sm:inline-block text-[11px] font-mono px-2 py-1 rounded-md bg-slate-800/80 text-slate-400"
                    >
                      {{ getDuration(edu) }}
                    </span>
                  </div>
                </div>

                <!-- Deskripsi + Tombol Ringkas/Lengkap -->
                <div v-if="edu.description" class="pt-1 space-y-2">
                  <p class="text-sm text-slate-300/90 leading-relaxed whitespace-pre-line">
                    {{ getDisplayedDesc(edu) }}
                  </p>

                  <button
                    v-if="isLongDesc(edu.description)"
                    type="button"
                    class="inline-flex items-center gap-1 text-xs font-mono font-semibold text-sky-400 hover:text-sky-300 transition-colors"
                    @click="toggleExpand(edu.id)"
                  >
                    <span>{{ expandedIds.has(edu.id) ? 'Sembunyikan' : 'Lihat detail' }}</span>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      :class="['h-3.5 w-3.5 transition-transform duration-200', expandedIds.has(edu.id) ? 'rotate-180' : '']"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      stroke-width="2"
                    >
                      <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </li>
      </ol>
    </div>
  </section>
</template>