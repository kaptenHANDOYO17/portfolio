-- ============================================================
-- Portofolio Handoyo — skema Supabase v2
-- Aman dijalankan berulang kali. Kalau kamu sudah pernah
-- menjalankan versi 1, jalankan saja file ini lagi: tabel lama
-- tidak akan rusak, kolom baru ditambahkan, data awal tidak dobel.
--
-- Cara pakai: Supabase Dashboard → SQL Editor → New query → Run
-- ============================================================


-- ============================================================
-- 1. TABEL
-- ============================================================

create table if not exists public.profile (
  id          uuid primary key default gen_random_uuid(),
  full_name   text default 'Handoyo',
  headline    text default 'AI & System Engineer',
  about       text,
  status      text default 'Terbuka untuk kolaborasi',
  avatar_url  text,
  updated_at  timestamptz default now()
);

create table if not exists public.highlights (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  sort_order int default 0
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  kicker text,
  title  text not null,
  body   text,
  items  text[] default '{}',
  sort_order int default 0
);

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null,
  degree text,
  period text,
  note   text,
  sort_order int default 0
);

create table if not exists public.research (
  id uuid primary key default gen_random_uuid(),
  type text,
  title text not null,
  subtitle text,
  body text,
  url text,
  sort_order int default 0
);

create table if not exists public.awards (
  id uuid primary key default gen_random_uuid(),
  kind text,
  title text not null,
  subtitle text,
  issuer text,
  year text,
  sort_order int default 0
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text not null,
  message text not null,
  created_at timestamptz default now()
);

-- ---------- BARU: karya / proyek ----------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title       text not null,
  summary     text,
  role        text,          -- peranmu: "Pengembang tunggal", "Ketua tim", dst
  year        text,
  stack       text[] default '{}',
  url         text,          -- tautan situs / demo
  repo_url    text,          -- tautan repositori
  image_url   text,          -- tangkapan layar
  featured    boolean default false,
  sort_order  int default 0,
  created_at  timestamptz default now()
);

-- ---------- BARU: galeri kegiatan & sertifikat ----------
create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  title       text not null,
  caption     text,
  category    text default 'Kegiatan',   -- Kegiatan | Sertifikat | Proyek | Organisasi
  image_url   text not null,
  taken_on    text,          -- bebas: "Maret 2025"
  sort_order  int default 0,
  created_at  timestamptz default now()
);


-- ============================================================
-- 2. KOLOM TAMBAHAN UNTUK PUBLIKASI
--    (dijalankan terpisah supaya instalasi lama ikut terbarui)
-- ============================================================

alter table public.research add column if not exists authors    text;
alter table public.research add column if not exists venue      text;   -- konferensi / jurnal
alter table public.research add column if not exists year       text;
alter table public.research add column if not exists status     text;   -- Sedang berjalan | Dalam review | Terbit
alter table public.research add column if not exists pdf_url    text;
alter table public.research add column if not exists doi        text;
alter table public.research add column if not exists image_url  text;
alter table public.research add column if not exists keywords   text[] default '{}';

alter table public.profile  add column if not exists avatar_url text;


-- ============================================================
-- 3. ROW LEVEL SECURITY
--    Pengaman sesungguhnya. Kunci anon boleh dipublikasikan
--    justru karena aturan di bawah ini yang menentukan siapa boleh apa.
-- ============================================================

