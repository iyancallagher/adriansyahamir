<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { supabase } from '@/lib/supabase'

const router = useRouter()
const route = useRoute()

const sidebarOpen = ref(false)
const loggingOut = ref(false)
const adminEmail = ref('')
const messageCount = ref(0)

const menuGroups = [
  {
    title: 'Utama',
    items: [
      { label: 'Ringkasan', to: '/admin', icon: 'dashboard' }
    ]
  },
  {
    title: 'Konten Profil',
    items: [
      { label: 'Hero', to: '/admin/hero', icon: 'sparkles' },
      { label: 'Biografi (About)', to: '/admin/about', icon: 'user' },
      { label: 'Pendidikan', to: '/admin/educations', icon: 'academic' },
      { label: 'Pengalaman Kerja', to: '/admin/work', icon: 'briefcase' },
      { label: 'Sertifikasi', to: '/admin/certifications', icon: 'badge' },
      { label: 'Keahlian', to: '/admin/skills', icon: 'code' }
    ]
  },
  {
    title: 'Karya & Komunikasi',
    items: [
      { label: 'Portofolio', to: '/admin/projects', icon: 'folder' },
      { label: 'Kontak', to: '/admin/contact', icon: 'phone' },
      { label: 'Media Sosial', to: '/admin/social-links', icon: 'share' },
      { label: 'Pesan Masuk', to: '/admin/messages', icon: 'mail', badgeKey: 'messages' }
    ]
  }
]

const allMenus = computed(() => menuGroups.flatMap((group) => group.items))

const activeMenu = computed(() => {
  return allMenus.value.find((item) => item.to === route.path) || { label: 'Admin Panel' }
})

const isActiveRoute = (path) => route.path === path

onMounted(async () => {
  try {
    const [{ data: userData }, { count }] = await Promise.all([
      supabase.auth.getUser(),
      supabase.from('messages').select('*', { count: 'exact', head: true })
    ])
    adminEmail.value = userData?.user?.email || ''
    messageCount.value = count || 0
  } catch {
    // Abaikan jika sesi belum tersedia saat pratinjau
  }
})

const handleLogout = async () => {
  loggingOut.value = true
  try {
    await supabase.auth.signOut()
  } finally {
    loggingOut.value = false
    router.push('/login')
  }
}
</script>

