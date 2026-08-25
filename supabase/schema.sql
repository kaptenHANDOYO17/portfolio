-- ============================================================
-- Portofolio Handoyo — skema Supabase
-- Jalankan sekali di: Supabase Dashboard → SQL Editor → New query → Run
-- ============================================================

-- ---------- TABEL ----------
create table if not exists public.profile (
  id          uuid primary key default gen_random_uuid(),
  full_name   text default 'Handoyo',
  headline    text default 'AI & System Engineer',
  about       text,
  status      text default 'Terbuka untuk kolaborasi',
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

-- Pesan dari form kontak: publik boleh menulis, hanya kamu yang boleh membaca.
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact text not null,
  message text not null,
  created_at timestamptz default now()
);

-- ---------- ROW LEVEL SECURITY ----------
-- Ini pengaman sesungguhnya. Kunci anon boleh dipublikasikan
-- justru karena aturan di bawah ini yang menentukan siapa boleh apa.
alter table public.profile    enable row level security;
alter table public.highlights enable row level security;
alter table public.skills     enable row level security;
alter table public.education  enable row level security;
alter table public.research   enable row level security;
alter table public.awards     enable row level security;
alter table public.messages   enable row level security;

-- Konten portofolio: siapa pun boleh membaca, hanya yang login boleh mengubah.
do $$
declare t text;
begin
  foreach t in array array['profile','highlights','skills','education','research','awards']
  loop
    execute format('drop policy if exists "baca publik" on public.%I', t);
    execute format('create policy "baca publik" on public.%I for select to anon, authenticated using (true)', t);

    execute format('drop policy if exists "kelola oleh pemilik" on public.%I', t);
    execute format('create policy "kelola oleh pemilik" on public.%I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- Pesan masuk: publik hanya boleh mengirim, tidak boleh membaca.
drop policy if exists "kirim pesan publik" on public.messages;
create policy "kirim pesan publik" on public.messages
  for insert to anon, authenticated with check (true);

drop policy if exists "baca pesan pemilik" on public.messages;
create policy "baca pesan pemilik" on public.messages
  for select to authenticated using (true);

drop policy if exists "hapus pesan pemilik" on public.messages;
create policy "hapus pesan pemilik" on public.messages
  for delete to authenticated using (true);

-- ---------- DATA AWAL ----------
insert into public.profile (about) values (
'Mahasiswa Teknik Komputer di Universitas Diponegoro dengan minat mendalam pada pengembangan sistem, computer vision, dan infrastruktur database.

Terbiasa memadukan pendekatan riset akademis dengan rekayasa perangkat lunak untuk menghasilkan solusi yang efisien dan berdampak nyata.'
) on conflict do nothing;

insert into public.highlights (label, sort_order) values
  ('Computer Vision / YOLO', 1),
  ('Verilog & Sistem Digital', 2),
  ('Supabase & PostgreSQL', 3),
  ('Cisco CCNA', 4),
  ('LaTeX & Penulisan Ilmiah', 5);

insert into public.skills (kicker, title, body, items, sort_order) values
  ('Bahasa inti','Pemrograman','Bahasa yang saya pakai untuk membangun, bukan sekadar mencoba.','{Python,C++,Verilog,SQL}',1),
  ('AI','Computer Vision','Membangun pipeline deteksi objek: pelabelan data, pelatihan, evaluasi, sampai inferensi.','{YOLO,"Deteksi objek","Pelacakan otomatis"}',2),
  ('Backend','Database & API','Skema relasional yang rapi, autentikasi, dan aturan akses baris.','{Supabase,PostgreSQL,RLS,REST}',3),
  ('Jaringan','Networking & Security','Dasar routing dan keamanan jaringan bersertifikasi Cisco.','{Routing,Switching,Wireless,"Security Fundamentals"}',4),
  ('Dokumentasi','Penulisan teknis','Menyusun naskah ilmiah dan dokumentasi sistem yang bisa dibaca ulang setahun kemudian.','{LaTeX,"Metodologi riset"}',5),
  ('Kolaborasi','Kerja tim lintas bidang','Terbiasa memimpin dan berkolaborasi di tim akademik lintas disiplin.','{"Bahasa Indonesia",English,Jawa}',6);

insert into public.education (institution, degree, period, note, sort_order) values
  ('Universitas Diponegoro','S.T. Teknik Komputer','2024 — sekarang','Fokus pada perancangan sistem komputer, kecerdasan buatan, dan jaringan.',1),
  ('SMA Negeri 1 Slawi','MIPA','2021 — 2024','',2),
  ('SMP Negeri 1 Adiwerna','','','',3);

insert into public.research (type, title, subtitle, body, sort_order) values
  ('Publikasi · sedang berjalan',
   'Food Price Spike Detection in Indonesia',
   'A Comparative Study of Deep Learning Architectures and Spatiotemporal Price Propagation Analysis',
   'Membandingkan beberapa arsitektur deep learning untuk mendeteksi lonjakan harga pangan, sekaligus memetakan bagaimana lonjakan itu merambat antarwilayah dari waktu ke waktu. Tujuannya sederhana: memberi sinyal lebih awal sebelum harga terlanjur melonjak di tingkat konsumen.',
   1);

insert into public.awards (kind, title, subtitle, issuer, year, sort_order) values
  ('Kompetisi','Finalis Nasional','Sociology Essay Competition','Universitas Mataram','2025',1),
  ('Sertifikasi','Cisco CCNA','Switching, Routing & Wireless Essentials','Cisco Networking Academy','',2),
  ('Sertifikasi','Cisco CCNA','Introduction to Networks','Cisco Networking Academy','',3),
  ('Penghargaan','Terbaik 2','Duta Anti Merokok','','',4),
  ('Olahraga','Juara 3','Tenis Meja POPDA','','',5),
  ('Penghargaan','Harapan 2','Jambore Konselor Sebaya','','',6);
