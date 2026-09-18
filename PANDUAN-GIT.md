# Panduan Perintah Git & GitHub — Portofolio Handoyo

Semua perintah di bawah tinggal salin-tempel. Urutannya dari nol sampai situs live dan bisa diperbarui.

**Aturan main sebelum mulai:**
- Ganti `USERNAME` dengan username GitHub kamu.
- Ganti `portfolio` kalau kamu memberi nama repo berbeda.
- Tanda `$` tidak ikut disalin. Baris yang diawali `#` cuma penjelasan, aman kalau ikut tersalin.
- Kalau di Windows, pakai **Git Bash** (bukan CMD/PowerShell) supaya semua perintah di sini berlaku sama.

---

# BAGIAN 0 — PERSIAPAN SEKALI SEUMUR HIDUP

## 0.1 Cek Git sudah terpasang

```bash
git --version
```

Kalau muncul `git version 2.x.x`, lanjut. Kalau muncul `command not found`:

```bash
# Windows  → unduh dan pasang dari https://git-scm.com/download/win
# macOS
brew install git
# Ubuntu / Debian / WSL
sudo apt update && sudo apt install git -y
```

## 0.2 Kenalkan identitasmu ke Git

Wajib, sekali saja. Tanpa ini `git commit` akan menolak jalan.

```bash
git config --global user.name "Handoyo"
git config --global user.email "handoyoofficial17@gmail.com"
```

Cek hasilnya:

```bash
git config --global --list
```

## 0.3 Setelan yang menyelamatkan dari banyak error

```bash
# Nama branch utama selalu "main", bukan "master"
git config --global init.defaultBranch main

# Kalau git pull bingung mau merge atau rebase, pilih merge
git config --global pull.rebase false

# Windows: cegah kekacauan akhir baris CRLF/LF
git config --global core.autocrlf true

# macOS / Linux:
git config --global core.autocrlf input

# Editor pesan commit jadi nano (lebih mudah daripada vim)
git config --global core.editor "nano"

# Warna output biar mudah dibaca
git config --global color.ui auto
```

## 0.4 Simpan login supaya tidak ditanya terus

```bash
# Windows
git config --global credential.helper manager

# macOS
git config --global credential.helper osxkeychain

# Linux (menyimpan 8 jam di memori)
git config --global credential.helper "cache --timeout=28800"
```

## 0.5 Buat Personal Access Token (PAT) — pengganti password

GitHub sudah **tidak menerima password akun** saat `git push`. Kamu butuh token.

1. Buka <https://github.com/settings/tokens>
2. **Generate new token → Tokens (classic)**
3. Note: `laptop-handoyo` · Expiration: `90 days` atau `No expiration`
4. Centang scope: **`repo`** (cukup itu saja untuk repo publik maupun privat)
5. **Generate token** → salin token yang muncul (diawali `ghp_...`)
6. **Simpan di tempat aman.** Token ini hanya ditampilkan satu kali.

Saat nanti Git meminta:
```
Username: USERNAME          ← username GitHub kamu
Password: ghp_xxxxxxxxxxxx  ← TEMPEL TOKEN, bukan password akun
```

> Di terminal, kursor tidak bergerak saat kamu menempel password. Itu normal. Tempel lalu tekan Enter.

---

# BAGIAN 1 — UNGGAH PERTAMA KALI KE GITHUB

## 1.1 Buat repo kosong di GitHub

Buka <https://github.com/new> lalu isi:

| Kolom | Isi |
|---|---|
| Repository name | `portfolio` |
| Description | `Portofolio pribadi — AI & System Engineer` |
| Visibility | **Public** (wajib publik kalau mau pakai GitHub Pages gratis) |
| Add a README file | **JANGAN dicentang** |
| Add .gitignore | **None** |
| Choose a license | **None** |

Klik **Create repository**. Kalau ketiga opsi terakhir tidak dicentang, kamu dapat halaman berisi perintah — abaikan, pakai panduan di bawah ini saja.

