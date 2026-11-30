<script setup>
import { ref, computed } from 'vue'
import { supabase } from '@/lib/supabase'

const props = defineProps({
  contact: { type: Object, default: null },
  socialLinks: { type: Array, default: () => [] }
})

const form = ref({
  name: '',
  email: '',
  message: ''
})

const sending = ref(false)
const successMsg = ref('')
const errorMsg = ref('')
const copiedKey = ref('') // 'email' | 'whatsapp' | 'address'
const selectedTopic = ref('')

// Spotlight kursor pada kartu form
const formMouse = ref({ x: 0, y: 0 })
const isFormHovered = ref(false)

const handleFormMove = (e) => {
  const rect = e.currentTarget.getBoundingClientRect()
  formMouse.value = {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  }
}

const whatsappHref = computed(() => {
  if (!props.contact?.whatsapp) return ''
  const digits = props.contact.whatsapp.replace(/\D/g, '')
  return digits ? `https://wa.me/${digits}` : ''
})

const hasAnyContactInfo = computed(() => {
  return Boolean(
    props.contact?.email ||
    props.contact?.whatsapp ||
    props.contact?.address ||
    props.socialLinks.length
  )
})

const copyText = async (key, value) => {
  if (!value) return
  try {
    await navigator.clipboard.writeText(value)
    copiedKey.value = key
    setTimeout(() => {
      if (copiedKey.value === key) copiedKey.value = ''
    }, 2000)
  } catch {
    // Abaikan jika clipboard dibatasi browser
  }
}

// Topik cepat untuk mempermudah pengunjung memulai pesan
const quickTopics = [
  {
    label: 'Diskusi Proyek',
    template: 'Halo, saya tertarik untuk mendiskusikan pembuatan proyek bersama Anda.'
  },
  {
    label: 'Peluang Kerja',
    template: 'Halo, kami ingin mengajak Anda berdiskusi mengenai peluang kerja/kolaborasi.'
  },
  {
    label: 'Sapa & Bertanya',
    template: 'Halo, saya baru saja melihat portofolio Anda dan ingin bertanya mengenai...'
  }
]

const applyQuickTopic = (topic) => {
  selectedTopic.value = topic.label
  if (!form.value.message.trim()) {
    form.value.message = topic.template
  }
}

const getPlatformKey = (platform = '') => {
  const lower = platform.toLowerCase()
  if (lower.includes('github')) return 'github'
  if (lower.includes('linkedin')) return 'linkedin'
  if (lower.includes('instagram')) return 'instagram'
  if (lower.includes('twitter') || lower === 'x' || lower.includes('x.com')) return 'x'
  if (lower.includes('youtube')) return 'youtube'
  if (lower.includes('tiktok')) return 'tiktok'
  return 'default'
}

