import { ref } from 'vue'
import { supabase } from '@/lib/supabase'

const user = ref(null)
const isAdmin = ref(false)
const authLoading = ref(false)

export function useAuth() {
  const checkAdminSession = async () => {
    authLoading.value = true
    try {
      const { data: sessionData, error: sessionErr } = await supabase.auth.getSession()
      if (sessionErr || !sessionData.session) {
        user.value = null
        isAdmin.value = false
        return false
      }

      user.value = sessionData.session.user

      const { data: adminFlag, error: rpcErr } = await supabase.rpc('is_admin')
      if (rpcErr) {
        isAdmin.value = false
        return false
      }

      isAdmin.value = Boolean(adminFlag)
      return isAdmin.value
    } finally {
      authLoading.value = false
    }
  }

  const login = async (email, password) => {
    authLoading.value = true
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      })
      if (error) throw error

      user.value = data.user

      const { data: adminFlag, error: rpcErr } = await supabase.rpc('is_admin')
      if (rpcErr || !adminFlag) {
        await supabase.auth.signOut()
        user.value = null
        isAdmin.value = false
        throw new Error('Akun ini tidak memiliki hak akses admin.')
      }

      isAdmin.value = true
      return true
    } finally {
      authLoading.value = false
    }
  }

  const logout = async () => {
    await supabase.auth.signOut()
    user.value = null
    isAdmin.value = false
  }

  return {
    user,
    isAdmin,
    authLoading,
    checkAdminSession,
    login,
    logout
  }
}