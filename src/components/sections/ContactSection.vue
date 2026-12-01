<script setup>
import { ref, computed } from 'vue'
import { supabase } from '@/lib/supabase'

const props = defineProps({
  contact: { type: Object, default: null },
  socialLinks: { type: Array, default: () => [] }
})

const emptyForm = () => ({ name: '', email: '', message: '' })

const form = ref(emptyForm())
const honeypot = ref('') // kolom jebakan untuk bot sederhana
const sending = ref(false)
const successMsg = ref('')
const errorMsg = ref('')
const copiedKey = ref('')

const whatsappHref = computed(() => {
  let digits = props.contact?.whatsapp?.replace(/\D/g, '') || ''
  if (digits.startsWith('0')) digits = `62${digits.slice(1)}`
  return digits ? `https://wa.me/${digits}` : ''
})

const channels = computed(() =>
  [
    { key: 'whatsapp', label: 'WhatsApp', value: props.contact?.whatsapp, href: whatsappHref.value },
    { key: 'email', label: 'Email', value: props.contact?.email, href: `mailto:${props.contact?.email}` },
    { key: 'address', label: 'Lokasi', value: props.contact?.address, href: '' }
  ].filter((c) => c.value)
)

const copyText = async (key, value) => {
  try {
    await navigator.clipboard.writeText(value)
    copiedKey.value = key
    setTimeout(() => (copiedKey.value = ''), 2000)
  } catch {
    // Abaikan jika clipboard dibatasi browser
  }
}

const topics = [
  { label: 'Diskusi Proyek', text: 'Halo, saya tertarik untuk mendiskusikan pembuatan proyek bersama Anda.' },
  { label: 'Peluang Kerja', text: 'Halo, kami ingin mengajak Anda berdiskusi mengenai peluang kerja/kolaborasi.' },
  { label: 'Bertanya', text: 'Halo, saya baru saja melihat portofolio Anda dan ingin bertanya mengenai...' }
]

const applyTopic = (topic) => {
  if (!form.value.message.trim()) form.value.message = topic.text
}

const submitMessage = async () => {
  successMsg.value = ''
  errorMsg.value = ''
  if (honeypot.value) return
  sending.value = true

  try {
    // Jangan tambahkan .select(), pengunjung tidak memiliki izin baca tabel messages
    const { error } = await supabase.from('messages').insert({
      name: form.value.name.trim(),
      email: form.value.email.trim(),
      message: form.value.message.trim()
    })
    if (error) throw error

    successMsg.value = 'Pesan berhasil terkirim. Terima kasih!'
    form.value = emptyForm()
  } catch (err) {
    console.error(err)
    errorMsg.value = 'Gagal mengirim pesan. Silakan coba lagi.'
  } finally {
    sending.value = false
  }
}
</script>

