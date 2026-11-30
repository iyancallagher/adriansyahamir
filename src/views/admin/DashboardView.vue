<script setup>
const quickLinks = [
  { title: 'Hero & Biografi', desc: 'Atur profil utama, foto, dan file CV.', to: '/admin/hero' },
  { title: 'Pendidikan & Pengalaman', desc: 'Kelola riwayat studi, magang, dan kerja.', to: '/admin/work' },
  { title: 'Portofolio & Sertifikasi', desc: 'Publikasikan proyek dan kredensial.', to: '/admin/projects' },
  { title: 'Pesan Masuk', desc: 'Lihat pesan dari pengunjung website.', to: '/admin/messages' },
]
</script>

<template>
  <div class="space-y-6">
    <div>
      <h1 class="text-2xl font-bold text-slate-900">Ringkasan Admin</h1>
      <p class="text-sm text-slate-600 mt-1">Pilih bagian konten yang ingin diperbarui.</p>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <RouterLink
        v-for="card in quickLinks"
        :key="card.to"
        :to="card.to"
        class="block bg-white p-5 rounded-xl border border-slate-200 hover:border-slate-400 transition-colors"
      >
        <h2 class="font-semibold text-slate-900">{{ card.title }}</h2>
        <p class="text-xs text-slate-500 mt-1">{{ card.desc }}</p>
      </RouterLink>
    </div>
  </div>
</template>