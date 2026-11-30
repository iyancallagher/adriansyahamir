<script setup>
import { ref, computed } from 'vue'
import Lightbox from '@/components/ui/Lightbox.vue'

const props = defineProps({
  certifications: { type: Array, default: () => [] }
})

const selectedIssuer = ref('ALL')
const hoveredId = ref(null)
const cardMouse = ref({ x: 0, y: 0 })

const lightboxState = ref({
  open: false,
  imageUrl: '',
  caption: ''
})

const openCertImage = (cert) => {
  if (!cert.image_url) return
  lightboxState.value = {
    open: true,
    imageUrl: cert.image_url,
    caption: `${cert.title}${cert.issuer ? ` — ${cert.issuer}` : ''}`
  }
}

// Daftar penerbit unik untuk filter interaktif
const issuers = computed(() => {
  const unique = new Set(
    props.certifications
      .map((c) => c.issuer?.trim())
      .filter(Boolean)
  )
  return Array.from(unique)
})

const filteredCertifications = computed(() => {
  if (selectedIssuer.value === 'ALL') return props.certifications
  return props.certifications.filter(
    (c) => c.issuer?.trim() === selectedIssuer.value
  )
})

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

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })
}

const getValidityBadge = (expiryDate) => {
  if (!expiryDate) {
    return { label: 'Seumur Hidup', active: true }
  }
  const exp = new Date(expiryDate)
  if (Number.isNaN(exp.getTime())) {
    return { label: 'Terverifikasi', active: true }
  }
  const isStillValid = exp >= new Date()
  return isStillValid
    ? { label: 'Aktif', active: true }
    : { label: 'Berakhir', active: false }
}
</script>

