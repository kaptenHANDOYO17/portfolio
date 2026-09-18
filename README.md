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


---

# Tambahan v2 — Galeri, Karya, dan Publikasi

Situsnya sekarang punya delapan halaman. Tiga di antaranya baru dan seluruhnya diisi lewat dashboard.

## Mengunggah foto kegiatan dan sertifikat

1. Jalankan ulang `supabase/schema.sql` di SQL Editor. File itu aman dijalankan berkali-kali:
   tabel lama tidak rusak, kolom baru ditambahkan, data awal tidak dobel.
   Sekali jalan, bucket penyimpanan bernama `media` ikut dibuat beserta aturan aksesnya.
2. Buka `admin.html` → tab **Galeri** → tarik foto ke kotak unggah, atau klik untuk memilih file.
3. Isi judul, keterangan, dan kategori. Kategori jadi tombol saring otomatis di halaman galeri —
   ketik `Sertifikat` pada beberapa entri dan tombol "Sertifikat" muncul sendiri.
4. Tekan **Simpan**.

Foto dari HP biasanya 4–8 MB dan akan membuat situs berat. Dashboard mengecilkannya otomatis
di browser sebelum diunggah: sisi terpanjang dipotong ke 1600 px dan dikonversi ke JPEG,
jadi ukurannya turun ke sekitar 200–400 KB tanpa terlihat pecah. Ukuran akhir ditampilkan
setelah unggah selesai.

Kuota gratis Supabase memberi 1 GB penyimpanan — cukup untuk ribuan foto pada ukuran itu.

## Menampilkan karya dan situs buatanmu

Tab **Karya** di dashboard. Yang membedakan halaman ini dari sekadar daftar tautan adalah
kolom **Peranmu** dan **Ringkasan**: perekrut lebih ingin tahu apa yang kamu kerjakan di proyek itu
daripada nama teknologinya. Isi keduanya dengan jujur dan spesifik.

- **Tangkapan layar** diunggah sama seperti foto galeri.
- **Tautan situs** dan **Tautan repositori** boleh dikosongkan; tombolnya tidak akan muncul.
- Centang **Unggulan** untuk memberi penanda hijau di sudut gambar. Pakai seperlunya —
  kalau semuanya unggulan, tidak ada yang unggulan.
- Kartu tampil berselang-seling kiri-kanan secara otomatis mengikuti urutannya.

## Menampilkan publikasi

Tab **Publikasi** sekarang punya kolom penulis, tempat terbit, tahun, DOI, kata kunci,
tautan PDF, dan status. Kolom **Status** mengubah warna lencana di kartu:

| Isi kolom status | Tampilan lencana |
|---|---|
| `Sedang berjalan` | biru penuh |
| `Dalam review` | biru garis luar |
| `Terbit` | hitam garis luar |

Kalau kolom DOI atau PDF dikosongkan, barisnya tidak ditampilkan — tidak ada bidang kosong yang menganggur.

## Mengganti gambar contoh

Folder `assets/contoh/` berisi sembilan gambar placeholder supaya situs sudah terlihat hidup
sebelum Supabase disiapkan. Begitu kamu mengunggah foto asli lewat dashboard, data dari Supabase
menggantikannya secara otomatis. Setelah itu folder tersebut boleh dihapus:

```bash
rm -rf assets/contoh
git add -A
git commit -m "Hapus gambar contoh, ganti dengan foto asli"
git push
```

## Animasi dan interaksi yang ditambahkan

Semuanya memakai `transform` dan `opacity` saja — dua properti yang dipercepat kartu grafis,
jadi tetap lancar di HP kelas menengah. Tidak ada pustaka animasi sama sekali.

| Efek | Di mana | Cara kerja |
|---|---|---|
| Nama masuk huruf per huruf | Beranda | CSS `animation-delay` bertingkat |
| Garis pemindai melintasi nama | Beranda | satu kali saat halaman dibuka |
| Angka menghitung naik | Strip metrik | `IntersectionObserver` + `requestAnimationFrame` |
| Pita keahlian berjalan | Beranda | animasi CSS, berhenti saat disentuh kursor |
| Konten muncul saat digulir | Semua halaman | `IntersectionObserver`, jeda bertingkat antar item |
| Kartu miring mengikuti kursor | Keahlian, penghargaan | `pointermove` dibatasi `requestAnimationFrame` |
| Sorotan cahaya mengikuti kursor | Kartu, karya, publikasi | variabel CSS `--mx` / `--my` |
| Tombol tertarik ke arah kursor | Tombol utama | `pointermove`, geser maksimal 7 px |
| Gambar membesar halus | Karya, galeri | `transform: scale` saat disentuh |
| Rangka berkilau saat gambar dimuat | Galeri, karya | animasi `background-position` |
| Garis kemajuan gulir | Atas layar | `scaleX` mengikuti posisi gulir |
| Lightbox dengan zoom | Galeri | tombol panah, tombol Esc, dan panah keyboard |

Efek yang mengikuti kursor hanya aktif di perangkat yang punya kursor sungguhan —
di HP semuanya dilewati supaya tidak ada sentuhan yang meleset. Dan kalau pengunjung
menyalakan "kurangi gerak" di setelan sistemnya, seluruh animasi mati sendiri.

## Menyesuaikan intensitas animasi

Semua di satu tempat:

```js
// assets/js/config.js
LOADER_MS: 620     // durasi loading antar halaman; 0 untuk mematikannya
```

```css
/* assets/css/style.css */
.reveal.is-in{ transition-delay: calc(var(--i, 0) * 65ms); }  /* jeda antar item */
@keyframes slide{ ... }                                        /* kecepatan pita berjalan */
```

Kalau menurutmu terlalu ramai, hal pertama yang saya sarankan dikurangi adalah kemiringan kartu:
hapus kelas `tilt` di `renderSkills` dan `renderAwards` pada `assets/js/app.js`.
