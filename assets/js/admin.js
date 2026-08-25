/* ============================================================
   admin.js — Supabase Auth + CRUD generik untuk semua modul.
   Keamanan sebenarnya ada di RLS (lihat supabase/schema.sql):
   halaman ini hanya antarmuka, bukan penjaga pintu.
   ============================================================ */
(function () {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const C = window.CONFIG;

  if (!C.SUPABASE_URL || !C.SUPABASE_ANON_KEY) {
    $("#gateMsg").className = "msg err";
    $("#gateMsg").textContent = "Isi SUPABASE_URL dan SUPABASE_ANON_KEY di assets/js/config.js dulu.";
    $("#loginBtn").disabled = true;
    return;
  }

  const sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);

  /* Definisi modul: tabel + kolom yang bisa diedit */
  const MODULES = [
    { key: "highlights", label: "Highlights", title: "label",
      fields: [ ["label","Label",  "text"], ["sort_order","Urutan","number"] ] },

    { key: "skills", label: "Keahlian", title: "title",
      fields: [ ["kicker","Kategori","text"], ["title","Judul","text"],
                ["body","Deskripsi","area"], ["items","Item (pisahkan dengan koma)","text"],
                ["sort_order","Urutan","number"] ] },

    { key: "education", label: "Pendidikan", title: "institution",
      fields: [ ["institution","Institusi","text"], ["degree","Jenjang / jurusan","text"],
                ["period","Periode","text"], ["note","Catatan","area"],
                ["sort_order","Urutan","number"] ] },

    { key: "research", label: "Riset", title: "title",
      fields: [ ["type","Jenis","text"], ["title","Judul","text"], ["subtitle","Subjudul","text"],
                ["body","Ringkasan","area"], ["url","Tautan naskah","text"],
                ["sort_order","Urutan","number"] ] },

    { key: "awards", label: "Penghargaan", title: "title",
      fields: [ ["kind","Kategori","text"], ["title","Judul","text"], ["subtitle","Keterangan","text"],
                ["issuer","Penyelenggara","text"], ["year","Tahun","text"],
                ["sort_order","Urutan","number"] ] },

    { key: "profile", label: "Profil", title: "full_name", single: true,
      fields: [ ["full_name","Nama","text"], ["headline","Headline","text"],
                ["about","Tentang (pisahkan paragraf dengan baris kosong)","area"],
                ["status","Status ketersediaan","text"] ] },

    { key: "messages", label: "Pesan masuk", title: "name", readonly: true,
      fields: [ ["name","Nama","text"], ["contact","Kontak","text"], ["message","Pesan","area"] ] }
  ];

  let active = MODULES[0];
  let editingId = null;

  /* ---------------- Auth ---------------- */
  async function boot() {
    const { data } = await sb.auth.getSession();
    if (data.session) enter(data.session.user);
  }

  function enter(user) {
    $("#gate").classList.add("hide");
    $("#dash").classList.remove("hide");
    $("#who").textContent = "Masuk sebagai " + user.email;
    renderTabs();
    loadRows();
  }

  $("#loginBtn").addEventListener("click", async () => {
    const msg = $("#gateMsg");
    msg.className = "msg"; msg.textContent = "Memeriksa…";
    const { data, error } = await sb.auth.signInWithPassword({
      email: $("#email").value.trim(), password: $("#password").value
    });
    if (error) { msg.className = "msg err"; msg.textContent = "Email atau kata sandi salah."; return; }
    msg.textContent = "";
    enter(data.user);
  });

  $("#password").addEventListener("keydown", (e) => { if (e.key === "Enter") $("#loginBtn").click(); });

  $("#logoutBtn").addEventListener("click", async () => {
    await sb.auth.signOut();
    location.reload();
  });

  /* ---------------- Tab ---------------- */
  function renderTabs() {
    $("#tabs").innerHTML = MODULES.map((m) =>
      `<button data-key="${m.key}" aria-selected="${m.key === active.key}">${m.label}</button>`).join("");
    $("#tabs").querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => {
        active = MODULES.find((m) => m.key === b.dataset.key);
        editingId = null;
        renderTabs(); renderEditor(); loadRows();
      }));
    renderEditor();
  }

  /* ---------------- Daftar baris ---------------- */
  async function loadRows() {
    const box = $("#rows");
    box.innerHTML = `<div class="empty">Memuat…</div>`;

    const order = active.key === "messages" ? "created_at" : "sort_order";
    const { data, error } = await sb.from(active.key).select("*").order(order, { ascending: active.key !== "messages" });

    if (error) { box.innerHTML = `<div class="empty">Tabel belum ada. Jalankan supabase/schema.sql di SQL Editor.</div>`; return; }
    if (!data.length) { box.innerHTML = `<div class="empty">Belum ada data. Tambahkan lewat form di bawah.</div>`; return; }

    box.innerHTML = data.map((r) => {
      const sub = active.key === "messages"
        ? `${r.contact || ""} — ${(r.message || "").slice(0, 90)}`
        : (r.subtitle || r.body || r.degree || r.headline || "");
      return `<div class="row">
        <div class="row__main">
          <strong>${escapeHtml(r[active.title] || "(tanpa judul)")}</strong>
          <small>${escapeHtml(String(sub).slice(0, 110))}</small>
        </div>
        <div class="row__act">
          ${active.readonly ? "" : `<button class="mini" data-edit="${r.id}">Ubah</button>`}
          <button class="mini mini--danger" data-del="${r.id}">Hapus</button>
        </div>
      </div>`;
    }).join("");

    box.querySelectorAll("[data-edit]").forEach((b) =>
      b.addEventListener("click", () => startEdit(data.find((r) => String(r.id) === b.dataset.edit))));
    box.querySelectorAll("[data-del]").forEach((b) =>
      b.addEventListener("click", () => removeRow(b.dataset.del)));
  }

  /* ---------------- Editor ---------------- */
  function renderEditor(values) {
    $("#editor").classList.toggle("hide", Boolean(active.readonly));
    if (active.readonly) return;

    $("#editorTitle").textContent = editingId ? "Ubah data" : "Tambah data";
    $("#fields").innerHTML = active.fields.map(([name, label, type]) => {
      const v = values ? (Array.isArray(values[name]) ? values[name].join(", ") : (values[name] ?? "")) : "";
      const input = type === "area"
        ? `<textarea name="${name}" rows="4"></textarea>`
        : `<input name="${name}" type="${type === "number" ? "number" : "text"}">`;
      return `<label class="field">${label}${input}</label>`;
    }).join("");

    if (values) {
      active.fields.forEach(([name]) => {
        const el = $(`#fields [name="${name}"]`);
        if (!el) return;
        el.value = Array.isArray(values[name]) ? values[name].join(", ") : (values[name] ?? "");
      });
    }
  }

  function startEdit(row) {
    editingId = row.id;
    renderEditor(row);
    $("#editor").scrollIntoView({ behavior: "smooth", block: "center" });
  }

  $("#resetBtn").addEventListener("click", () => { editingId = null; renderEditor(); note("", ""); });

  $("#saveBtn").addEventListener("click", async () => {
    const payload = {};
    active.fields.forEach(([name, , type]) => {
      const el = $(`#fields [name="${name}"]`);
      let v = el ? el.value.trim() : "";
      if (name === "items") v = v ? v.split(",").map((s) => s.trim()).filter(Boolean) : [];
      else if (type === "number") v = v === "" ? 0 : Number(v);
      payload[name] = v;
    });

    let res;
    if (editingId) res = await sb.from(active.key).update(payload).eq("id", editingId);
    else res = await sb.from(active.key).insert(payload);

    if (res.error) { note("err", "Gagal menyimpan: " + res.error.message); return; }
    editingId = null;
    renderEditor();
    note("ok", "Tersimpan. Portofolio langsung ikut berubah.");
    loadRows();
  });

  async function removeRow(id) {
    if (!confirm("Hapus data ini? Tindakan ini tidak bisa dibatalkan.")) return;
    const { error } = await sb.from(active.key).delete().eq("id", id);
    if (error) { note("err", "Gagal menghapus: " + error.message); return; }
    note("ok", "Data dihapus.");
    loadRows();
  }

  function note(kind, text) {
    const m = $("#dashMsg");
    m.className = "msg " + kind;
    m.textContent = text;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  boot();
})();
