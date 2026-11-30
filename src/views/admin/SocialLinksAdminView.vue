<script setup>
import { ref, onMounted } from 'vue'
import { useCrud } from '@/composables/useCrud'

const { items, loading, saving, error, fetchAll, createItem, updateItem, deleteItem } = useCrud('social_links')

const emptyForm = () => ({
  platform: '',
  url: '',
  sort_order: 0
})

const form = ref(emptyForm())
const editingId = ref(null)
const notice = ref('')

onMounted(() => fetchAll())

const startEdit = (item) => {
  editingId.value = item.id
  notice.value = ''
  form.value = {
    platform: item.platform || '',
    url: item.url || '',
    sort_order: item.sort_order ?? 0
  }
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const resetForm = () => {
  editingId.value = null
  form.value = emptyForm()
}

const handleSubmit = async () => {
  notice.value = ''
  const payload = {
    platform: form.value.platform.trim(),
    url: form.value.url.trim(),
    sort_order: Number(form.value.sort_order) || 0
  }

  try {
    if (editingId.value) {
      await updateItem(editingId.value, payload)
      notice.value = 'Tautan media sosial berhasil diperbarui.'
    } else {
      await createItem(payload)
      notice.value = 'Tautan media sosial berhasil ditambahkan.'
    }
    resetForm()
    await fetchAll()
  } catch {
    // Error otomatis ditangani oleh state error useCrud
  }
}

const handleDelete = async (item) => {
  if (!window.confirm(`Hapus tautan "${item.platform}"?`)) return
  notice.value = ''
  try {
    await deleteItem(item.id)
    if (editingId.value === item.id) resetForm()
    notice.value = 'Tautan media sosial berhasil dihapus.'
  } catch {
    // Error otomatis ditangani oleh state error useCrud
  }
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-xl font-bold text-slate-900">Kelola Media Sosial</h1>
      <p class="text-sm text-slate-500">Tambah, ubah, atau hapus tautan profil media sosial Anda.</p>
    </div>

    <!-- Form Tambah / Edit -->
    <form class="bg-white p-6 rounded-xl border border-slate-200 space-y-4 max-w-3xl" @submit.prevent="handleSubmit">
      <h2 class="font-semibold text-slate-800">
        {{ editingId ? 'Edit Media Sosial' : 'Tambah Media Sosial' }}
      </h2>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label class="block text-sm font-medium text-slate-700">Platform *</label>
          <input
            v-model="form.platform"
            type="text"
            required
            placeholder="Contoh: GitHub / LinkedIn"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">URL *</label>
          <input
            v-model="form.url"
            type="url"
            required
            placeholder="https://github.com/username"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Urutan Tampil (sort_order)</label>
          <input
            v-model="form.sort_order"
            type="number"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <p v-if="notice" class="text-sm font-medium text-emerald-700">{{ notice }}</p>
      <p v-if="error" class="text-sm font-medium text-red-600">{{ error }}</p>

      <div class="flex items-center gap-2 pt-1">
        <button
          type="submit"
          :disabled="saving"
          class="px-5 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
        >
          {{ saving ? 'Menyimpan...' : (editingId ? 'Perbarui' : 'Tambah') }}
        </button>
        <button
          v-if="editingId"
          type="button"
          class="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 hover:bg-slate-50"
          @click="resetForm"
        >
          Batal
        </button>
      </div>
    </form>

    <!-- Tabel Daftar Media Sosial -->
    <div class="bg-white rounded-xl border border-slate-200 overflow-x-auto max-w-3xl">
      <div v-if="loading" class="p-6 text-sm text-slate-500">Memuat data media sosial...</div>
      <div v-else-if="!items.length" class="p-6 text-sm text-slate-500">Belum ada tautan media sosial.</div>
      <table v-else class="w-full text-left text-sm">
        <thead class="bg-slate-50 border-b border-slate-200 text-slate-600">
          <tr>
            <th class="p-3 w-20">Urutan</th>
            <th class="p-3">Platform</th>
            <th class="p-3">URL</th>
            <th class="p-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200">
          <tr v-for="item in items" :key="item.id" class="hover:bg-slate-50/60">
            <td class="p-3 text-slate-500">{{ item.sort_order }}</td>
            <td class="p-3 font-medium text-slate-900">{{ item.platform }}</td>
            <td class="p-3 max-w-xs truncate">
              <a
                :href="item.url"
                target="_blank"
                rel="noopener noreferrer"
                class="text-slate-600 underline hover:text-slate-900"
              >
                {{ item.url }}
              </a>
            </td>
            <td class="p-3 text-right space-x-3 whitespace-nowrap">
              <button
                type="button"
                class="text-slate-700 font-medium hover:underline"
                @click="startEdit(item)"
              >
                Edit
              </button>
              <button
                type="button"
                class="text-red-600 font-medium hover:underline"
                @click="handleDelete(item)"
              >
                Hapus
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>