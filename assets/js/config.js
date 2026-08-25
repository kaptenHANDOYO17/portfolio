/* ============================================================
   SATU-SATUNYA FILE YANG PERLU KAMU EDIT UNTUK GO-LIVE.
   Kunci anon Supabase memang dirancang untuk dipublikasikan,
   asalkan Row Level Security (RLS) aktif — lihat supabase/schema.sql.
   ============================================================ */

window.CONFIG = {
  /* --- Supabase (kosongkan kalau belum siap: situs tetap jalan pakai data bawaan) --- */
  SUPABASE_URL:      "",   // contoh: "https://abcdefgh.supabase.co"
  SUPABASE_ANON_KEY: "",   // contoh: "eyJhbGciOiJIUzI1NiIsInR5cCI6..."

  /* --- Kontak --- */
  WHATSAPP:  "62895378169126",              // format internasional, tanpa + dan tanpa spasi
  WA_TEXT:   "Halo Handoyo, saya melihat portofolio Anda dan ingin berdiskusi.",
  EMAIL:     "handoyoofficial17@gmail.com",
  LINKEDIN:  "https://www.linkedin.com/in/handoyo-handoyo-960b893bb",
  GITHUB:    "https://github.com/",
  LOCATION:  "Semarang, Jawa Tengah, Indonesia",

  /* --- Perilaku --- */
  LOADER_MS: 620   // durasi animasi loading pindah halaman (ms)
};

/* Tautan WhatsApp siap pakai */
window.CONFIG.WA_LINK =
  "https://wa.me/" + window.CONFIG.WHATSAPP + "?text=" + encodeURIComponent(window.CONFIG.WA_TEXT);
