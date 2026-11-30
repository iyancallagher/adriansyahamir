<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/composables/useAuth'

const router = useRouter()
const { login, authLoading } = useAuth()

const email = ref('')
const password = ref('')
const errorMessage = ref('')
const errorDetail = ref('')

const handleLogin = async () => {
  errorMessage.value = ''
  errorDetail.value = ''

  // 1. Cek variabel .env
  const url = import.meta.env.VITE_SUPABASE_URL
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  if (!url || !key) {
    errorMessage.value = 'Konfigurasi Supabase (.env) belum terbaca.'
    errorDetail.value = `VITE_SUPABASE_URL: ${url ? 'OK' : 'KOSONG'}, VITE_SUPABASE_PUBLISHABLE_KEY: ${key ? 'OK' : 'KOSONG'}. Pastikan nama variabel di .env sama lalu restart npm run dev.`
    return
  }

  try {
    // 2. Proses login ke Supabase Auth
    await login(email.value.trim(), password.value)

    // 3. Cek apakah user terdaftar sebagai admin (RPC is_admin)
    const { data: userData } = await supabase.auth.getUser()
    const { data: isAdmin, error: rpcError } = await supabase.rpc('is_admin')

    if (rpcError) {
      errorMessage.value = 'Login berhasil, tetapi pengecekan RPC is_admin() gagal.'
      errorDetail.value = `${rpcError.message} (Code: ${rpcError.code || '-'})`
      return
    }

    if (!isAdmin) {
      errorMessage.value = 'Akun berhasil login, tetapi belum terdaftar di tabel admins.'
      errorDetail.value = `User ID: ${userData?.user?.id || '-'}. Jalankan insert ke public.admins dengan user_id tersebut di SQL Editor Supabase.`
      await supabase.auth.signOut()
      return
    }

    router.push('/admin')
  } catch (err) {
    console.error('Login error:', err)
    errorMessage.value = err?.message || 'Gagal melakukan login.'
    errorDetail.value = JSON.stringify(
      {
        name: err?.name,
        status: err?.status,
        code: err?.code,
        message: err?.message
      },
      null,
      2
    )
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-slate-100 px-4">
    <div class="w-full max-w-md bg-white rounded-xl shadow-sm border border-slate-200 p-6">
      <h1 class="text-xl font-bold text-slate-900">Login Admin</h1>
      <p class="text-sm text-slate-500 mt-1">Masuk untuk mengelola konten portofolio.</p>

      <!-- Notifikasi Error -->
      <div
        v-if="errorMessage"
        role="alert"
        class="mt-4 rounded-lg border border-red-300 bg-red-50 p-3.5 text-red-800 space-y-1.5"
      >
        <p class="text-sm font-semibold">{{ errorMessage }}</p>
        <pre
          v-if="errorDetail"
          class="text-xs whitespace-pre-wrap break-all bg-red-100/70 p-2 rounded border border-red-200 font-mono"
        >{{ errorDetail }}</pre>
      </div>

      <form class="mt-5 space-y-4" @submit.prevent="handleLogin">
        <div>
          <label for="email" class="block text-sm font-medium text-slate-700">Email</label>
          <input
            id="email"
            v-model="email"
            type="email"
            required
            autocomplete="email"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        <div>
          <label for="password" class="block text-sm font-medium text-slate-700">Password</label>
          <input
            id="password"
            v-model="password"
            type="password"
            required
            autocomplete="current-password"
            class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        <button
          type="submit"
          :disabled="authLoading"
          class="w-full py-2.5 px-4 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-50 transition-colors"
        >
          {{ authLoading ? 'Memproses...' : 'Masuk' }}
        </button>
      </form>

      <div class="mt-4 text-center">
        <RouterLink to="/" class="text-xs text-slate-500 hover:text-slate-900">
          &larr; Kembali ke Halaman Publik
        </RouterLink>
      </div>
    </div>
  </div>
</template>