> **Kenapa README jangan dicentang?** Karena repo jadi tidak kosong, dan `git push` pertama akan ditolak dengan error `rejected — fetch first`. Kalau terlanjur dicentang, lompat ke **§5.2**.

## 1.2 Masuk ke folder proyek

```bash
# Sesuaikan lokasinya. Contoh kalau folder ada di Downloads:
cd ~/Downloads/portfolio-handoyo

# Windows Git Bash, kalau ada di D:\Projects\portfolio-handoyo
cd /d/Projects/portfolio-handoyo
```

Pastikan kamu di folder yang benar:

```bash
pwd     # tampilkan lokasi saat ini
ls -la  # harus terlihat index.html, admin.html, assets, supabase, README.md
```

> Kalau `ls` tidak menampilkan `index.html`, kamu salah folder. Jangan lanjut.

## 1.3 Buat file .gitignore

Supaya sampah sistem tidak ikut terunggah:

```bash
cat > .gitignore <<'EOF'
# Sampah sistem operasi
.DS_Store
Thumbs.db
desktop.ini

# Editor
.vscode/
.idea/
*.swp

# Dependensi & build
node_modules/
dist/
.vercel/
.netlify/

# Rahasia — jangan pernah diunggah
.env
.env.local
*.key
service_role*
EOF
```

## 1.4 Tujuh perintah inti — unggah pertama

Jalankan berurutan, satu per satu:

```bash
git init
```
```bash
git add .
```
```bash
git status
```
> Baca dulu keluarannya. Semua file harus berwarna hijau di bawah `Changes to be committed`. Kalau ada `node_modules` atau `.env` di situ, batalkan dengan `git reset` lalu perbaiki `.gitignore`.

```bash
git commit -m "Portofolio Handoyo: rilis pertama"
```
```bash
git branch -M main
```
```bash
git remote add origin https://github.com/USERNAME/portfolio.git
```
```bash
git push -u origin main
```

Masukkan username + token saat diminta. Selesai — refresh halaman GitHub, file-mu sudah ada di sana.

## 1.5 Verifikasi

```bash
git remote -v      # harus menunjuk ke repo kamu
git log --oneline  # harus ada 1 commit
git status         # harus "nothing to commit, working tree clean"
```

---

# BAGIAN 2 — SIKLUS HARIAN: EDIT LALU UNGGAH

Ini yang akan kamu pakai 95% waktu. Hafalkan empat baris ini.

```bash
git status
git add .
git commit -m "Tulis apa yang kamu ubah"
git push
```

Contoh nyata:

```bash
# Habis mengganti nomor WhatsApp di config.js
git add .
git commit -m "Perbarui nomor WhatsApp"
git push
```

```bash
# Habis menambah proyek baru di data.js
git add .
git commit -m "Tambah proyek deteksi harga pangan ke daftar riset"
git push
```

## 2.1 Kalau cuma mau unggah file tertentu

```bash
git add assets/js/config.js
git commit -m "Isi kredensial Supabase"
git push
```

```bash
# Beberapa file sekaligus
git add index.html assets/css/style.css
git commit -m "Rapikan jarak antar bagian di beranda"
git push
```

```bash
# Semua file di dalam satu folder
git add assets/
git commit -m "Perbarui aset"
git push
```

## 2.2 Lihat persis apa yang berubah sebelum commit

```bash
git diff                    # perubahan yang belum di-add
git diff --staged           # perubahan yang sudah di-add
git diff assets/css/style.css   # satu file saja
```

Tekan `q` untuk keluar dari tampilan diff.

## 2.3 Menulis pesan commit yang baik

```bash
# Baik — jelas apa yang berubah
git commit -m "Ganti warna aksen jadi biru elektrik"
git commit -m "Perbaiki tombol WhatsApp yang tertutup di layar HP"
git commit -m "Tambah tabel messages dan aturan RLS"

# Kurang berguna
git commit -m "update"
git commit -m "fix"
git commit -m "asdf"
```

Pesan panjang dengan penjelasan:

