# Spesifikasi Front End: Website Portofolio & Biografi

## 1. Tugas
Bangun front end website portofolio dan biografi di project Vue yang **sudah ada** dan sudah terintegrasi dengan Supabase. Terdiri dari halaman publik (satu halaman, per section) dan panel admin.

## 2. Aturan untuk agent
- Periksa struktur project, `package.json`, dan file client Supabase lebih dulu. Ikuti konvensi yang sudah ada. Jangan membuat project baru atau client Supabase kedua.
- Gunakan Vue 3 Composition API dengan `<script setup>` dan Vue Router (pasang jika belum ada).
- Styling: pakai yang sudah terpasang. Jika belum ada, gunakan Tailwind CSS.
- Jangan mengubah skema database atau policy RLS. Jika ada yang kurang, laporkan.
- Hanya gunakan anon/publishable key dari `.env`. Dilarang memakai `service_role` atau secret key.
- Jangan mengarang konten (nama, biografi, pengalaman). Semua dari database; jika kosong, sembunyikan section atau tampilkan empty state.
- Kerjakan per tahap (bagian 9), jalankan build setiap selesai satu tahap.

## 3. Skema database
| Tabel | Kolom |
|---|---|
| `hero` (1 baris, id=1) | id, name*, headline, subheadline, background_url, button_text, button_link |
| `about` (1 baris, id=1) | id, title, biography, photo_url, location, cv_url |
| `educations` | id, school_name*, degree, major, start_year, end_year, description, logo_url, sort_order |
| `work_experiences` | id, type* (`intern`/`worker`), position*, company*, location, start_date, end_date, description, sort_order |
| `work_documentations` | id, work_experience_id*, photo_url*, caption, sort_order |
| `certifications` | id, title*, issuer, issue_date, expiry_date, credential_url, image_url, sort_order |
| `skills` | id, name*, group_name, sort_order |
| `projects` | id, category, title*, description, cover_url, is_published, sort_order |
| `contact` (1 baris, id=1) | id, email, whatsapp, address |
| `social_links` | id, platform*, url*, sort_order |
| `messages` | id, name*, email*, message*, created_at |
| `admins` | user_id (tidak diakses langsung dari front end) |

`*` wajib diisi. `end_year` / `end_date` bernilai null berarti "Sekarang".

**Hak akses (RLS):**
- Pengunjung: membaca semua konten, hanya `projects` yang `is_published = true`; hanya bisa insert ke `messages`.
- Admin: akses penuh. Cek status admin dengan `supabase.rpc('is_admin')`.

## 4. Halaman publik (`/`)
Navbar sticky dengan anchor ke tiap section, menu mobile, lalu section berurutan:

| # | Section | Sumber | Tampilan |
|---|---|---|---|
| 1 | Hero | `hero` | Nama, headline, subheadline, latar, tombol CTA |
| 2 | Biografi | `about` | Foto, judul, cerita (pertahankan baris baru), lokasi, tombol unduh CV |
| 3 | Pendidikan | `educations` | Timeline dengan logo |
| 4 | Pengalaman Kerja | `work_experiences` + `work_documentations` | Timeline, badge Magang/Pekerja, galeri foto dengan lightbox |
| 5 | Sertifikasi | `certifications` | Grid kartu berfoto, klik untuk memperbesar, link verifikasi |
| 6 | Keahlian | `skills` | Dikelompokkan per `group_name` |
| 7 | Portofolio | `projects` | Grid dengan filter `category` |
| 8 | Kontak | `contact`, `social_links`, `messages` | Info kontak, link WhatsApp, form pesan |
| - | Footer | `social_links` | Link media sosial |

Urutkan data dengan `sort_order` naik. Di halaman publik, selalu filter `projects` dengan `.eq('is_published', true)` (admin yang sedang login bisa membaca draft).

```js
supabase.from('hero').select('*').maybeSingle()

supabase.from('work_experiences')
  .select('*, work_documentations(*)')
  .order('sort_order')

// Pesan: jangan tambahkan .select(), pengunjung tidak boleh membaca
supabase.from('messages').insert({ name, email, message })
```

## 5. Panel admin
| Route | Fungsi |
|---|---|
| `/login` | Login email dan password (`signInWithPassword`). Tidak ada register. |
| `/admin` | Ringkasan dan navigasi |
| `/admin/hero`, `/admin/about`, `/admin/contact` | Form satu baris, simpan dengan `upsert` dan `id: 1` |
| `/admin/educations`, `/admin/work`, `/admin/certifications`, `/admin/skills`, `/admin/projects`, `/admin/social-links` | CRUD daftar |
| `/admin/messages` | Daftar pesan terbaru dan hapus |

- Semua route `/admin/*` memakai guard: harus ada session **dan** `is_admin` bernilai true.
- `/admin/work` juga mengelola banyak foto dokumentasi per pekerjaan.
- `/admin/projects` punya toggle publish.
- Konfirmasi sebelum hapus, tampilkan notifikasi sukses atau gagal, dan tombol logout.

## 6. Upload file
- Bucket Storage: `portfolio` (public). Folder: `hero/`, `about/`, `educations/`, `work/`, `certifications/`, `projects/`, `cv/`.
- Nama file unik (`crypto.randomUUID()` + ekstensi), simpan public URL ke kolom terkait.
- Validasi: gambar JPG/PNG/WebP maksimal 2 MB, CV PDF maksimal 5 MB.
- Jika bucket atau policy belum ada, minta pemilik project menjalankan SQL di bagian 10.

## 7. Struktur folder yang disarankan
```
src/
  lib/            # client Supabase (pakai yang sudah ada)
  composables/    # useSection, useCrud, useAuth, useUpload
  components/
    sections/     # HeroSection.vue, AboutSection.vue, dst.
    ui/           # Button, Modal, Lightbox, Timeline
    admin/        # DataTable, FormField, ImageUpload
  layouts/        # PublicLayout.vue, AdminLayout.vue
  views/          # HomeView.vue, LoginView.vue, admin/
  router/
```

## 8. Kualitas
- Desain bersih dan modern, mobile first (360px, 768px, 1280px).
- Setiap pengambilan data punya state loading, error, dan kosong.
- Gambar memakai `loading="lazy"` dan `alt`.
- HTML semantik, bisa dinavigasi dengan keyboard.
- Jangan render konten database dengan `v-html`.

## 9. Tahapan
- [ ] 1. Periksa project, siapkan router dan layout
- [ ] 2. Composable pengambilan data
- [ ] 3. Section publik 1 sampai 8
- [ ] 4. Login dan route guard
- [ ] 5. CRUD admin
- [ ] 6. Upload file
- [ ] 7. Responsif, empty state, build tanpa error

**Selesai jika:** semua section menampilkan data dari Supabase, admin bisa mengubah semua konten, non-admin tidak bisa masuk `/admin`, form kontak berhasil mengirim, dan `npm run build` lolos.

## 10. Prasyarat (dijalankan pemilik project di SQL Editor)
```sql
insert into storage.buckets (id, name, public)
values ('portfolio', 'portfolio', true)
on conflict (id) do nothing;

create policy portfolio_admin_all on storage.objects
  for all to authenticated
  using (bucket_id = 'portfolio' and public.is_admin())
  with check (bucket_id = 'portfolio' and public.is_admin());

grant execute on function public.is_admin() to authenticated;
```