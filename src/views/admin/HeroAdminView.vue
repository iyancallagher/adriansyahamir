<script setup>
import { ref, onMounted } from 'vue'
import { useCrud } from '@/composables/useCrud'
import FileUpload from '@/components/admin/FileUpload.vue'

const { loading, saving, error, fetchSingle, upsertSingle } = useCrud('hero')

const form = ref({
  name: '',
  headline: '',
  subheadline: '',
  background_url: '',
  button_text: '',
  button_link: ''
})
const notice = ref('')

onMounted(async () => {
  const data = await fetchSingle(1)
  if (data) {
    form.value = {
      name: data.name || '',
      headline: data.headline || '',
      subheadline: data.subheadline || '',
      background_url: data.background_url || '',
      button_text: data.button_text || '',
      button_link: data.button_link || ''
    }
  }
})

const save = async () => {
  notice.value = ''
  try {
    await upsertSingle(form.value, 1)
    notice.value = 'Data Hero berhasil disimpan.'
  } catch {
    // Error tampil via state error
  }
}
</script>

<template>
  <div class="max-w-2xl bg-white p-6 rounded-xl border border-slate-200 space-y-6">
    <div>
      <h1 class="text-xl font-bold text-slate-900">Kelola Hero</h1>
      <p class="text-sm text-slate-500">Bagian pembuka utama halaman portofolio.</p>
    </div>

    <div v-if="loading" class="text-sm text-slate-500">Memuat data...</div>

    <form v-else class="space-y-4" @submit.prevent="save">
      <div>
        <label class="block text-sm font-medium text-slate-700">Nama *</label>
        <input v-model="form.name" type="text" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>

      <div>
        <label class="block text-sm font-medium text-slate-700">Headline</label>
        <input v-model="form.headline" type="text" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>

      <div>
        <label class="block text-sm font-medium text-slate-700">Subheadline</label>
        <textarea v-model="form.subheadline" rows="3" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"></textarea>
      </div>

      <FileUpload v-model="form.background_url" folder="hero" file-type="image" label="Gambar Latar (Background)" />

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-slate-700">Teks Tombol CTA</label>
          <input v-model="form.button_text" type="text" placeholder="Contoh: Lihat Portofolio" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700">Link Tombol CTA</label>
          <input v-model="form.button_link" type="text" placeholder="Contoh: #projects" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
      </div>

      <p v-if="notice" class="text-sm font-medium text-emerald-700">{{ notice }}</p>
      <p v-if="error" class="text-sm font-medium text-red-600">{{ error }}</p>

      <button
        type="submit"
        :disabled="saving"
        class="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
      >
        {{ saving ? 'Menyimpan...' : 'Simpan Hero' }}
      </button>
    </form>
  </div>
</template>