```bash
git commit -m "Perbaiki loader di Safari" -m "Safari tidak memicu event load saat halaman datang dari bfcache, jadi ditambahkan timeout pengaman 2,6 detik."
```

---

# BAGIAN 3 — MELIHAT KONDISI & RIWAYAT

```bash
git status                       # kondisi sekarang — jalankan sesering mungkin
git status -s                    # versi ringkas
git log --oneline                # daftar commit, satu baris per commit
git log --oneline --graph --all  # lengkap dengan percabangan
git log -5                       # 5 commit terakhir dengan detail
git log --stat                   # sekalian daftar file yang berubah
git log -p assets/js/app.js      # riwayat perubahan satu file
git show HEAD                    # isi lengkap commit terakhir
git show a1b2c3d                 # isi commit tertentu (pakai hash dari git log)
```

Keluar dari tampilan log: tekan `q`.

---

# BAGIAN 4 — MEMBATALKAN KESALAHAN

Bagian yang paling sering bikin panik. Cari kondisimu, jalankan perintahnya.

## 4.1 Salah edit file, belum di-add — mau balik ke versi terakhir

```bash
git restore assets/css/style.css   # satu file
git restore .                      # semua file
```

> Perubahanmu hilang permanen. Pastikan memang itu yang kamu mau.

## 4.2 Sudah `git add`, belum commit — mau batal add

```bash
git restore --staged assets/css/style.css   # satu file
git reset                                   # semua file (isi file tetap aman)
```

## 4.3 Sudah commit, belum push — mau ubah pesan commit

```bash
git commit --amend -m "Pesan yang benar"
```

## 4.4 Sudah commit, belum push — mau tambahkan file yang kelupaan

```bash
git add file-yang-kelupaan.html
git commit --amend --no-edit
```

## 4.5 Sudah commit, belum push — mau batalkan commitnya

```bash
# Batalkan commit, file tetap utuh dan tetap ter-add
git reset --soft HEAD~1

# Batalkan commit, file tetap utuh tapi tidak ter-add (paling sering dipakai)
git reset HEAD~1

# Batalkan commit DAN buang semua perubahannya — TIDAK BISA DIBATALKAN
git reset --hard HEAD~1
```

## 4.6 Sudah terlanjur push — mau membatalkan

Cara aman, membuat commit baru yang membalik perubahan:

```bash
git log --oneline           # catat hash commit yang mau dibatalkan
git revert a1b2c3d
git push
```

Cara paksa (hanya kalau repo dipakai sendirian):

```bash
git reset --hard HEAD~1
git push --force-with-lease
```

> Jangan pakai `--force` polos. `--force-with-lease` menolak jalan kalau ada perubahan orang lain yang belum kamu ambil.

## 4.7 Mau kembali ke kondisi persis seperti di GitHub

Membuang semua perubahan lokal:

```bash
git fetch origin
git reset --hard origin/main
git clean -fd
```

## 4.8 Menghapus file

```bash
# Hapus dari repo sekaligus dari komputer
git rm file-lama.html
git commit -m "Hapus halaman yang tidak dipakai"
git push

# Hapus dari repo tapi file tetap ada di komputer
git rm --cached rahasia.txt
echo "rahasia.txt" >> .gitignore
git commit -m "Keluarkan file rahasia dari repo"
git push
```

## 4.9 Mengganti nama / memindahkan file

```bash
git mv nama-lama.html nama-baru.html
git commit -m "Ganti nama halaman"
git push
```

## 4.10 Menyimpan sementara pekerjaan yang belum selesai

```bash
git stash                  # simpan dan bersihkan folder kerja
git stash list             # lihat daftar simpanan
git stash pop              # ambil kembali yang terakhir
git stash drop             # buang simpanan terakhir
git stash clear            # buang semua simpanan
```

## 4.11 Terjebak di editor Vim saat commit

Layar hitam penuh tulisan, keyboard seperti tidak berfungsi:

```
Tekan  Esc  lalu ketik  :wq  lalu Enter    → simpan dan keluar
Tekan  Esc  lalu ketik  :q!  lalu Enter    → batal dan keluar
```