<template>
  <section
    id="contact"
    class="font-body border-t border-[#33262A] bg-[#120C0C] pt-14 text-[#EDE3DC] sm:pt-20"
  >
    <div class="mx-auto max-w-6xl px-4 sm:px-6">
      <div class="border border-[#33262A]">
        <!-- Baris judul -->
        <div class="flex items-center justify-between gap-4 border-b border-[#33262A] px-5 py-4 text-xs uppercase tracking-[0.2em]">
          <span>Kontak <span aria-hidden="true" class="text-[#D2B29B]">✦</span></span>
          <span class="text-[#EDE3DC]/50">07</span>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12">
          <!-- Ajakan & kanal kontak -->
          <div class="min-w-0 border-b border-[#33262A] lg:col-span-5 lg:border-b-0 lg:border-r">
            <div class="bg-[radial-gradient(circle_at_20%_20%,#4A141B,transparent_75%)] p-6 sm:p-8">
              <h2 class="font-display text-5xl font-medium uppercase leading-none text-[#D2B29B] sm:text-6xl">
                Mari Buat Sesuatu
              </h2>
              <p aria-hidden="true" class="font-script text-7xl leading-none text-[#B4535F]">Luar Biasa</p>
            </div>

            <ul class="divide-y divide-[#33262A] border-t border-[#33262A]">
              <li v-for="c in channels" :key="c.key" class="flex items-center justify-between gap-3 px-6 py-4">
                <div class="min-w-0">
                  <p class="text-[11px] uppercase tracking-[0.2em] text-[#EDE3DC]/50">{{ c.label }}</p>
                  <a
                    v-if="c.href"
                    :href="c.href"
                    :target="c.key === 'whatsapp' ? '_blank' : undefined"
                    rel="noopener noreferrer"
                    class="mt-1 block break-words text-sm hover:text-[#D2B29B]"
                  >
                    {{ c.value }}
                  </a>
                  <p v-else class="mt-1 whitespace-pre-line text-sm">{{ c.value }}</p>
                </div>
                <button type="button" class="shrink-0 text-[11px] uppercase tracking-wider text-[#D2B29B]" @click="copyText(c.key, c.value)">
                  {{ copiedKey === c.key ? 'Tersalin!' : 'Salin' }}
                </button>
              </li>
            </ul>

            <div v-if="socialLinks.length" class="flex flex-wrap gap-2 border-t border-[#33262A] p-6">
              <a
                v-for="soc in socialLinks"
                :key="soc.id"
                :href="soc.url"
                target="_blank"
                rel="noopener noreferrer"
                class="rounded-full border border-[#D2B29B]/60 px-4 py-2 text-xs uppercase tracking-wider transition-colors hover:bg-[#D2B29B] hover:text-[#120C0C]"
              >
                {{ soc.platform }} ↗
              </a>
            </div>
          </div>

          <!-- Form pesan -->
          <form class="min-w-0 space-y-6 p-6 sm:p-8 lg:col-span-7" @submit.prevent="submitMessage">
            <h3 class="text-lg uppercase tracking-wide">Kirim pesan langsung</h3>

            <div class="flex flex-wrap gap-2">
              <button
                v-for="topic in topics"
                :key="topic.label"
                type="button"
                class="bg-[#1C1214] px-3 py-2 text-[11px] uppercase tracking-wider transition-colors hover:bg-[#4A141B]"
                @click="applyTopic(topic)"
              >
                + {{ topic.label }}
              </button>
            </div>

            <div class="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <label class="block">
                <span class="text-[11px] uppercase tracking-[0.2em] text-[#EDE3DC]/50">Nama *</span>
                <input v-model="form.name" type="text" required autocomplete="name" class="field" />
              </label>
              <label class="block">
                <span class="text-[11px] uppercase tracking-[0.2em] text-[#EDE3DC]/50">Email *</span>
                <input v-model="form.email" type="email" required autocomplete="email" class="field" />
              </label>
            </div>

            <label class="block">
              <span class="flex justify-between text-[11px] uppercase tracking-[0.2em] text-[#EDE3DC]/50">
                <span>Pesan *</span>
                <span>{{ form.message.length }} / 1000</span>
              </span>
              <textarea v-model="form.message" rows="5" maxlength="1000" required class="field resize-y"></textarea>
            </label>

            <input v-model="honeypot" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true" class="hidden" />

            <p v-if="successMsg" role="status" class="border border-[#D2B29B]/60 p-3 text-sm text-[#D2B29B]">{{ successMsg }}</p>
            <p v-if="errorMsg" role="alert" class="border border-[#B4535F] p-3 text-sm text-[#E79AA4]">{{ errorMsg }}</p>

            <button
              type="submit"
              :disabled="sending"
              class="rounded-full bg-[#D2B29B] px-6 py-3 text-xs font-medium uppercase tracking-wider text-[#120C0C] transition hover:bg-[#EDE3DC] disabled:opacity-50"
            >
              {{ sending ? 'Mengirim...' : 'Kirim Pesan ✦' }}
            </button>
          </form>
        </div>
      </div>
    </div>

    <p class="mt-14 bg-[#4A141B] px-4 py-4 text-center text-xs uppercase tracking-[0.3em]">
      Terima kasih sudah berkunjung ✦
    </p>
  </section>
</template>

<style scoped>
.font-display { font-family: 'Imbue', serif; }
.font-script { font-family: 'Pinyon Script', cursive; }
.font-body { font-family: 'Inter', sans-serif; }

.field {
  display: block;
  width: 100%;
  margin-top: 0.25rem;
  padding: 0.6rem 0;
  background: transparent;
  border-bottom: 1px solid #5a4348;
  font-size: 0.875rem;
  outline: none;
}
.field:focus { border-bottom-color: #d2b29b; }
</style>