/* ============================================================
   Lapisan data.
   Halaman publik TIDAK memuat SDK Supabase (±40 KB) — cukup
   fetch ke REST endpoint. Ringan, dan tetap kena RLS.
   Kalau Supabase belum diisi / gagal, dipakai DATA bawaan
   supaya situs tidak pernah tampil kosong.
   ============================================================ */

window.FALLBACK = {
  highlights: [
    { label: "Computer Vision / YOLO" },
    { label: "Verilog & Sistem Digital" },
    { label: "Supabase & PostgreSQL" },
    { label: "Cisco CCNA" },
    { label: "LaTeX & Penulisan Ilmiah" }
  ],

  education: [
    { institution: "Universitas Diponegoro", degree: "S.T. Teknik Komputer", period: "2024 — sekarang",
      note: "Fokus pada perancangan sistem komputer, kecerdasan buatan, dan jaringan." },
    { institution: "SMA Negeri 1 Slawi", degree: "MIPA", period: "2021 — 2024", note: "" },
    { institution: "SMP Negeri 1 Adiwerna", degree: "", period: "", note: "" }
  ],

  skills: [
    { kicker: "Bahasa inti", title: "Pemrograman", body: "Bahasa yang saya pakai untuk membangun, bukan sekadar mencoba.",
      items: ["Python", "C++", "Verilog", "SQL"] },
    { kicker: "AI", title: "Computer Vision", body: "Membangun pipeline deteksi objek: pelabelan data, pelatihan, evaluasi, sampai inferensi.",
      items: ["YOLO", "Deteksi objek", "Pelacakan otomatis"] },
    { kicker: "Backend", title: "Database & API", body: "Skema relasional yang rapi, autentikasi, dan aturan akses baris.",
      items: ["Supabase", "PostgreSQL", "RLS", "REST"] },
    { kicker: "Jaringan", title: "Networking & Security", body: "Dasar routing dan keamanan jaringan bersertifikasi Cisco.",
      items: ["Routing", "Switching", "Wireless", "Security Fundamentals"] },
    { kicker: "Dokumentasi", title: "Penulisan teknis", body: "Menyusun naskah ilmiah dan dokumentasi sistem yang bisa dibaca ulang setahun kemudian.",
      items: ["LaTeX", "Metodologi riset"] },
    { kicker: "Kolaborasi", title: "Kerja tim lintas bidang", body: "Terbiasa memimpin dan berkolaborasi di tim akademik lintas disiplin.",
      items: ["Bahasa Indonesia", "English", "Jawa"] }
  ],

  research: [
    { type: "Publikasi · sedang berjalan",
      title: "Food Price Spike Detection in Indonesia",
      subtitle: "A Comparative Study of Deep Learning Architectures and Spatiotemporal Price Propagation Analysis",
      body: "Membandingkan beberapa arsitektur deep learning untuk mendeteksi lonjakan harga pangan, sekaligus memetakan bagaimana lonjakan itu merambat antarwilayah dari waktu ke waktu. Tujuannya sederhana: memberi sinyal lebih awal sebelum harga terlanjur melonjak di tingkat konsumen.",
      url: "" }
  ],

  awards: [
    { title: "Finalis Nasional", subtitle: "Sociology Essay Competition", issuer: "Universitas Mataram", year: "2025", kind: "Kompetisi" },
    { title: "Cisco CCNA", subtitle: "Switching, Routing & Wireless Essentials", issuer: "Cisco Networking Academy", year: "", kind: "Sertifikasi" },
    { title: "Cisco CCNA", subtitle: "Introduction to Networks", issuer: "Cisco Networking Academy", year: "", kind: "Sertifikasi" },
    { title: "Terbaik 2", subtitle: "Duta Anti Merokok", issuer: "", year: "", kind: "Penghargaan" },
    { title: "Juara 3", subtitle: "Tenis Meja POPDA", issuer: "", year: "", kind: "Olahraga" },
    { title: "Harapan 2", subtitle: "Jambore Konselor Sebaya", issuer: "", year: "", kind: "Penghargaan" }
  ]
};

/* ---------- Klien REST minimalis ---------- */
window.DB = (function () {
  const url = (window.CONFIG.SUPABASE_URL || "").replace(/\/+$/, "");
  const key = window.CONFIG.SUPABASE_ANON_KEY || "";
  const enabled = Boolean(url && key);

  async function select(table, query) {
    if (!enabled) return null;
    try {
      const res = await fetch(`${url}/rest/v1/${table}?${query || "select=*"}`, {
        headers: { apikey: key, Authorization: `Bearer ${key}` }
      });
      if (!res.ok) return null;
      const rows = await res.json();
      return Array.isArray(rows) && rows.length ? rows : null;
    } catch (_) {
      return null;
    }
  }

  async function insert(table, row) {
    if (!enabled) throw new Error("offline");
    const res = await fetch(`${url}/rest/v1/${table}`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        Prefer: "return=minimal"
      },
      body: JSON.stringify(row)
    });
    if (!res.ok) throw new Error(await res.text());
    return true;
  }

  return { enabled, select, insert };
})();