Cegah kejadian ini terulang:

```bash
git config --global core.editor "nano"
```

Di nano: `Ctrl+O` lalu Enter untuk simpan, `Ctrl+X` untuk keluar.

---

# BAGIAN 5 — ERROR YANG PALING SERING MUNCUL

## 5.1 `fatal: not a git repository`

Kamu berada di folder yang salah.

```bash
pwd
ls -la          # apakah terlihat index.html?
cd ~/Downloads/portfolio-handoyo
```

## 5.2 `Updates were rejected because the remote contains work that you do not have`

Repo GitHub sudah berisi sesuatu (biasanya README yang terlanjur dicentang).

```bash
git pull origin main --allow-unrelated-histories
git push -u origin main
```

Kalau muncul konflik, lihat **§5.7**.

Atau kalau kamu yakin isi di GitHub tidak penting dan mau ditimpa:

```bash
git push -u origin main --force
```

## 5.3 `remote origin already exists`

```bash
git remote set-url origin https://github.com/USERNAME/portfolio.git
git remote -v
```

## 5.4 `Authentication failed` / `Support for password authentication was removed`

Kamu memasukkan password akun, bukan token. Buat token di **§0.5**, lalu:

```bash
# Hapus kredensial lama yang salah
# Windows: buka "Credential Manager" → Windows Credentials → hapus entri git:https://github.com
# macOS:
git credential-osxkeychain erase
host=github.com
protocol=https
# (tekan Enter dua kali)

# Lalu push lagi dan masukkan token
git push
```

Cara paling praktis, tempelkan token langsung ke URL remote:

```bash
git remote set-url origin https://USERNAME:ghp_TOKENKAMU@github.com/USERNAME/portfolio.git
git push
```

> Cara ini menyimpan token dalam bentuk teks biasa di `.git/config` di komputermu. Aman untuk laptop pribadi, jangan dipakai di komputer bersama.

## 5.5 `Please tell me who you are`

```bash
git config --global user.name "Handoyo"
git config --global user.email "handoyoofficial17@gmail.com"
git commit -m "Portofolio Handoyo: rilis pertama"
```

## 5.6 `error: failed to push some refs` / `fetch first`

Ada perubahan di GitHub yang belum ada di komputermu.

```bash
git pull origin main
git push
```

## 5.7 Muncul CONFLICT saat pull

Git menandai file bermasalah seperti ini:

```
<<<<<<< HEAD
versi dari komputermu
=======
versi dari GitHub
>>>>>>> origin/main
```

Cara membereskan:

```bash
git status              # lihat file mana yang konflik
```

Buka file itu, hapus ketiga baris penanda (`<<<<<<<`, `=======`, `>>>>>>>`), sisakan teks yang kamu mau. Lalu:

```bash
git add .
git commit -m "Selesaikan konflik"
git push
```

Kalau menyerah dan mau membatalkan pull:

```bash
git merge --abort
```

Kalau mau memilih salah satu versi secara total:

```bash
git checkout --ours nama-file.html    # pakai versi komputermu
git checkout --theirs nama-file.html  # pakai versi GitHub
git add nama-file.html
git commit -m "Selesaikan konflik"
```

## 5.8 `src refspec main does not match any`

Belum ada commit sama sekali.

```bash
git add .
git commit -m "Rilis pertama"
git push -u origin main
```

## 5.9 `filename too long` (Windows)

```bash
git config --system core.longpaths true
```

## 5.10 `LF will be replaced by CRLF` (Windows)

Ini peringatan, bukan error. Aman diabaikan. Kalau mau hilang:

```bash
git config --global core.autocrlf true
```

## 5.11 File besar ditolak (`file exceeds GitHub's file size limit`)

```bash
# Cari file terbesar
find . -type f -size +40M -not -path "./.git/*"

# Keluarkan dari repo
git rm --cached file-besar.mp4
echo "file-besar.mp4" >> .gitignore
git commit -m "Keluarkan file besar dari repo"
git push
```

