<script setup>
import { ref, onMounted } from 'vue'
import { useCrud } from '@/composables/useCrud'
import FileUpload from '@/components/admin/FileUpload.vue'

const { items, loading, saving, error, fetchAll, createItem, updateItem, deleteItem } = useCrud('educations')

const emptyForm = () => ({
  school_name: '',
  degree: '',
  major: '',
  start_year: null,
  end_year: null,
  description: '',
  logo_url: '',
  sort_order: 0
})

const form = ref(emptyForm())
const editingId = ref(null)
const notice = ref('')

onMounted(() => fetchAll())

const startEdit = (item) => {
  editingId.value = item.id
  form.value = {
    school_name: item.school_name || '',
    degree: item.degree || '',
    major: item.major || '',
    start_year: item.start_year,
    end_year: item.end_year,
    description: item.description || '',
    logo_url: item.logo_url || '',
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
    school_name: form.value.school_name.trim(),
    degree: form.value.degree.trim() || null,
    major: form.value.major.trim() || null,
    start_year: form.value.start_year ? Number(form.value.start_year) : null,
    end_year: form.value.end_year ? Number(form.value.end_year) : null,
    description: form.value.description.trim() || null,
    logo_url: form.value.logo_url || null,
    sort_order: Number(form.value.sort_order) || 0
  }

  try {
    if (editingId.value) {
      await updateItem(editingId.value, payload)
      notice.value = 'Data pendidikan berhasil diperbarui.'
    } else {
      await createItem(payload)
      notice.value = 'Data pendidikan berhasil ditambahkan.'
    }
    resetForm()
    await fetchAll()
  } catch {
    // Pesan error otomatis ditangani oleh state error useCrud
  }
}

const handleDelete = async (item) => {
  if (!window.confirm(`Hapus riwayat pendidikan "${item.school_name}"?`)) return
  notice.value = ''
  try {
    await deleteItem(item.id)
    if (editingId.value === item.id) resetForm()
    notice.value = 'Data pendidikan berhasil dihapus.'
  } catch {
    // Pesan error otomatis ditangani oleh state error useCrud
  }
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-xl font-bold text-slate-900">Kelola Pendidikan</h1>
      <p class="text-sm text-slate-500">Tambah, ubah, atau hapus riwayat pendidikan formal dan non-formal.</p>
    </div>

    <!-- Form Tambah / Edit -->
    <form class="bg-white p-6 rounded-xl border border-slate-200 space-y-4 max-w-3xl" @submit.prevent="handleSubmit">
      <h2 class="font-semibold text-slate-800">
        {{ editingId ? 'Edit Riwayat Pendidikan' : 'Tambah Riwayat Pendidikan' }}
      </h2>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="sm:col-span-2">
          <label class="block text-sm font-medium text-slate-700">Nama Institusi / Sekolah *</label>
          <input
            v-model="form.school_name"
            type="text"
            required
            placeholder="Contoh: Politeknik Negeri Samarinda"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Jenjang / Gelar</label>
          <input
            v-model="form.degree"
            type="text"
            placeholder="Contoh: D4 / S1 / SMK"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Jurusan / Program Studi</label>
          <input
            v-model="form.major"
            type="text"
            placeholder="Contoh: Teknik Informatika"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Tahun Masuk</label>
          <input
            v-model="form.start_year"
            type="number"
            min="1950"
            max="2100"
            placeholder="2022"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Tahun Lulus (kosongkan jika Sekarang)</label>
          <input
            v-model="form.end_year"
            type="number"
            min="1950"
            max="2100"
            placeholder="2026"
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

      <div>
        <label class="block text-sm font-medium text-slate-700">Deskripsi / Pencapaian</label>
        <textarea
          v-model="form.description"
          rows="3"
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        ></textarea>
      </div>

      <FileUpload
        v-model="form.logo_url"
        folder="educations"
        file-type="image"
        label="Logo Institusi (Opsional)"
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

    <!-- Tabel Daftar Pendidikan -->
    <div class="bg-white rounded-xl border border-slate-200 overflow-x-auto">
      <div v-if="loading" class="p-6 text-sm text-slate-500">Memuat data pendidikan...</div>
      <div v-else-if="!items.length" class="p-6 text-sm text-slate-500">Belum ada data pendidikan.</div>
      <table v-else class="w-full text-left text-sm">
        <thead class="bg-slate-50 border-b border-slate-200 text-slate-600">
          <tr>
            <th class="p-3 w-20">Urutan</th>
            <th class="p-3">Institusi</th>
            <th class="p-3">Jenjang &amp; Jurusan</th>
            <th class="p-3">Periode</th>
            <th class="p-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200">
          <tr v-for="item in items" :key="item.id" class="hover:bg-slate-50/60">
            <td class="p-3 text-slate-500">{{ item.sort_order }}</td>
            <td class="p-3">
              <div class="flex items-center gap-3">
                <img
                  v-if="item.logo_url"
                  :src="item.logo_url"
                  :alt="item.school_name"
                  class="h-8 w-8 rounded object-contain border border-slate-200 bg-white p-0.5"
                />
                <span class="font-medium text-slate-900">{{ item.school_name }}</span>
              </div>
            </td>
            <td class="p-3 text-slate-700">
              {{ [item.degree, item.major].filter(Boolean).join(' - ') || '-' }}
            </td>
            <td class="p-3 text-slate-600">
              {{ item.start_year || '?' }} - {{ item.end_year ?? 'Sekarang' }}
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