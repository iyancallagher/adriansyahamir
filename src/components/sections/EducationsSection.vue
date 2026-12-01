<script setup>
import { ref } from 'vue'

defineProps({
  educations: { type: Array, default: () => [] }
})

// Ringkas deskripsi panjang
const DESC_LIMIT = 180
const expandedIds = ref(new Set())

const toggleExpand = (id) => {
  const next = new Set(expandedIds.value)
  next.has(id) ? next.delete(id) : next.add(id)
  expandedIds.value = next
}

const isLong = (text) => (text?.length || 0) > DESC_LIMIT

const displayedDesc = (edu) => {
  const text = edu.description || ''
  if (!isLong(text) || expandedIds.value.has(edu.id)) return text
  return text.slice(0, DESC_LIMIT).trimEnd() + '...'
}

// end_year kosong berarti masih berjalan
const formatPeriod = (edu) => {
  const end = edu.end_year ?? 'Sekarang'
  return edu.start_year ? `${edu.start_year} – ${end}` : `${end}`
}
</script>

<template>
  <section
    v-if="educations.length"
    id="educations"
    class="font-body border-t border-[#33262A] bg-[#120C0C] py-14 text-[#EDE3DC] sm:py-20"
  >
    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <div class="border border-[#33262A]">
        <!-- Baris judul -->
        <div class="flex items-center justify-between gap-4 border-b border-[#33262A] px-5 py-4 text-xs uppercase tracking-[0.2em]">
          <span>Akademik <span aria-hidden="true" class="text-[#D2B29B]">✦</span></span>
          <span class="text-[#EDE3DC]/50">02</span>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12">
          <!-- Judul besar -->
          <div class="border-b border-[#33262A] bg-[radial-gradient(circle_at_30%_20%,#4A141B,transparent_75%)] p-6 sm:p-8 lg:col-span-4 lg:border-b-0 lg:border-r">
            <h2 class="font-display text-6xl font-medium uppercase leading-none text-[#D2B29B] sm:text-7xl">
              Pendidikan
            </h2>
            <p class="mt-4 text-sm text-[#EDE3DC]/65">{{ educations.length }} riwayat pendidikan</p>
          </div>

          <!-- Daftar bernomor -->
          <ol class="divide-y divide-[#33262A] lg:col-span-8">
            <li
              v-for="(edu, index) in educations"
              :key="edu.id"
              class="flex gap-4 p-5 transition-colors hover:bg-[#2A0D11]/60 sm:gap-6 sm:p-8"
            >
              <span class="font-display text-4xl leading-none text-[#D2B29B] sm:text-5xl">
                {{ String(index + 1).padStart(2, '0') }}
              </span>

              <div class="min-w-0 flex-1 space-y-3">
                <div class="flex items-start justify-between gap-4">
                  <div class="min-w-0">
                    <p class="text-[11px] uppercase tracking-[0.2em] text-[#EDE3DC]/50">
                      {{ formatPeriod(edu) }}
                    </p>
                    <h3 class="mt-1 text-lg uppercase tracking-wide sm:text-xl">
                      {{ edu.school_name }}
                    </h3>
                    <p v-if="edu.degree || edu.major" class="mt-1 text-sm text-[#D2B29B]">
                      {{ [edu.degree, edu.major].filter(Boolean).join(' — ') }}
                    </p>
                  </div>

                  <!-- Logo -->
                  <img
                    v-if="edu.logo_url"
                    :src="edu.logo_url"
                    :alt="`Logo ${edu.school_name}`"
                    loading="lazy"
                    class="h-12 w-12 shrink-0 bg-[#EDE3DC] object-contain p-1.5 sm:h-14 sm:w-14"
                  />
                </div>

                <p v-if="edu.description" class="whitespace-pre-line text-sm leading-relaxed text-[#EDE3DC]/70">
                  {{ displayedDesc(edu) }}
                </p>

                <button
                  v-if="isLong(edu.description)"
                  type="button"
                  :aria-expanded="expandedIds.has(edu.id)"
                  class="text-xs uppercase tracking-wider text-[#D2B29B] underline underline-offset-4"
                  @click="toggleExpand(edu.id)"
                >
                  {{ expandedIds.has(edu.id) ? 'Sembunyikan' : 'Lihat detail' }}
                </button>
              </div>
            </li>
          </ol>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.font-display { font-family: 'Imbue', serif; }
.font-body { font-family: 'Inter', sans-serif; }
</style>