## 5.12 Tidak sengaja push file rahasia

Ganti dulu kunci/token yang bocor di dasbor layanannya — itu langkah terpenting, karena file yang sudah terlanjur publik harus dianggap sudah bocor. Baru kemudian:

```bash
git rm --cached .env
echo ".env" >> .gitignore
git commit -m "Keluarkan file rahasia"
git push
```

> Riwayat commit lama tetap menyimpan isinya. Untuk portofolio ini kamu hanya perlu menaruh `anon key` Supabase — kunci itu memang dirancang untuk publik, jadi tidak masalah. Yang **tidak boleh** masuk repo adalah `service_role key`.

---

# BAGIAN 6 — BEKERJA DI LEBIH DARI SATU KOMPUTER

## 6.1 Ambil repo ke komputer baru

```bash
cd ~/Documents
git clone https://github.com/USERNAME/portfolio.git
cd portfolio
```

## 6.2 Kebiasaan wajib: tarik dulu sebelum kerja

```bash
git pull
```

Jalankan ini **setiap kali** mulai bekerja di komputer mana pun. Ini mencegah 90% konflik.

## 6.3 Sudah terlanjur edit sebelum pull

```bash
git stash
git pull
git stash pop
```

---

# BAGIAN 7 — BRANCH (KALAU MAU BEREKSPERIMEN)

Berguna saat kamu mau mencoba desain baru tanpa merusak situs yang sedang live.

```bash
git checkout -b desain-gelap      # buat branch baru dan pindah ke sana
# ... edit sepuasnya ...
git add .
git commit -m "Coba mode gelap"
git push -u origin desain-gelap
```

Vercel otomatis membuatkan link pratinjau khusus untuk branch ini, terpisah dari situs utama.

```bash
git branch                  # lihat semua branch, yang aktif ditandai *
git checkout main           # kembali ke branch utama
git merge desain-gelap      # gabungkan hasil eksperimen ke main
git push
git branch -d desain-gelap              # hapus branch lokal
git push origin --delete desain-gelap   # hapus branch di GitHub
```

Kalau eksperimennya gagal dan mau dibuang saja:

```bash
git checkout main
git branch -D desain-gelap
```

---

# BAGIAN 8 — HOSTING & LINK UNTUK LINKEDIN

## 8.1 Vercel (rekomendasi — tanpa perintah terminal)

1. Buka <https://vercel.com> → **Continue with GitHub**
2. **Add New → Project** → pilih repo `portfolio` → **Import**
3. Framework Preset: **Other** · Build Command: **kosongkan** · Output Directory: **kosongkan**
4. **Deploy** → tunggu sekitar 30 detik
5. **Settings → Domains → Edit** → ubah jadi `handoyo` supaya alamatnya `https://handoyo.vercel.app`

Setelah ini, tiap `git push` otomatis memperbarui situs. Tidak ada perintah tambahan.

## 8.2 Vercel lewat terminal (kalau lebih suka begitu)

```bash
npm i -g vercel
vercel login
cd ~/Downloads/portfolio-handoyo
vercel            # pratinjau
vercel --prod     # publikasikan
```

## 8.3 Netlify tanpa GitHub sama sekali

Seret folder `portfolio-handoyo` ke <https://app.netlify.com/drop>. Selesai. Ganti nama situs lewat **Site configuration → Change site name**.

Lewat terminal:

```bash
npm i -g netlify-cli
netlify login
cd ~/Downloads/portfolio-handoyo
netlify deploy --prod --dir .
```

## 8.4 GitHub Pages

Tanpa perintah: **Settings → Pages → Source: Deploy from a branch → main → / (root) → Save**.

Alamatnya `https://USERNAME.github.io/portfolio/`. Tunggu 1–2 menit sampai aktif.

## 8.5 Cek situs sudah hidup

```bash
curl -I https://handoyo.vercel.app
```

Cari baris `HTTP/2 200`. Kalau `404`, deploy belum selesai atau folder outputnya salah.

## 8.6 Pasang link di LinkedIn