<template>
  <div class="min-h-screen flex bg-slate-50 text-slate-900">
    <!-- Backdrop Mobile saat Sidebar Terbuka -->
    <div
      v-if="sidebarOpen"
      aria-hidden="true"
      class="fixed inset-0 z-30 bg-slate-950/60 backdrop-blur-xs md:hidden"
      @click="sidebarOpen = false"
    ></div>

    <!-- Sidebar Desktop & Mobile -->
    <aside
      :class="[
        'fixed inset-y-0 left-0 z-40 w-64 bg-slate-950 text-slate-100 border-r border-slate-800/80 flex flex-col transition-transform duration-200 ease-out md:sticky md:top-0 md:h-screen md:translate-x-0 shrink-0',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      ]"
    >
      <!-- Brand Header -->
      <div class="h-16 px-5 flex items-center justify-between border-b border-slate-800/80">
        <RouterLink to="/admin" class="flex items-center gap-2.5 group" @click="sidebarOpen = false">
          <span class="h-8 w-8 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-400 flex items-center justify-center font-mono text-xs font-bold group-hover:bg-sky-500/25 transition-colors">
            CMS
          </span>
          <div>
            <span class="block text-sm font-bold tracking-wide text-white leading-none">Admin Panel</span>
            <span class="block font-mono text-[10px] text-slate-400 mt-1">Portfolio Studio</span>
          </div>
        </RouterLink>

        <button
          type="button"
          aria-label="Tutup menu"
          class="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          @click="sidebarOpen = false"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Navigasi Terkelompok -->
      <nav aria-label="Menu Admin" class="flex-1 overflow-y-auto px-3.5 py-4 space-y-5">
        <div v-for="group in menuGroups" :key="group.title" class="space-y-1">
          <p class="px-3 pb-1 font-mono text-[10px] uppercase tracking-widest text-slate-500">
            {{ group.title }}
          </p>

          <RouterLink
            v-for="menu in group.items"
            :key="menu.to"
            :to="menu.to"
            :class="[
              'group relative flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-sm transition-all duration-150',
              isActiveRoute(menu.to)
                ? 'bg-slate-900 text-white font-semibold border border-slate-800 shadow-sm'
                : 'text-slate-400 hover:bg-slate-900/60 hover:text-slate-100 border border-transparent'
            ]"
            @click="sidebarOpen = false"
          >
            <!-- Aksen Indikator Aktif -->
            <span
              v-if="isActiveRoute(menu.to)"
              class="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-sky-400"
            ></span>

            <div class="flex items-center gap-2.5 min-w-0">
              <!-- Ikon Menu -->
              <span
                :class="[
                  'shrink-0 transition-colors',
                  isActiveRoute(menu.to) ? 'text-sky-400' : 'text-slate-500 group-hover:text-slate-300'
                ]"
              >
                <!-- Dashboard -->
                <svg v-if="menu.icon === 'dashboard'" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                </svg>
                <!-- Hero -->
                <svg v-else-if="menu.icon === 'sparkles'" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
                <!-- About -->
                <svg v-else-if="menu.icon === 'user'" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <!-- Educations -->
                <svg v-else-if="menu.icon === 'academic'" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path d="M12 14l9-5-9-5-9 5 9 5z" />
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" />
                </svg>
                <!-- Work -->
                <svg v-else-if="menu.icon === 'briefcase'" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <!-- Certifications -->
                <svg v-else-if="menu.icon === 'badge'" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
                </svg>
                <!-- Skills -->
                <svg v-else-if="menu.icon === 'code'" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
                <!-- Projects -->
                <svg v-else-if="menu.icon === 'folder'" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
                </svg>
                <!-- Contact -->
                <svg v-else-if="menu.icon === 'phone'" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <!-- Social Links -->
                <svg v-else-if="menu.icon === 'share'" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
                <!-- Messages -->
                <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </span>

              <span class="truncate">{{ menu.label }}</span>
            </div>

            <!-- Badge Jumlah Pesan Masuk -->
            <span
              v-if="menu.badgeKey === 'messages' && messageCount > 0"
              class="px-2 py-0.5 rounded-full font-mono text-[10px] font-semibold bg-sky-500/15 text-sky-300 border border-sky-500/30"
            >
              {{ messageCount }}
            </span>
          </RouterLink>
        </div>
      </nav>

      <!-- Footer Sidebar: Lihat Halaman Publik -->
      <div class="p-3.5 border-t border-slate-800/80">
        <RouterLink
          to="/"
          class="flex items-center justify-center gap-2 w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs font-medium text-slate-300 hover:border-sky-500/50 hover:text-white transition-colors"
        >
          <span>Lihat Halaman Publik</span>
          <span class="text-sky-400">&nearr;</span>
        </RouterLink>
      </div>
    </aside>

    <!-- Main Wrapper -->
    <div class="flex-1 flex flex-col min-w-0">
      <!-- Topbar -->
      <header class="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/90 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div class="flex items-center gap-3 min-w-0">
          <button
            type="button"
            aria-label="Buka menu navigasi"
            class="md:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
            @click="sidebarOpen = true"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <span>Menu</span>
          </button>

          <!-- Breadcrumb / Judul Halaman Aktif -->
          <div class="hidden sm:flex items-center gap-2 text-sm min-w-0">
            <span class="font-mono text-xs text-slate-400">Admin</span>
            <span class="text-slate-300">/</span>
            <span class="font-semibold text-slate-800 truncate">{{ activeMenu.label }}</span>
          </div>
        </div>

        <div class="ml-auto flex items-center gap-3">
          <!-- Badge Sesi Admin Aktif -->
          <div
            v-if="adminEmail"
            class="hidden lg:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs text-slate-600"
          >
            <span class="h-2 w-2 rounded-full bg-emerald-500"></span>
            <span class="truncate max-w-[200px]">{{ adminEmail }}</span>
          </div>

          <button
            type="button"
            :disabled="loggingOut"
            class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-rose-600 text-white text-sm font-medium hover:bg-rose-700 disabled:opacity-50 transition-colors shadow-xs"
            @click="handleLogout"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>{{ loggingOut ? 'Keluar...' : 'Logout' }}</span>
          </button>
        </div>
      </header>

      <!-- Page Content -->
      <main class="flex-1 p-4 sm:p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>