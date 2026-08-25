# Portofolio Handoyo — panduan pasang

Situs statis (HTML/CSS/JS murni, tanpa framework, tanpa build step) + Supabase sebagai database dan autentikasi.
Total aset ±40 KB di luar font, jadi ringan dibuka dari HP sekalipun.

```
portfolio-handoyo/
├─ index.html            ← portofolio publik (6 halaman, hash routing)
├─ admin.html            ← dashboard CRUD, hanya untuk kamu
├─ assets/
│  ├─ css/style.css
│  └─ js/config.js       ← SATU-SATUNYA file yang perlu kamu edit
│     ├─ data.js         ← ambil data + konten cadangan
│     ├─ app.js          ← routing, animasi loading, render
│     └─ admin.js        ← login + CRUD
└─ supabase/schema.sql   ← jalankan sekali di SQL Editor
```

---

## Langkah 1 — Coba dulu di komputer (2 menit)

```bash
cd portfolio-handoyo
python3 -m http.server 5173
```

Buka `http://localhost:5173`. Situs sudah jalan penuh memakai konten cadangan di `data.js`,
bahkan sebelum Supabase disiapkan. Form kontak sementara mengarahkan pesan ke WhatsApp.

---

## Langkah 2 — Siapkan Supabase (gratis, ±10 menit)

1. Daftar di [supabase.com](https://supabase.com) → **New project**. Region terdekat: **Southeast Asia (Singapore)**.
2. Tunggu proyek selesai dibuat, lalu buka **SQL Editor → New query**.
3. Salin seluruh isi `supabase/schema.sql`, tempel, tekan **Run**. Tabel, aturan keamanan, dan data awal langsung terbentuk.
4. Buka **Project Settings → API**, salin dua nilai ini:
   - **Project URL** → tempel ke `SUPABASE_URL` di `assets/js/config.js`
   - **anon public key** → tempel ke `SUPABASE_ANON_KEY`
5. Buka **Authentication → Users → Add user**, buat akun dengan email dan kata sandi kamu.
   Itulah akun untuk masuk ke `admin.html`.

> **Soal keamanan:** kunci `anon` memang dirancang untuk terlihat publik. Yang menjaga data adalah
> Row Level Security di `schema.sql`: pengunjung hanya boleh **membaca** konten dan **mengirim** pesan;
> menambah, mengubah, dan menghapus hanya bisa dilakukan akun yang sudah login.
> Jangan pernah menaruh `service_role key` di file mana pun di folder ini.

---

## Langkah 3 — Naikkan ke hosting gratis

Tiga pilihan, semuanya gratis selamanya untuk situs statis. **Vercel** paling cepat.

### Pilihan A — Vercel (rekomendasi)

1. Unggah folder ini ke GitHub sebagai repositori baru bernama `portfolio`.
   ```bash
   cd portfolio-handoyo
   git init && git add . && git commit -m "Portofolio Handoyo"
   git branch -M main
   git remote add origin https://github.com/USERNAME/portfolio.git
   git push -u origin main
   ```
2. Buka [vercel.com](https://vercel.com) → **Add New → Project** → login pakai GitHub → pilih repo `portfolio`.
3. Framework Preset: **Other**. Build Command: kosongkan. Output Directory: kosongkan. Klik **Deploy**.
4. Selesai. Kamu dapat alamat seperti `https://portfolio-handoyo.vercel.app`.
5. Mau alamat lebih rapi? **Settings → Domains → Edit** dan ubah subdomainnya jadi mis. `handoyo.vercel.app` (kalau masih tersedia).

Setiap kali kamu `git push`, situs otomatis diperbarui.

### Pilihan B — Netlify tanpa GitHub

Buka [app.netlify.com/drop](https://app.netlify.com/drop), seret folder `portfolio-handoyo` ke halaman itu.
Langsung dapat link. Ganti nama situs lewat **Site configuration → Change site name** → jadi `handoyo.netlify.app`.

### Pilihan C — GitHub Pages

Di repo GitHub: **Settings → Pages → Source: Deploy from a branch → main / (root) → Save**.
Alamatnya `https://USERNAME.github.io/portfolio/`.

### Kalau mau domain sendiri

`handoyo.my.id` di Pandi harganya sekitar Rp15–25 ribu per tahun, `.dev` atau `.com` sekitar Rp150–250 ribu.
Hubungkan lewat **Settings → Domains** di Vercel/Netlify — SSL-nya otomatis dan gratis.

---

## Langkah 4 — Pasang link di LinkedIn

Ini yang kamu tanyakan: setelah deploy, link seperti `https://handoyo.vercel.app` sudah bisa dipakai di mana saja.
Di LinkedIn ada **tiga tempat** yang sebaiknya diisi sekaligus:

1. **Tombol profil (paling terlihat)**
   Profil → **Edit intro** → gulir ke **Website** → Link: `https://handoyo.vercel.app`, Label: *Portfolio*.
   Link ini muncul persis di bawah nama kamu.

2. **Bagian Featured**
   Profil → **Add profile section → Recommended → Add featured → Add a link** → tempel URL.
   LinkedIn otomatis menarik judul dan gambar dari meta Open Graph yang sudah saya siapkan di `index.html`,
   jadi tampil sebagai kartu besar dengan gambar.

3. **Headline dan About**
   Tulis di akhir bagian About: `Portofolio: handoyo.vercel.app`.
   Di headline, teks polos tidak bisa diklik, tapi tetap terbaca oleh perekrut yang menyalinnya.

**Sebelum dibagikan:** ganti `assets/og-cover.png` dengan gambar 1200×630 px (foto atau kartu nama visual kamu).
Tanpa file itu, kartu LinkedIn tetap tampil tapi tanpa gambar. Cek hasilnya di
[LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/) — sekaligus untuk memaksa LinkedIn
memuat ulang pratinjau kalau kamu baru mengubah sesuatu.

---

## Mengelola konten setelah live

Buka `https://alamat-situs-kamu/admin.html`, masuk dengan akun Supabase tadi.
Kamu bisa menambah, mengubah, dan menghapus highlight, keahlian, pendidikan, riset, dan penghargaan —
perubahan langsung tampil di portofolio tanpa menyentuh kode. Pesan dari form kontak juga masuk ke sini.

Kolom **Urutan** menentukan posisi tampil: angka kecil muncul lebih dulu.

---

## Catatan teknis

**Animasi loading.** Ada dua lapis, keduanya CSS murni:
overlay dengan garis pemindai yang muncul di awal dan setiap kali berpindah halaman
(durasinya bisa diatur lewat `LOADER_MS` di `config.js`), lalu setiap halaman masuk dengan
geser-dan-pudar singkat. Tidak ada pustaka animasi, tidak ada JavaScript yang memblokir render.
Pengguna yang mengaktifkan *reduce motion* di sistemnya otomatis mendapat versi tanpa gerak.

**Nomor WhatsApp.** Ada di `config.js` sebagai `62895378169126` — format internasional tanpa `+` dan tanpa `0` di depan.
Kalau nomornya berubah, cukup ubah satu baris itu; tombol melayang, tombol hero, dan halaman kontak ikut menyesuaikan.

**Kalau Supabase mati atau salah konfigurasi,** situs tidak ikut rusak: konten cadangan di `data.js` yang tampil.
