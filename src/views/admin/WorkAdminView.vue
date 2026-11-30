<script setup>
import { ref, computed, onMounted } from 'vue'
import { supabase } from '@/lib/supabase'
import { useCrud } from '@/composables/useCrud'
import FileUpload from '@/components/admin/FileUpload.vue'

const { items, loading, saving, error, fetchAll, createItem, updateItem, deleteItem } = useCrud('work_experiences')

const emptyForm = () => ({
  type: 'worker',
  position: '',
  company: '',
  location: '',
  start_date: '',
  end_date: '',
  description: '',
  sort_order: 0
})

const form = ref(emptyForm())
const editingId = ref(null)
const notice = ref('')

// State foto dokumentasi untuk pengalaman kerja yang sedang di-edit
const newDoc = ref({ photo_url: '', caption: '', sort_order: 0 })
const docSaving = ref(false)
const docError = ref('')

const loadWork = () => fetchAll({ select: '*, work_documentations(*)', orderBy: 'sort_order' })

onMounted(loadWork)

const activeDocumentations = computed(() => {
  if (!editingId.value) return []
  const current = items.value.find((i) => i.id === editingId.value)
  const docs = current?.work_documentations || []
  return [...docs].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
})

const startEdit = (item) => {
  editingId.value = item.id
  notice.value = ''
  docError.value = ''
  form.value = {
    type: item.type || 'worker',
    position: item.position || '',
    company: item.company || '',
    location: item.location || '',
    start_date: item.start_date || '',
    end_date: item.end_date || '',
    description: item.description || '',
    sort_order: item.sort_order ?? 0
  }
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const resetForm = () => {
  editingId.value = null
  form.value = emptyForm()
  newDoc.value = { photo_url: '', caption: '', sort_order: 0 }
  docError.value = ''
}

const handleSubmit = async () => {
  notice.value = ''
  const payload = {
    type: form.value.type,
    position: form.value.position.trim(),
    company: form.value.company.trim(),
    location: form.value.location.trim() || null,
    start_date: form.value.start_date || null,
    end_date: form.value.end_date || null,
    description: form.value.description.trim() || null,
    sort_order: Number(form.value.sort_order) || 0
  }

  try {
    if (editingId.value) {
      await updateItem(editingId.value, payload)
      notice.value = 'Pengalaman kerja berhasil diperbarui.'
    } else {
      const created = await createItem(payload)
      const createdId = Array.isArray(created) ? created[0]?.id : created?.id
      if (createdId) {
        editingId.value = createdId
        notice.value = 'Pengalaman kerja ditambahkan. Anda bisa langsung mengunggah foto dokumentasi di bagian bawah.'
      } else {
        resetForm()
        notice.value = 'Pengalaman kerja berhasil ditambahkan.'
      }
    }
    await loadWork()
  } catch {
    // Error tampil via state error
  }
}

const handleDelete = async (item) => {
  if (!window.confirm(`Hapus pengalaman "${item.position} - ${item.company}"?`)) return
  notice.value = ''
  try {
    await deleteItem(item.id)
    if (editingId.value === item.id) resetForm()
    notice.value = 'Pengalaman kerja berhasil dihapus.'
  } catch {
    // Error tampil via state error
  }
}

const addDocumentation = async () => {
  if (!editingId.value || !newDoc.value.photo_url) return
  docSaving.value = true
  docError.value = ''
  notice.value = ''

  try {
    const { error: err } = await supabase.from('work_documentations').insert({
      work_experience_id: editingId.value,
      photo_url: newDoc.value.photo_url,
      caption: newDoc.value.caption.trim() || null,
      sort_order: Number(newDoc.value.sort_order) || 0
    })
    if (err) throw err

    newDoc.value = { photo_url: '', caption: '', sort_order: 0 }
    await loadWork()
    notice.value = 'Foto dokumentasi berhasil ditambahkan.'
  } catch (err) {
    docError.value = err?.message || 'Gagal menambahkan foto dokumentasi.'
  } finally {
    docSaving.value = false
  }
}

const deleteDocumentation = async (docId) => {
  if (!window.confirm('Hapus foto dokumentasi ini?')) return
  docError.value = ''
  try {
    const { error: err } = await supabase.from('work_documentations').delete().eq('id', docId)
    if (err) throw err
    await loadWork()
    notice.value = 'Foto dokumentasi dihapus.'
  } catch (err) {
    docError.value = err?.message || 'Gagal menghapus foto dokumentasi.'
  }
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-xl font-bold text-slate-900">Kelola Pengalaman Kerja</h1>
      <p class="text-sm text-slate-500">Kelola riwayat pekerjaan, magang, serta foto dokumentasi kegiatan.</p>
    </div>

    <!-- Form Tambah / Edit Pengalaman -->
    <form class="bg-white p-6 rounded-xl border border-slate-200 space-y-4 max-w-3xl" @submit.prevent="handleSubmit">
      <h2 class="font-semibold text-slate-800">
        {{ editingId ? 'Edit Pengalaman Kerja' : 'Tambah Pengalaman Kerja' }}
      </h2>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-slate-700">Tipe *</label>
          <select
            v-model="form.type"
            required
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="worker">Pekerja (worker)</option>
            <option value="intern">Magang (intern)</option>
          </select>
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Posisi / Jabatan *</label>
          <input
            v-model="form.position"
            type="text"
            required
            placeholder="Contoh: Web Developer"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Perusahaan / Instansi *</label>
          <input
            v-model="form.company"
            type="text"
            required
            placeholder="Contoh: PT. Persada Muda Indonesia"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Lokasi</label>
          <input
            v-model="form.location"
            type="text"
            placeholder="Contoh: Samarinda, Kalimantan Timur"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Tanggal Mulai</label>
          <input
            v-model="form.start_date"
            type="date"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Tanggal Selesai (kosongkan jika Sekarang)</label>
          <input
            v-model="form.end_date"
            type="date"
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
        <label class="block text-sm font-medium text-slate-700">Deskripsi Pekerjaan</label>
        <textarea
          v-model="form.description"
          rows="4"
          class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        ></textarea>
      </div>

      <p v-if="notice" class="text-sm font-medium text-emerald-700">{{ notice }}</p>
      <p v-if="error" class="text-sm font-medium text-red-600">{{ error }}</p>

      <div class="flex items-center gap-2 pt-1">
        <button
          type="submit"
          :disabled="saving"
          class="px-5 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
        >
          {{ saving ? 'Menyimpan...' : (editingId ? 'Perbarui' : 'Simpan') }}
        </button>
        <button
          v-if="editingId"
          type="button"
          class="px-4 py-2 rounded-lg border border-slate-300 text-sm text-slate-700 hover:bg-slate-50"
          @click="resetForm"
        >
          Selesai / Tambah Baru
        </button>
      </div>
    </form>

    <!-- Panel Foto Dokumentasi (muncul saat mode Edit) -->
    <div v-if="editingId" class="bg-white p-6 rounded-xl border border-slate-200 space-y-4 max-w-3xl">
      <div>
        <h2 class="font-semibold text-slate-800">Foto Dokumentasi Pekerjaan Ini</h2>
        <p class="text-xs text-slate-500">Unggah foto kegiatan kerja atau magang untuk ditampilkan di galeri.</p>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
        <FileUpload
          v-model="newDoc.photo_url"
          folder="work"
          file-type="image"
          label="Pilih Foto Dokumentasi *"
        />

        <div class="space-y-3">
          <div>
            <label class="block text-sm font-medium text-slate-700">Keterangan (Caption)</label>
            <input
              v-model="newDoc.caption"
              type="text"
              placeholder="Contoh: Presentasi sistem internal"
              class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-slate-700">Urutan Foto</label>
            <input
              v-model="newDoc.sort_order"
              type="number"
              class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <button
            type="button"
            :disabled="!newDoc.photo_url || docSaving"
            class="px-4 py-2 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50"
            @click="addDocumentation"
          >
            {{ docSaving ? 'Menambahkan...' : 'Tambah ke Galeri' }}
          </button>
        </div>
      </div>

      <p v-if="docError" class="text-sm font-medium text-red-600">{{ docError }}</p>

      <div v-if="activeDocumentations.length" class="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
        <div
          v-for="doc in activeDocumentations"
          :key="doc.id"
          class="border border-slate-200 rounded-lg overflow-hidden bg-slate-50 flex flex-col"
        >
          <img
            :src="doc.photo_url"
            :alt="doc.caption || 'Dokumentasi'"
            class="aspect-video w-full object-cover"
          />
          <div class="p-2 text-xs space-y-1 flex-1 flex flex-col justify-between">
            <p class="line-clamp-2 text-slate-700">{{ doc.caption || 'Tanpa keterangan' }}</p>
            <button
              type="button"
              class="text-left text-red-600 font-medium hover:underline"
              @click="deleteDocumentation(doc.id)"
            >
              Hapus Foto
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Tabel Daftar Pengalaman Kerja -->
    <div class="bg-white rounded-xl border border-slate-200 overflow-x-auto">
      <div v-if="loading" class="p-6 text-sm text-slate-500">Memuat data pengalaman kerja...</div>
      <div v-else-if="!items.length" class="p-6 text-sm text-slate-500">Belum ada data pengalaman kerja.</div>
      <table v-else class="w-full text-left text-sm">
        <thead class="bg-slate-50 border-b border-slate-200 text-slate-600">
          <tr>
            <th class="p-3 w-20">Urutan</th>
            <th class="p-3">Posisi &amp; Perusahaan</th>
            <th class="p-3">Tipe</th>
            <th class="p-3">Periode</th>
            <th class="p-3">Dokumentasi</th>
            <th class="p-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200">
          <tr v-for="item in items" :key="item.id" class="hover:bg-slate-50/60">
            <td class="p-3 text-slate-500">{{ item.sort_order }}</td>
            <td class="p-3">
              <div class="font-medium text-slate-900">{{ item.position }}</div>
              <div class="text-xs text-slate-500">{{ item.company }}</div>
            </td>
            <td class="p-3">
              <span
                :class="[
                  'px-2 py-0.5 rounded-full text-xs font-medium',
                  item.type === 'intern' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-800'
                ]"
              >
                {{ item.type === 'intern' ? 'Magang' : 'Pekerja' }}
              </span>
            </td>
            <td class="p-3 text-slate-600 whitespace-nowrap">
              {{ item.start_date || '?' }} s/d {{ item.end_date || 'Sekarang' }}
            </td>
            <td class="p-3 text-slate-600">{{ item.work_documentations?.length || 0 }} foto</td>
            <td class="p-3 text-right space-x-3 whitespace-nowrap">
              <button
                type="button"
                class="text-slate-700 font-medium hover:underline"
                @click="startEdit(item)"
              >
                Edit &amp; Foto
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