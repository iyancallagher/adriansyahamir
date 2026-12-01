<script setup>
import { ref, computed } from 'vue'
import Lightbox from '@/components/ui/Lightbox.vue'

const props = defineProps({
  certifications: { type: Array, default: () => [] }
})

const selectedIssuer = ref('ALL')
const lightbox = ref({ open: false, imageUrl: '', caption: '' })

const openImage = (cert) => {
  lightbox.value = {
    open: true,
    imageUrl: cert.image_url,
    caption: [cert.title, cert.issuer].filter(Boolean).join(' — ')
  }
}

const issuers = computed(() => [
  ...new Set(props.certifications.map((c) => c.issuer?.trim()).filter(Boolean))
])

const filtered = computed(() =>
  selectedIssuer.value === 'ALL'
    ? props.certifications
    : props.certifications.filter((c) => c.issuer?.trim() === selectedIssuer.value)
)

const formatDate = (value) => {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString('id-ID', { month: 'short', year: 'numeric' })
}

const status = (expiry) => {
  if (!expiry) return 'Tanpa masa berlaku'
  // Masih berlaku sampai akhir hari kedaluwarsa
  return new Date(`${expiry.slice(0, 10)}T23:59:59`) >= new Date() ? 'Aktif' : 'Berakhir'
}
</script>

<template>
  <section
    v-if="certifications.length"
    id="certifications"
    class="font-body border-t border-[#33262A] bg-[#120C0C] py-14 text-[#EDE3DC] sm:py-20"
  >
    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <div class="border border-[#33262A]">
        <!-- Baris judul -->
        <div class="flex items-center justify-between gap-4 border-b border-[#33262A] px-5 py-4 text-xs uppercase tracking-[0.2em]">
          <span>Lisensi &amp; Kredensial <span aria-hidden="true" class="text-[#D2B29B]">✦</span></span>
          <span class="text-[#EDE3DC]/50">04</span>
        </div>

        <!-- Judul besar & filter -->
        <div class="flex flex-col gap-5 border-b border-[#33262A] bg-[radial-gradient(circle_at_85%_0%,#4A141B,transparent_65%)] p-6 sm:p-8 lg:flex-row lg:items-end lg:justify-between">
          <h2 class="font-display text-6xl font-medium uppercase leading-none text-[#D2B29B] sm:text-7xl">
            Sertifikasi
          </h2>
          <div v-if="issuers.length > 1" class="flex flex-wrap gap-2">
            <button
              v-for="issuer in ['ALL', ...issuers]"
              :key="issuer"
              type="button"
              :aria-pressed="selectedIssuer === issuer"
              :class="selectedIssuer === issuer ? 'bg-[#D2B29B] text-[#120C0C]' : 'hover:bg-[#D2B29B]/10'"
              class="rounded-full border border-[#D2B29B]/60 px-4 py-2 text-xs uppercase tracking-wider transition-colors"
              @click="selectedIssuer = issuer"
            >
              {{ issuer === 'ALL' ? `Semua (${certifications.length})` : issuer }}
            </button>
          </div>
        </div>

        <!-- Grid sertifikat; -mb-px dan -mr-px agar garis tidak dobel -->
        <div class="overflow-hidden">
          <div class="-mb-px -mr-px grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            <article
              v-for="(cert, i) in filtered"
              :key="cert.id"
              class="flex min-w-0 flex-col gap-4 border-b border-r border-[#33262A] p-5 transition-colors hover:bg-[#2A0D11]/60"
            >
              <div class="flex gap-4">
                <span class="font-display text-4xl leading-none text-[#D2B29B]">
                  {{ String(i + 1).padStart(2, '0') }}
                </span>
                <div class="min-w-0">
                  <h3 class="text-sm uppercase leading-snug tracking-wide">{{ cert.title }}</h3>
                  <p v-if="cert.issuer" class="mt-1 text-xs text-[#EDE3DC]/60">{{ cert.issuer }}</p>
                </div>
              </div>

              <button
                v-if="cert.image_url"
                type="button"
                :aria-label="`Perbesar sertifikat ${cert.title}`"
                class="group border border-[#33262A] bg-[#2A0D11] p-2"
                @click="openImage(cert)"
              >
                <img
                  :src="cert.image_url"
                  :alt="cert.title"
                  loading="lazy"
                  class="aspect-[16/11] w-full object-contain grayscale-[60%] transition duration-500 group-hover:grayscale-0"
                />
              </button>

              <div class="mt-auto space-y-3">
                <p class="text-[11px] uppercase tracking-wider text-[#EDE3DC]/50">
                  <template v-if="cert.issue_date">{{ formatDate(cert.issue_date) }}</template>
                  <template v-if="cert.expiry_date"> – {{ formatDate(cert.expiry_date) }}</template>
                </p>
                <div class="flex flex-wrap items-center justify-between gap-2 text-[11px] uppercase tracking-wider">
                  <span
                    :class="status(cert.expiry_date) === 'Berakhir' ? 'border-[#33262A] text-[#EDE3DC]/50' : 'border-[#D2B29B]/60 text-[#D2B29B]'"
                    class="border px-3 py-1"
                  >
                    {{ status(cert.expiry_date) }}
                  </span>
                  <a
                    v-if="cert.credential_url"
                    :href="cert.credential_url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="underline underline-offset-4 hover:text-[#D2B29B]"
                  >
                    Verifikasi →
                  </a>
                </div>
              </div>
            </article>
          </div>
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