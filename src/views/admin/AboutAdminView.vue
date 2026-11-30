<script setup>
import { ref, onMounted } from 'vue'
import { useCrud } from '@/composables/useCrud'
import FileUpload from '@/components/admin/FileUpload.vue'

const { loading, saving, error, fetchSingle, upsertSingle } = useCrud('about')

const form = ref({
  title: '',
  biography: '',
  photo_url: '',
  location: '',
  cv_url: ''
})
const notice = ref('')

onMounted(async () => {
  const data = await fetchSingle(1)
  if (data) {
    form.value = {
      title: data.title || '',
      biography: data.biography || '',
      photo_url: data.photo_url || '',
      location: data.location || '',
      cv_url: data.cv_url || ''
    }
  }
})

const save = async () => {
  notice.value = ''
  try {
    await upsertSingle(form.value, 1)
    notice.value = 'Data Biografi berhasil disimpan.'
  } catch {
    // Error tampil via state error
  }
}
</script>

<template>
  <div class="max-w-2xl bg-white p-6 rounded-xl border border-slate-200 space-y-6">
    <div>
      <h1 class="text-xl font-bold text-slate-900">Kelola Biografi (About)</h1>
      <p class="text-sm text-slate-500">Informasi profil singkat, foto, lokasi, dan file CV.</p>
    </div>

    <div v-if="loading" class="text-sm text-slate-500">Memuat data...</div>

    <form v-else class="space-y-4" @submit.prevent="save">
      <div>
        <label class="block text-sm font-medium text-slate-700">Judul Section</label>
        <input
          v-model="form.title"
          type="text"
          placeholder="Biografi"
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-slate-700">Lokasi</label>
        <input
          v-model="form.location"
          type="text"
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-slate-700">Cerita Biografi</label>
        <textarea
          v-model="form.biography"
          rows="6"
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        ></textarea>
      </div>

      <FileUpload
        v-model="form.photo_url"
        folder="about"
        file-type="image"
        label="Foto Profil"
      />

      <FileUpload
        v-model="form.cv_url"
        folder="cv"
        file-type="pdf"
        label="File CV (PDF)"
      />

      <p v-if="notice" class="text-sm font-medium text-emerald-700">{{ notice }}</p>
      <p v-if="error" class="text-sm font-medium text-red-600">{{ error }}</p>

      <button
        type="submit"
        :disabled="saving"
        class="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
      >
        {{ saving ? 'Menyimpan...' : 'Simpan Biografi' }}
      </button>
    </form>
  </div>
</template>