do $$
declare t text;
begin
  foreach t in array array[
    'profile','highlights','skills','education','research','awards','projects','gallery'
  ]
  loop
    execute format('alter table public.%I enable row level security', t);

    execute format('drop policy if exists "baca publik" on public.%I', t);
    execute format(
      'create policy "baca publik" on public.%I for select to anon, authenticated using (true)', t);

    execute format('drop policy if exists "kelola oleh pemilik" on public.%I', t);
    execute format(
      'create policy "kelola oleh pemilik" on public.%I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- Pesan masuk: publik hanya boleh mengirim, tidak boleh membaca.
alter table public.messages enable row level security;

drop policy if exists "kirim pesan publik" on public.messages;
create policy "kirim pesan publik" on public.messages
  for insert to anon, authenticated with check (true);

drop policy if exists "baca pesan pemilik" on public.messages;
create policy "baca pesan pemilik" on public.messages
  for select to authenticated using (true);

drop policy if exists "hapus pesan pemilik" on public.messages;
create policy "hapus pesan pemilik" on public.messages
  for delete to authenticated using (true);


-- ============================================================
-- 4. STORAGE — tempat menyimpan foto & sertifikat
-- ============================================================

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do update set public = true;

drop policy if exists "media baca publik" on storage.objects;
create policy "media baca publik" on storage.objects
  for select to anon, authenticated using (bucket_id = 'media');

drop policy if exists "media unggah pemilik" on storage.objects;
create policy "media unggah pemilik" on storage.objects
  for insert to authenticated with check (bucket_id = 'media');

drop policy if exists "media ubah pemilik" on storage.objects;
create policy "media ubah pemilik" on storage.objects
  for update to authenticated using (bucket_id = 'media');

drop policy if exists "media hapus pemilik" on storage.objects;
create policy "media hapus pemilik" on storage.objects
  for delete to authenticated using (bucket_id = 'media');


-- ============================================================
-- 5. DATA AWAL — hanya diisi kalau tabelnya masih kosong
-- ============================================================

insert into public.profile (about)
select 'Mahasiswa Teknik Komputer di Universitas Diponegoro dengan minat mendalam pada pengembangan sistem, computer vision, dan infrastruktur database.

Terbiasa memadukan pendekatan riset akademis dengan rekayasa perangkat lunak untuk menghasilkan solusi yang efisien dan berdampak nyata.'
where not exists (select 1 from public.profile);

insert into public.highlights (label, sort_order)
select * from (values
  ('Computer Vision / YOLO', 1),
  ('Verilog & Sistem Digital', 2),
  ('Supabase & PostgreSQL', 3),
  ('Cisco CCNA', 4),
  ('LaTeX & Penulisan Ilmiah', 5)
) as v(label, sort_order)
where not exists (select 1 from public.highlights);

insert into public.skills (kicker, title, body, items, sort_order)
select * from (values
  ('Bahasa inti','Pemrograman','Bahasa yang saya pakai untuk membangun, bukan sekadar mencoba.','{Python,C++,Verilog,SQL}'::text[],1),
  ('AI','Computer Vision','Membangun pipeline deteksi objek: pelabelan data, pelatihan, evaluasi, sampai inferensi.','{YOLO,"Deteksi objek","Pelacakan otomatis"}'::text[],2),
  ('Backend','Database & API','Skema relasional yang rapi, autentikasi, dan aturan akses baris.','{Supabase,PostgreSQL,RLS,REST}'::text[],3),
  ('Jaringan','Networking & Security','Dasar routing dan keamanan jaringan bersertifikasi Cisco.','{Routing,Switching,Wireless,"Security Fundamentals"}'::text[],4),
  ('Dokumentasi','Penulisan teknis','Menyusun naskah ilmiah dan dokumentasi sistem yang bisa dibaca ulang setahun kemudian.','{LaTeX,"Metodologi riset"}'::text[],5),
  ('Kolaborasi','Kerja tim lintas bidang','Terbiasa memimpin dan berkolaborasi di tim akademik lintas disiplin.','{"Bahasa Indonesia",English,Jawa}'::text[],6)
) as v(kicker,title,body,items,sort_order)
where not exists (select 1 from public.skills);

insert into public.education (institution, degree, period, note, sort_order)
select * from (values
  ('Universitas Diponegoro','S.T. Teknik Komputer','2024 — sekarang','Fokus pada perancangan sistem komputer, kecerdasan buatan, dan jaringan.',1),
  ('SMA Negeri 1 Slawi','MIPA','2021 — 2024','',2),
  ('SMP Negeri 1 Adiwerna','','','',3)
) as v(institution,degree,period,note,sort_order)
where not exists (select 1 from public.education);

insert into public.awards (kind, title, subtitle, issuer, year, sort_order)
select * from (values
  ('Kompetisi','Finalis Nasional','Sociology Essay Competition','Universitas Mataram','2025',1),
  ('Sertifikasi','Cisco CCNA','Switching, Routing & Wireless Essentials','Cisco Networking Academy','',2),
  ('Sertifikasi','Cisco CCNA','Introduction to Networks','Cisco Networking Academy','',3),
  ('Penghargaan','Terbaik 2','Duta Anti Merokok','','',4),
  ('Olahraga','Juara 3','Tenis Meja POPDA','','',5),
  ('Penghargaan','Harapan 2','Jambore Konselor Sebaya','','',6)
) as v(kind,title,subtitle,issuer,year,sort_order)
where not exists (select 1 from public.awards);

insert into public.research (type, title, subtitle, body, status, venue, year, authors, keywords, sort_order)
select
  'Publikasi',
  'Food Price Spike Detection in Indonesia',
  'A Comparative Study of Deep Learning Architectures and Spatiotemporal Price Propagation Analysis',
  'Membandingkan beberapa arsitektur deep learning untuk mendeteksi lonjakan harga pangan, sekaligus memetakan bagaimana lonjakan itu merambat antarwilayah dari waktu ke waktu. Tujuannya sederhana: memberi sinyal lebih awal sebelum harga terlanjur melonjak di tingkat konsumen.',
  'Sedang berjalan',
  'Naskah dalam penyusunan',
  '2026',
  'Handoyo',
  '{"Deep learning","Deret waktu","Ketahanan pangan","Analisis spasiotemporal"}'::text[],
  1
where not exists (select 1 from public.research);

insert into public.projects (title, summary, role, year, stack, url, repo_url, featured, sort_order)
select * from (values
  ('Portofolio Interaktif',
   'Situs portofolio satu halaman dengan panel admin: konten, galeri, dan publikasi bisa diperbarui langsung dari dasbor tanpa menyentuh kode.',
   'Perancang & pengembang','2026',
   '{HTML,CSS,JavaScript,Supabase}'::text[],
   '','', true, 1)
) as v(title,summary,role,year,stack,url,repo_url,featured,sort_order)
where not exists (select 1 from public.projects);