const submitMessage = async () => {
  successMsg.value = ''
  errorMsg.value = ''
  sending.value = true

  try {
    // Jangan tambahkan .select(), pengunjung tidak memiliki izin baca tabel messages
    const { error } = await supabase.from('messages').insert({
      name: form.value.name.trim(),
      email: form.value.email.trim(),
      message: form.value.message.trim()
    })

    if (error) throw error

    successMsg.value = 'Pesan Anda berhasil terkirim. Saya akan segera membalasnya!'
    form.value = { name: '', email: '', message: '' }
    selectedTopic.value = ''
  } catch (err) {
    errorMsg.value = err.message || 'Gagal mengirim pesan. Silakan coba lagi.'
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <section
    id="contact"
    class="relative isolate overflow-hidden bg-slate-950 text-white py-14 sm:py-20"
  >
    <!-- Ambient Glow -->
    <div
      aria-hidden="true"
      class="pointer-events-none absolute top-12 left-1/4 -z-10 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl"
    ></div>
    <div
      aria-hidden="true"
      class="pointer-events-none bottom-0 right-1/4 -z-10 absolute h-80 w-80 rounded-full bg-sky-500/12 blur-3xl"
    ></div>

    <div class="max-w-6xl mx-auto px-4 sm:px-6">
      <!-- Header Section -->
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
        <div>
          <span class="inline-block font-mono text-xs uppercase tracking-widest text-emerald-400 mb-1.5">
            // 07. Komunikasi &amp; Tautan
          </span>
          <h2 class="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white">
            Kontak
          </h2>
        </div>

        <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 self-start sm:self-auto">
          <span class="relative flex h-2 w-2">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span class="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span>Respons Cepat &amp; Terbuka</span>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
        <!-- Kolom Kiri: Kanal Kontak Langsung & Media Sosial -->
        <div
          v-if="hasAnyContactInfo"
          class="lg:col-span-5 flex flex-col justify-between gap-5"
        >
          <div class="space-y-3.5">
            <!-- Kartu WhatsApp (Aksi Utama) -->
            <div
              v-if="contact?.whatsapp"
              class="rounded-2xl bg-gradient-to-br from-emerald-950/70 via-slate-900/90 to-slate-900 border border-emerald-500/30 p-5 shadow-xl space-y-4"
            >
              <div class="flex items-start justify-between gap-3">
                <div class="flex items-center gap-3">
                  <div class="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </div>
                  <div>
                    <p class="text-[11px] font-mono uppercase tracking-wider text-emerald-400">WhatsApp Langsung</p>
                    <p class="text-sm sm:text-base font-semibold text-white mt-0.5">{{ contact.whatsapp }}</p>
                  </div>
                </div>

                <button
                  type="button"
                  title="Salin nomor WhatsApp"
                  class="px-2.5 py-1 rounded-lg bg-slate-900/90 border border-slate-700/80 text-[11px] font-mono text-slate-300 hover:border-emerald-500/50 hover:text-emerald-300 transition-colors"
                  @click="copyText('whatsapp', contact.whatsapp)"
                >
                  {{ copiedKey === 'whatsapp' ? 'Tersalin!' : 'Salin' }}
                </button>
              </div>

              <a
                :href="whatsappHref"
                target="_blank"
                rel="noopener noreferrer"
                class="group w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-semibold text-sm hover:bg-emerald-400 transition-all duration-200 shadow-lg shadow-emerald-500/15"
              >
                <span>Mulai Chat WhatsApp</span>
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </a>
            </div>

            <!-- Kartu Email -->
            <div
              v-if="contact?.email"
              class="rounded-2xl bg-slate-900/75 border border-slate-800 hover:border-sky-500/40 p-4 transition-colors flex items-center justify-between gap-3"
            >
              <a
                :href="`mailto:${contact.email}`"
                class="flex items-center gap-3 min-w-0 group"
              >
                <div class="p-2.5 rounded-xl bg-sky-500/10 border border-sky-500/25 text-sky-400 shrink-0">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <div class="min-w-0">
                  <p class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Email</p>
                  <p class="text-sm font-medium text-slate-100 group-hover:text-sky-300 truncate transition-colors">
                    {{ contact.email }}
                  </p>
                </div>
              </a>

              <button
                type="button"
                title="Salin alamat email"
                class="shrink-0 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 hover:border-sky-500/50 hover:text-sky-300 transition-colors"
                @click="copyText('email', contact.email)"
              >
                {{ copiedKey === 'email' ? 'Tersalin!' : 'Salin' }}
              </button>
            </div>

            <!-- Kartu Alamat -->
            <div
              v-if="contact?.address"
              class="rounded-2xl bg-slate-900/75 border border-slate-800 p-4 flex items-start justify-between gap-3"
            >
              <div class="flex items-start gap-3 min-w-0">
                <div class="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/25 text-indigo-400 shrink-0 mt-0.5">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div class="min-w-0">
                  <p class="text-[11px] font-mono uppercase tracking-wider text-slate-400">Lokasi / Alamat</p>
                  <p class="text-sm text-slate-200 leading-relaxed whitespace-pre-line mt-0.5">
                    {{ contact.address }}
                  </p>
                </div>
              </div>

              <button
                type="button"
                title="Salin alamat"
                class="shrink-0 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 hover:border-indigo-500/50 hover:text-indigo-300 transition-colors"
                @click="copyText('address', contact.address)"
              >
                {{ copiedKey === 'address' ? 'Tersalin!' : 'Salin' }}
              </button>
            </div>
          </div>

          <!-- Kartu Media Sosial -->
          <div
            v-if="socialLinks.length"
            class="rounded-2xl bg-slate-900/75 border border-slate-800 p-5 space-y-3"
          >
            <div class="flex items-center justify-between">
              <p class="text-xs font-mono uppercase tracking-wider text-slate-400">
                Jejaring &amp; Media Sosial
              </p>
              <span class="text-[11px] font-mono text-slate-500">{{ socialLinks.length }} tautan</span>
            </div>

            <div class="grid grid-cols-2 gap-2.5">
              <a
                v-for="soc in socialLinks"
                :key="soc.id"
                :href="soc.url"
                target="_blank"
                rel="noopener noreferrer"
                class="group flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-slate-950/85 border border-slate-800 hover:border-sky-500/50 hover:bg-slate-900 text-sm text-slate-200 hover:text-white transition-all"
              >
                <div class="flex items-center gap-2 min-w-0">
                  <!-- GitHub -->
                  <svg v-if="getPlatformKey(soc.platform) === 'github'" class="h-4 w-4 text-slate-400 group-hover:text-white shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path fill-rule="evenodd" clip-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
                  </svg>
                  <!-- LinkedIn -->
                  <svg v-else-if="getPlatformKey(soc.platform) === 'linkedin'" class="h-4 w-4 text-sky-400 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
                  </svg>
                  <!-- Instagram -->
                  <svg v-else-if="getPlatformKey(soc.platform) === 'instagram'" class="h-4 w-4 text-pink-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <!-- X / Twitter -->
                  <svg v-else-if="getPlatformKey(soc.platform) === 'x'" class="h-4 w-4 text-slate-300 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                  <!-- YouTube -->
                  <svg v-else-if="getPlatformKey(soc.platform) === 'youtube'" class="h-4 w-4 text-rose-500 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                  </svg>
                  <!-- Default Link -->
                  <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-sky-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>

                  <span class="font-medium truncate">{{ soc.platform }}</span>
                </div>

                <span class="text-xs text-slate-500 group-hover:text-sky-400 transition-colors">&nearr;</span>
              </a>
            </div>
          </div>
        </div>

        <!-- Kolom Kanan: Form Kirim Pesan Interaktif -->
        <div :class="hasAnyContactInfo ? 'lg:col-span-7' : 'lg:col-span-12'">
          <form
            class="relative rounded-2xl bg-slate-900/80 backdrop-blur-md border border-slate-800 p-6 sm:p-7 shadow-2xl space-y-5 overflow-hidden h-full flex flex-col justify-between"
            @mousemove="handleFormMove"
            @mouseenter="isFormHovered = true"
            @mouseleave="isFormHovered = false"
            @submit.prevent="submitMessage"
          >
            <!-- Spotlight Kursor Lokal -->
            <div
              aria-hidden="true"
              class="pointer-events-none absolute inset-0 transition-opacity duration-300"
              :style="{
                opacity: isFormHovered ? 1 : 0,
                background: `radial-gradient(420px circle at ${formMouse.x}px ${formMouse.y}px, rgba(56, 189, 248, 0.1), transparent 70%)`
              }"
            ></div>

            <div class="relative space-y-5">
              <!-- Header Form + Quick Topic Chips -->
              <div class="space-y-3 pb-4 border-b border-slate-800/80">
                <div class="flex items-center justify-between">
                  <h3 class="font-bold text-lg text-white">Kirim Pesan Langsung</h3>
                  <span class="font-mono text-[11px] text-slate-500">MSG // DIRECT</span>
                </div>

                <!-- Pilihan Topik Cepat -->
                <div class="flex flex-wrap items-center gap-1.5">
                  <span class="text-[11px] font-mono text-slate-400 mr-1">Topik cepat:</span>
                  <button
                    v-for="topic in quickTopics"
                    :key="topic.label"
                    type="button"
                    :class="[
                      'px-2.5 py-1 rounded-lg text-xs border transition-colors',
                      selectedTopic === topic.label
                        ? 'bg-sky-500/15 border-sky-500/40 text-sky-300'
                        : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    ]"
                    @click="applyQuickTopic(topic)"
                  >
                    + {{ topic.label }}
                  </button>
                </div>
              </div>

              <!-- Input Nama & Email Sejajar di Desktop -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="msg-name" class="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                    Nama Lengkap *
                  </label>
                  <input
                    id="msg-name"
                    v-model="form.name"
                    type="text"
                    required
                    placeholder="Masukkan nama Anda"
                    class="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-all"
                  />
                </div>

                <div>
                  <label for="msg-email" class="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                    Alamat Email *
                  </label>
                  <input
                    id="msg-email"
                    v-model="form.email"
                    type="email"
                    required
                    placeholder="nama@email.com"
                    class="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-all"
                  />
                </div>
              </div>

              <!-- Textarea Pesan + Penghitung Karakter -->
              <div>
                <div class="flex items-center justify-between mb-1.5">
                  <label for="msg-body" class="block text-xs font-mono uppercase tracking-wider text-slate-400">
                    Isi Pesan *
                  </label>
                  <span class="font-mono text-[11px] text-slate-500">
                    {{ form.message.length }} / 1000
                  </span>
                </div>
                <textarea
                  id="msg-body"
                  v-model="form.message"
                  rows="4"
                  maxlength="1000"
                  required
                  placeholder="Tuliskan detail pesan, kebutuhan proyek, atau pertanyaan Anda..."
                  class="w-full rounded-xl border border-slate-800 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20 transition-all resize-y"
                ></textarea>
              </div>
            </div>

            <!-- Notifikasi & Tombol Kirim -->
            <div class="relative space-y-3 pt-1">
              <div
                v-if="successMsg"
                class="flex items-center gap-2.5 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-300"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{{ successMsg }}</span>
              </div>

              <div
                v-if="errorMsg"
                class="flex items-center gap-2.5 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-sm text-rose-300"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-rose-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{{ errorMsg }}</span>
              </div>

              <div class="flex flex-wrap items-center justify-between gap-3">
                <p class="text-xs text-slate-500">
                  Pesan tersimpan langsung ke kotak masuk admin.
                </p>

                <button
                  type="submit"
                  :disabled="sending"
                  class="group inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-slate-950 text-sm font-semibold shadow-lg shadow-sky-500/10 hover:bg-sky-50 disabled:opacity-50 transition-all duration-200 hover:-translate-y-0.5"
                >
                  <span>{{ sending ? 'Mengirim Pesan...' : 'Kirim Pesan' }}</span>
                  <svg
                    v-if="!sending"
                    xmlns="http://www.w3.org/2000/svg"
                    class="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    stroke-width="2"
                  >
                    <path stroke-linecap="round" stroke-linejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  </section>
</template>