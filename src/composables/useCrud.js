import { ref } from 'vue'
import { supabase } from '@/lib/supabase'

export function useCrud(tableName) {
  const items = ref([])
  const singleItem = ref(null)
  const loading = ref(false)
  const saving = ref(false)
  const error = ref(null)

  // Ambil semua baris (untuk list admin)
  const fetchAll = async ({ orderBy = 'sort_order', ascending = true, select = '*' } = {}) => {
    loading.value = true
    error.value = null
    try {
      let query = supabase.from(tableName).select(select)
      if (orderBy) {
        query = query.order(orderBy, { ascending })
      }
      const { data, error: err } = await query
      if (err) throw err
      items.value = data || []
      return items.value
    } catch (err) {
      error.value = err.message || `Gagal memuat data ${tableName}.`
      return []
    } finally {
      loading.value = false
    }
  }

  // Ambil 1 baris dengan id = 1 (hero, about, contact)
  const fetchSingle = async (id = 1) => {
    loading.value = true
    error.value = null
    try {
      const { data, error: err } = await supabase
        .from(tableName)
        .select('*')
        .eq('id', id)
        .maybeSingle()
      if (err) throw err
      singleItem.value = data
      return data
    } catch (err) {
      error.value = err.message || `Gagal memuat data ${tableName}.`
      return null
    } finally {
      loading.value = false
    }
  }

  // Simpan 1 baris dengan upsert & id: 1
  const upsertSingle = async (payload, id = 1) => {
    saving.value = true
    error.value = null
    try {
      const { data, error: err } = await supabase
        .from(tableName)
        .upsert({ ...payload, id })
        .select()
        .single()
      if (err) throw err
      singleItem.value = data
      return data
    } catch (err) {
      error.value = err.message || `Gagal menyimpan data ${tableName}.`
      throw err
    } finally {
      saving.value = false
    }
  }

  // Tambah baris baru
  const createItem = async (payload) => {
    saving.value = true
    error.value = null
    try {
      const { data, error: err } = await supabase
        .from(tableName)
        .insert(payload)
        .select()
        .single()
      if (err) throw err
      items.value.push(data)
      return data
    } catch (err) {
      error.value = err.message || `Gagal menambah data ${tableName}.`
      throw err
    } finally {
      saving.value = false
    }
  }

  // Update baris berdasarkan id
  const updateItem = async (id, payload) => {
    saving.value = true
    error.value = null
    try {
      const { data, error: err } = await supabase
        .from(tableName)
        .update(payload)
        .eq('id', id)
        .select()
        .single()
      if (err) throw err
      const idx = items.value.findIndex((item) => item.id === id)
      if (idx !== -1) items.value[idx] = data
      return data
    } catch (err) {
      error.value = err.message || `Gagal memperbarui data ${tableName}.`
      throw err
    } finally {
      saving.value = false
    }
  }

  // Hapus baris berdasarkan id
  const deleteItem = async (id) => {
    saving.value = true
    error.value = null
    try {
      const { error: err } = await supabase.from(tableName).delete().eq('id', id)
      if (err) throw err
      items.value = items.value.filter((item) => item.id !== id)
      return true
    } catch (err) {
      error.value = err.message || `Gagal menghapus data ${tableName}.`
      throw err
    } finally {
      saving.value = false
    }
  }

  return {
    items,
    singleItem,
    loading,
    saving,
    error,
    fetchAll,
    fetchSingle,
    upsertSingle,
    createItem,
    updateItem,
    deleteItem
  }
}