<script setup>
import { ref, onMounted } from 'vue'
import { useCrud } from '@/composables/useCrud'

const { loading, saving, error, fetchSingle, upsertSingle } = useCrud('contact')

const form = ref({
  email: '',
  whatsapp: '',
  address: ''
})
const notice = ref('')

onMounted(async () => {
  const data = await fetchSingle(1)
  if (data) {
    form.value = {
      email: data.email || '',
      whatsapp: data.whatsapp || '',
      address: data.address || ''
    }
  }
})

const save = async () => {
  notice.value = ''
  try {
    await upsertSingle(form.value, 1)
    notice.value = 'Informasi kontak berhasil disimpan.'
  } catch {
    // Error tampil via state error
  }
}
</script>

<template>
  <div class="max-w-2xl bg-white p-6 rounded-xl border border-slate-200 space-y-6">
    <div>
      <h1 class="text-xl font-bold text-slate-900">Kelola Kontak</h1>
      <p class="text-sm text-slate-500">Email, nomor WhatsApp, dan alamat yang ditampilkan di publik.</p>
    </div>

    <div v-if="loading" class="text-sm text-slate-500">Memuat data...</div>

    <form v-else class="space-y-4" @submit.prevent="save">
      <div>
        <label class="block text-sm font-medium text-slate-700">Email</label>
        <input
          v-model="form.email"
          type="email"
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-slate-700">Nomor WhatsApp</label>
        <input
          v-model="form.whatsapp"
          type="text"
          placeholder="Contoh: 6281234567890"
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div>
        <label class="block text-sm font-medium text-slate-700">Alamat</label>
        <textarea
          v-model="form.address"
          rows="3"
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        ></textarea>
      </div>

      <p v-if="notice" class="text-sm font-medium text-emerald-700">{{ notice }}</p>
      <p v-if="error" class="text-sm font-medium text-red-600">{{ error }}</p>

      <button
        type="submit"
        :disabled="saving"
        class="px-5 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
      >
        {{ saving ? 'Menyimpan...' : 'Simpan Kontak' }}
      </button>
    </form>
  </div>
</template>