<script setup>
import { ref, onMounted } from 'vue'
import { useCrud } from '@/composables/useCrud'

const { items, loading, saving, error, fetchAll, createItem, updateItem, deleteItem } = useCrud('skills')

const emptyForm = () => ({
  name: '',
  group_name: '',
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
    name: item.name || '',
    group_name: item.group_name || '',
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
    name: form.value.name.trim(),
    group_name: form.value.group_name.trim() || null,
    sort_order: Number(form.value.sort_order) || 0
  }

  try {
    if (editingId.value) {
      await updateItem(editingId.value, payload)
      notice.value = 'Keahlian berhasil diperbarui.'
    } else {
      await createItem(payload)
      notice.value = 'Keahlian berhasil ditambahkan.'
    }
    resetForm()
    await fetchAll()
  } catch {
    // Error otomatis ditangani oleh state error useCrud
  }
}

const handleDelete = async (item) => {
  if (!window.confirm(`Hapus keahlian "${item.name}"?`)) return
  notice.value = ''
  try {
    await deleteItem(item.id)
    if (editingId.value === item.id) resetForm()
    notice.value = 'Keahlian berhasil dihapus.'
  } catch {
    // Error otomatis ditangani oleh state error useCrud
  }
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-xl font-bold text-slate-900">Kelola Keahlian</h1>
      <p class="text-sm text-slate-500">Tambah, ubah, atau hapus keahlian dan kelompok kategorinya.</p>
    </div>

    <!-- Form Tambah / Edit -->
    <form class="bg-white p-6 rounded-xl border border-slate-200 space-y-4 max-w-3xl" @submit.prevent="handleSubmit">
      <h2 class="font-semibold text-slate-800">
        {{ editingId ? 'Edit Keahlian' : 'Tambah Keahlian' }}
      </h2>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label class="block text-sm font-medium text-slate-700">Nama Skill *</label>
          <input
            v-model="form.name"
            type="text"
            required
            placeholder="Contoh: Vue.js / Laravel"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-slate-700">Kelompok (group_name)</label>
          <input
            v-model="form.group_name"
            type="text"
            placeholder="Contoh: Frontend / Backend"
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

    <!-- Tabel Daftar Keahlian -->
    <div class="bg-white rounded-xl border border-slate-200 overflow-x-auto max-w-3xl">
      <div v-if="loading" class="p-6 text-sm text-slate-500">Memuat data keahlian...</div>
      <div v-else-if="!items.length" class="p-6 text-sm text-slate-500">Belum ada data keahlian.</div>
      <table v-else class="w-full text-left text-sm">
        <thead class="bg-slate-50 border-b border-slate-200 text-slate-600">
          <tr>
            <th class="p-3 w-20">Urutan</th>
            <th class="p-3">Keahlian</th>
            <th class="p-3">Kelompok</th>
            <th class="p-3 text-right">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-slate-200">
          <tr v-for="item in items" :key="item.id" class="hover:bg-slate-50/60">
            <td class="p-3 text-slate-500">{{ item.sort_order }}</td>
            <td class="p-3 font-medium text-slate-900">{{ item.name }}</td>
            <td class="p-3 text-slate-700">
              <span
                v-if="item.group_name"
                class="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-xs font-medium"
              >
                {{ item.group_name }}
              </span>
              <span v-else class="text-slate-400">-</span>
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