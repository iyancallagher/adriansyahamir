<script setup>
import { ref, onMounted } from 'vue'
import { useCrud } from '@/composables/useCrud'
import FileUpload from '@/components/admin/FileUpload.vue'

const { items, loading, saving, error, fetchAll, createItem, updateItem, deleteItem } = useCrud('projects')

const emptyForm = () => ({
  category: '',
  title: '',
  description: '',
  cover_url: '',
  is_published: true,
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
    category: item.category || '',
    title: item.title || '',
    description: item.description || '',
    cover_url: item.cover_url || '',
    is_published: Boolean(item.is_published),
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
    category: form.value.category.trim() || null,
    title: form.value.title.trim(),
    description: form.value.description.trim() || null,
    cover_url: form.value.cover_url || null,
    is_published: Boolean(form.value.is_published),
    sort_order: Number(form.value.sort_order) || 0
  }

  try {
    if (editingId.value) {
      await updateItem(editingId.value, payload)
      notice.value = 'Proyek berhasil diperbarui.'
    } else {
      await createItem(payload)
      notice.value = 'Proyek berhasil ditambahkan.'
    }
    resetForm()
    await fetchAll()
  } catch {
    // Error otomatis ditangani oleh state error useCrud
  }
}

const togglePublish = async (item) => {
  notice.value = ''
  try {
    await updateItem(item.id, { is_published: !item.is_published })
    notice.value = `Status publikasi "${item.title}" diperbarui.`
  } catch {
    // Error otomatis ditangani oleh state error useCrud
  }
}

const handleDelete = async (item) => {
  if (!window.confirm(`Hapus proyek "${item.title}"?`)) return
  notice.value = ''
  try {
    await deleteItem(item.id)
    if (editingId.value === item.id) resetForm()
    notice.value = 'Proyek berhasil dihapus.'
  } catch {
    // Error otomatis ditangani oleh state error useCrud
  }
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-xl font-bold text-slate-900">Kelola Portofolio (Projects)</h1>
      <p class="text-sm text-slate-500">Tambah, ubah, atur status publikasi, atau hapus daftar proyek.</p>
    </div>

    <!-- Form Tambah / Edit -->
    <form class="bg-white p-6 rounded-xl border border-slate-200 space-y-4 max-w-3xl" @submit.prevent="handleSubmit">
      <h2 class="font-semibold text-slate-800">
        {{ editingId ? 'Edit Proyek' : 'Tambah Proyek' }}
      </h2>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-slate-700">Judul Proyek *</label>
          <input
            v-model="form.title"
            type="text"
            required
            placeholder="Contoh: Sistem Kasir & Pemesanan QR"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Kategori</label>
          <input
            v-model="form.category"
            type="text"
            placeholder="Contoh: Web App / Data Science"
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

        <div class="flex items-center sm:pt-6">
          <label class="inline-flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
            <input v-model="form.is_published" type="checkbox" class="rounded border-slate-300" />
            Publikasikan (tampil di halaman publik)
          </label>
        </div>
      </div>

      <div>
        <label class="block text-sm font-medium text-slate-700">Deskripsi Proyek</label>
        <textarea
          v-model="form.description"
          rows="4"
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        ></textarea>
      </div>

      <FileUpload
        v-model="form.cover_url"
        folder="projects"
        file-type="image"
        label="Gambar Cover Proyek (Opsional)"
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

    <!-- Tabel Daftar Proyek -->
    <div class="bg-white rounded-xl border border-slate-200 overflow-x-auto">
      <div v-if="loading" class="p-6 text-sm text-slate-500">Memuat data proyek...</div>
      <div v-else-if="!items.length" class="p-6 text-sm text-slate-500">Belum ada data proyek.</div>
      <table v-else class="w-full text-left text-sm">
        <thead class="bg-slate-50 border-b border-slate-200 text-slate-600">
          <tr>
            <th class="p-3 w-20">Urutan</th>
            <th class="p-3">Proyek</th>
            <th class="p-3">Kategori</th>
            <th class="p-3">Status</th>
            <th class="p-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200">
          <tr v-for="item in items" :key="item.id" class="hover:bg-slate-50/60">
            <td class="p-3 text-slate-500">{{ item.sort_order }}</td>
            <td class="p-3">
              <div class="flex items-center gap-3">
                <img
                  v-if="item.cover_url"
                  :src="item.cover_url"
                  :alt="item.title"
                  class="h-10 w-14 rounded object-cover border border-slate-200 bg-slate-50"
                />
                <span class="font-medium text-slate-900">{{ item.title }}</span>
              </div>
            </td>
            <td class="p-3 text-slate-700">{{ item.category || '-' }}</td>
            <td class="p-3">
              <button
                type="button"
                title="Klik untuk ubah status publikasi"
                :class="[
                  'px-2.5 py-1 rounded-full text-xs font-semibold transition-colors',
                  item.is_published
                    ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                    : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                ]"
                @click="togglePublish(item)"
              >
                {{ item.is_published ? 'Published' : 'Draft' }}
              </button>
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