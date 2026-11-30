<script setup>
import { ref, onMounted } from 'vue'
import { useCrud } from '@/composables/useCrud'

const { items, loading, error, fetchAll, deleteItem } = useCrud('messages')
const notice = ref('')

onMounted(() => {
  fetchAll({ orderBy: 'created_at', ascending: false })
})

const handleDelete = async (msg) => {
  if (!window.confirm(`Hapus pesan dari "${msg.name}"?`)) return
  notice.value = ''
  try {
    await deleteItem(msg.id)
    notice.value = 'Pesan berhasil dihapus.'
  } catch {
    // Error otomatis ditangani oleh state error useCrud
  }
}

const formatDate = (dateStr) => {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short'
  })
}
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-xl font-bold text-slate-900">Pesan Masuk</h1>
      <p class="text-sm text-slate-500">Daftar pesan yang dikirim pengunjung melalui form kontak.</p>
    </div>

    <p v-if="notice" class="text-sm font-medium text-emerald-700">{{ notice }}</p>
    <p v-if="error" class="text-sm font-medium text-red-600">{{ error }}</p>

    <div v-if="loading" class="bg-white p-6 rounded-xl border border-slate-200 text-sm text-slate-500">
      Memuat pesan masuk...
    </div>

    <div v-else-if="!items.length" class="bg-white p-6 rounded-xl border border-slate-200 text-sm text-slate-500">
      Belum ada pesan masuk.
    </div>

    <div v-else class="space-y-4 max-w-4xl">
      <article
        v-for="msg in items"
        :key="msg.id"
        class="bg-white p-5 rounded-xl border border-slate-200 space-y-3"
      >
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 class="font-semibold text-slate-900">{{ msg.name }}</h2>
            <a :href="`mailto:${msg.email}`" class="text-xs text-slate-500 hover:underline">
              {{ msg.email }}
            </a>
          </div>

          <div class="flex items-center gap-3">
            <span class="text-xs text-slate-400">{{ formatDate(msg.created_at) }}</span>
            <button
              type="button"
              class="text-xs font-medium text-red-600 hover:underline"
              @click="handleDelete(msg)"
            >
              Hapus
            </button>
          </div>
        </div>

        <p class="text-sm text-slate-700 pt-3 border-t border-slate-100 whitespace-pre-line">
          {{ msg.message }}
        </p>
      </article>
    </div>
  </div>
</template>