<script setup>
import { ref, onMounted } from 'vue'
import { useCrud } from '@/composables/useCrud'
import FileUpload from '@/components/admin/FileUpload.vue'

const { items, loading, saving, error, fetchAll, createItem, updateItem, deleteItem } = useCrud('certifications')

const emptyForm = () => ({
  title: '',
  issuer: '',
  issue_date: '',
  expiry_date: '',
  credential_url: '',
  image_url: '',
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
    title: item.title || '',
    issuer: item.issuer || '',
    issue_date: item.issue_date || '',
    expiry_date: item.expiry_date || '',
    credential_url: item.credential_url || '',
    image_url: item.image_url || '',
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
    title: form.value.title.trim(),
    issuer: form.value.issuer.trim() || null,
    issue_date: form.value.issue_date || null,
    expiry_date: form.value.expiry_date || null,
    credential_url: form.value.credential_url.trim() || null,
    image_url: form.value.image_url || null,
    sort_order: Number(form.value.sort_order) || 0
  }

  try {
    if (editingId.value) {
      await updateItem(editingId.value, payload)
      notice.value = 'Sertifikasi berhasil diperbarui.'
    } else {
      await createItem(payload)
      notice.value = 'Sertifikasi berhasil ditambahkan.'
    }
    resetForm()
    await fetchAll()
  } catch {
    // Error otomatis ditangani oleh state error useCrud
  }
}

const handleDelete = async (item) => {
  if (!window.confirm(`Hapus sertifikasi "${item.title}"?`)) return
  notice.value = ''
  try {
    await deleteItem(item.id)
    if (editingId.value === item.id) resetForm()
    notice.value = 'Sertifikasi berhasil dihapus.'
  } catch {
    // Error otomatis ditangani oleh state error useCrud
  }
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-xl font-bold text-slate-900">Kelola Sertifikasi</h1>
      <p class="text-sm text-slate-500">Tambah, ubah, atau hapus lisensi dan sertifikat kompetensi.</p>
    </div>

    <!-- Form Tambah / Edit -->
    <form class="bg-white p-6 rounded-xl border border-slate-200 space-y-4 max-w-3xl" @submit.prevent="handleSubmit">
      <h2 class="font-semibold text-slate-800">
        {{ editingId ? 'Edit Sertifikasi' : 'Tambah Sertifikasi' }}
      </h2>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="sm:col-span-2">
          <label class="block text-sm font-medium text-slate-700">Judul Sertifikat *</label>
          <input
            v-model="form.title"
            type="text"
            required
            placeholder="Contoh: Junior Web Developer (VSGA)"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Penerbit (Issuer)</label>
          <input
            v-model="form.issuer"
            type="text"
            placeholder="Contoh: BNSP / Komdigi"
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

        <div>
          <label class="block text-sm font-medium text-slate-700">Tanggal Terbit</label>
          <input
            v-model="form.issue_date"
            type="date"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Tanggal Kadaluarsa (Opsional)</label>
          <input
            v-model="form.expiry_date"
            type="date"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div class="sm:col-span-2">
          <label class="block text-sm font-medium text-slate-700">URL Verifikasi Kredensial (Opsional)</label>
          <input
            v-model="form.credential_url"
            type="url"
            placeholder="https://..."
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
      </div>

      <FileUpload
        v-model="form.image_url"
        folder="certifications"
        file-type="image"
        label="Gambar Sertifikat (Opsional)"
      />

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

    <!-- Tabel Daftar Sertifikasi -->
    <div class="bg-white rounded-xl border border-slate-200 overflow-x-auto">
      <div v-if="loading" class="p-6 text-sm text-slate-500">Memuat data sertifikasi...</div>
      <div v-else-if="!items.length" class="p-6 text-sm text-slate-500">Belum ada data sertifikasi.</div>
      <table v-else class="w-full text-left text-sm">
        <thead class="bg-slate-50 border-b border-slate-200 text-slate-600">
          <tr>
            <th class="p-3 w-20">Urutan</th>
            <th class="p-3">Judul Sertifikat</th>
            <th class="p-3">Penerbit</th>
            <th class="p-3">Tanggal Terbit</th>
            <th class="p-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200">
          <tr v-for="item in items" :key="item.id" class="hover:bg-slate-50/60">
            <td class="p-3 text-slate-500">{{ item.sort_order }}</td>
            <td class="p-3">
              <div class="flex items-center gap-3">
                <img
                  v-if="item.image_url"
                  :src="item.image_url"
                  :alt="item.title"
                  class="h-9 w-12 rounded object-cover border border-slate-200 bg-slate-50"
                />
                <div>
                  <div class="font-medium text-slate-900">{{ item.title }}</div>
                  <a
                    v-if="item.credential_url"
                    :href="item.credential_url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="text-xs text-slate-500 underline hover:text-slate-800"
                  >
                    Lihat Kredensial
                  </a>
                </div>
              </div>
            </td>
            <td class="p-3 text-slate-700">{{ item.issuer || '-' }}</td>
            <td class="p-3 text-slate-600 whitespace-nowrap">{{ item.issue_date || '-' }}</td>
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