<template>
  <section
    v-if="certifications.length"
    id="certifications"
    class="relative isolate overflow-hidden bg-slate-950 text-white py-14 sm:py-20 border-b border-slate-800/80"
  >
    <!-- Ambient Glow -->
    <div
      aria-hidden="true"
      class="pointer-events-none absolute top-16 left-1/4 -z-10 h-72 w-72 rounded-full bg-amber-500/10 blur-3xl"
    ></div>
    <div
      aria-hidden="true"
      class="pointer-events-none bottom-10 right-1/4 -z-10 absolute h-72 w-72 rounded-full bg-sky-500/10 blur-3xl"
    ></div>

    <div class="max-w-6xl mx-auto px-4 sm:px-6">
      <!-- Header & Filter Penerbit -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9">
        <div>
          <span class="inline-block font-mono text-xs uppercase tracking-widest text-amber-400 mb-1.5">
            // 04. Lisensi &amp; Kredensial
          </span>
          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
            Sertifikasi
          </h2>
        </div>

        <!-- Filter Pill berdasarkan Issuer (muncul jika lebih dari 1 penerbit) -->
        <div
          v-if="issuers.length > 1"
          class="flex flex-wrap items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-xl border border-slate-800"
        >
          <button
            type="button"
            :class="[
              'px-3 py-1 rounded-lg text-xs font-medium transition-all',
              selectedIssuer === 'ALL'
                ? 'bg-slate-800 text-amber-300 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            ]"
            @click="selectedIssuer = 'ALL'"
          >
            Semua ({{ certifications.length }})
          </button>

          <button
            v-for="issuer in issuers"
            :key="issuer"
            type="button"
            :class="[
              'px-3 py-1 rounded-lg text-xs font-medium transition-all',
              selectedIssuer === issuer
                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                : 'text-slate-400 hover:text-slate-200'
            ]"
            @click="selectedIssuer = issuer"
          >
            {{ issuer }}
          </button>
        </div>

        <div
          v-else
          class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-slate-400 self-start md:self-auto"
        >
          <span class="h-1.5 w-1.5 rounded-full bg-amber-400"></span>
          <span>{{ certifications.length }} Kredensial</span>
        </div>
      </div>

      <!-- Grid Kartu Sertifikat Holografik -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <article
          v-for="(cert, idx) in filteredCertifications"
          :key="cert.id"
          class="group relative rounded-2xl bg-slate-900/75 backdrop-blur-sm border border-slate-800 hover:border-amber-500/50 overflow-hidden shadow-xl transition-all duration-300 hover:-translate-y-1 flex flex-col"
          @mousemove="handleCardMove($event, cert.id)"
          @mouseleave="handleCardLeave"
        >
          <!-- Efek Spotlight Kursor Lokal per Kartu -->
          <div
            aria-hidden="true"
            class="pointer-events-none absolute inset-0 transition-opacity duration-300"
            :style="{
              opacity: hoveredId === cert.id ? 1 : 0,
              background: `radial-gradient(320px circle at ${cardMouse.x}px ${cardMouse.y}px, rgba(251, 191, 36, 0.12), transparent 70%)`
            }"
          ></div>

          <!-- Area Pratinjau Gambar Sertifikat -->
          <button
            v-if="cert.image_url"
            type="button"
            class="relative aspect-[16/10] w-full bg-slate-950 overflow-hidden text-left border-b border-slate-800/80 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-amber-400"
            @click="openCertImage(cert)"
          >
            <img
              :src="cert.image_url"
              :alt="cert.title"
              loading="lazy"
              class="w-full h-full object-cover opacity-90 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent"></div>

            <!-- Nomor Kredensial -->
            <span class="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-slate-950/80 backdrop-blur border border-slate-800 font-mono text-[10px] text-slate-300">
              CERT #{{ String(idx + 1).padStart(2, '0') }}
            </span>

            <!-- Overlay Hint Zoom -->
            <span class="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950/85 backdrop-blur border border-slate-700/80 text-[11px] font-medium text-amber-300 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
              </svg>
              <span>Perbesar</span>
            </span>
          </button>

          <!-- Fallback Header Dekoratif jika Tidak Ada Gambar -->
          <div
            v-else
            class="relative aspect-[16/7] w-full bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border-b border-slate-800/80 px-5 flex items-center justify-between"
          >
            <div class="flex items-center gap-3">
              <div class="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.75">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
              </div>
              <span class="font-mono text-xs text-slate-500">
                CREDENTIAL #{{ String(idx + 1).padStart(2, '0') }}
              </span>
            </div>
          </div>

          <!-- Konten Detail Sertifikat -->
          <div class="relative p-5 flex-1 flex flex-col justify-between gap-4">
            <div class="space-y-2">
              <!-- Bar Penerbit & Status Berlaku -->
              <div class="flex items-center justify-between gap-2">
                <span
                  v-if="cert.issuer"
                  class="text-xs font-semibold text-amber-400 truncate"
                >
                  {{ cert.issuer }}
                </span>
                <span v-else class="text-xs font-mono text-slate-500">Sertifikat</span>

                <span
                  :class="[
                    'shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono border',
                    getValidityBadge(cert.expiry_date).active
                      ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                  ]"
                >
                  <span
                    :class="[
                      'h-1.5 w-1.5 rounded-full',
                      getValidityBadge(cert.expiry_date).active ? 'bg-emerald-400' : 'bg-slate-500'
                    ]"
                  ></span>
                  {{ getValidityBadge(cert.expiry_date).label }}
                </span>
              </div>

              <!-- Judul Sertifikat -->
              <h3 class="font-bold text-base sm:text-lg text-white leading-snug group-hover:text-amber-200 transition-colors">
                {{ cert.title }}
              </h3>

              <!-- Tanggal Terbit & Kadaluarsa -->
              <p v-if="cert.issue_date" class="text-xs font-mono text-slate-400 pt-0.5">
                Terbit: {{ formatDate(cert.issue_date) }}
                <span v-if="cert.expiry_date" class="text-slate-500">
                  &bull; s/d {{ formatDate(cert.expiry_date) }}
                </span>
              </p>
            </div>

            <!-- Footer Aksi -->
            <div class="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-3">
              <a
                v-if="cert.credential_url"
                :href="cert.credential_url"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300 transition-colors"
              >
                <span>Verifikasi Kredensial</span>
                <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
              <span v-else class="text-[11px] font-mono text-slate-500">
                Dokumen Terlampir
              </span>

              <button
                v-if="cert.image_url"
                type="button"
                class="text-xs font-mono text-slate-400 hover:text-white transition-colors"
                @click="openCertImage(cert)"
              >
                [Lihat Foto]
              </button>
            </div>
          </div>
        </article>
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