Setelah dapat alamat, isi **tiga** tempat ini:

1. Profil → **Edit intro** → kolom **Website** → Link: `https://handoyo.vercel.app`, Label: `Portfolio`
2. Profil → **Add profile section → Recommended → Add featured → Add a link** → tempel URL yang sama
3. Bagian **About**, baris terakhir: `Portofolio: handoyo.vercel.app`

Lalu buka <https://www.linkedin.com/post-inspector/>, tempel URL-mu, klik **Inspect**. Ini memaksa LinkedIn memuat ulang gambar pratinjau. Jalankan tiap kali kamu mengganti `assets/og-cover.png`.

---

# BAGIAN 9 — ALUR KERJA HARIAN LENGKAP

Skenario nyata: kamu mau memperbarui isi portofolio.

```bash
# 1 — Masuk ke folder
cd ~/Downloads/portfolio-handoyo

# 2 — Ambil versi terbaru
git pull

# 3 — Nyalakan pratinjau lokal
python3 -m http.server 5173
# Buka http://localhost:5173 di browser
# Hentikan dengan Ctrl+C kalau sudah selesai

# 4 — Edit filenya lewat VS Code atau editor apa pun

# 5 — Periksa apa saja yang berubah
git status
git diff

# 6 — Simpan dan unggah
git add .
git commit -m "Perbarui bagian riset dengan publikasi terbaru"
git push

# 7 — Tunggu ±30 detik, buka situsmu. Sudah berubah.
```

---

# BAGIAN 10 — LEMBAR CONTEKAN

| Yang mau kamu lakukan | Perintah |
|---|---|
| Lihat kondisi sekarang | `git status` |
| Lihat apa yang berubah | `git diff` |
| Siapkan semua file | `git add .` |
| Simpan perubahan | `git commit -m "pesan"` |
| Unggah ke GitHub | `git push` |
| Ambil dari GitHub | `git pull` |
| Lihat riwayat | `git log --oneline` |
| Batalkan edit satu file | `git restore namafile` |
| Batalkan `git add` | `git reset` |
| Ubah pesan commit terakhir | `git commit --amend -m "pesan baru"` |
| Batalkan commit terakhir (file aman) | `git reset HEAD~1` |
| Buang semua, samakan dengan GitHub | `git fetch origin && git reset --hard origin/main` |
| Simpan pekerjaan sementara | `git stash` |
| Ambil lagi simpanan | `git stash pop` |
| Buat branch baru | `git checkout -b nama-branch` |
| Pindah branch | `git checkout main` |
| Lihat alamat remote | `git remote -v` |
| Ganti alamat remote | `git remote set-url origin URL-BARU` |
| Keluar dari layar log/diff | tekan `q` |
| Keluar dari Vim | `Esc` lalu `:wq` lalu Enter |

---

# BAGIAN 11 — TIGA PERINTAH YANG PERLU KEHATI-HATIAN

Bukan larangan — ketiganya berguna. Tapi ketiganya membuang data tanpa bisa dibatalkan, jadi baca dulu sebelum menjalankan.

```bash
git reset --hard        # membuang semua perubahan yang belum di-commit
git clean -fd           # menghapus semua file yang belum pernah di-add
git push --force        # menimpa riwayat di GitHub
```

Kebiasaan yang membuatmu aman:

- Jalankan `git status` sebelum perintah apa pun yang mengandung `reset` atau `clean`.
- Ganti `--force` dengan `--force-with-lease`.
- Kalau ragu, commit dulu. Commit yang jelek masih jauh lebih baik daripada pekerjaan yang hilang.

## Jaring pengaman: commit yang hilang biasanya masih bisa ditemukan

```bash
git reflog
```

Perintah ini menampilkan **semua** posisi HEAD selama 90 hari terakhir, termasuk commit yang sudah kamu buang dengan `reset --hard`. Catat hash-nya, lalu:

```bash
git reset --hard a1b2c3d
```

Selama kamu pernah melakukan `git commit`, pekerjaanmu hampir selalu bisa dikembalikan.
