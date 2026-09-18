/* ============================================================
   admin.js — Supabase Auth + CRUD + unggah gambar.
   Keamanan sebenarnya ada di RLS dan policy Storage
   (lihat supabase/schema.sql). Halaman ini hanya antarmuka.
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
  const BUCKET = "media";

  /* ---------- Definisi modul ----------
     Tipe kolom: text | area | number | image | bool           */
  const MODULES = [
    { key: "projects", label: "Karya", title: "title",
      fields: [ ["title","Judul karya","text"], ["summary","Ringkasan","area"],
                ["role","Peranmu","text"], ["year","Tahun","text"],
                ["stack","Teknologi (pisahkan dengan koma)","text"],
                ["url","Tautan situs / demo","text"], ["repo_url","Tautan repositori","text"],
                ["image_url","Tangkapan layar","image"],
                ["featured","Tandai sebagai unggulan","bool"],
                ["sort_order","Urutan","number"] ] },

    { key: "gallery", label: "Galeri", title: "title",
      fields: [ ["image_url","Foto atau sertifikat","image"],
                ["title","Judul","text"], ["caption","Keterangan","text"],
                ["category","Kategori (Kegiatan / Sertifikat / Proyek / Organisasi / Kompetisi)","text"],
                ["taken_on","Waktu (mis. Maret 2025)","text"],
                ["sort_order","Urutan","number"] ] },

    { key: "research", label: "Publikasi", title: "title",
      fields: [ ["type","Jenis (Publikasi / Preprint / Skripsi)","text"],
                ["status","Status (Sedang berjalan / Dalam review / Terbit)","text"],
                ["title","Judul","text"], ["subtitle","Subjudul","text"],
                ["body","Ringkasan","area"],
                ["authors","Penulis","text"], ["venue","Terbit di","text"], ["year","Tahun","text"],
                ["keywords","Kata kunci (pisahkan dengan koma)","text"],
                ["doi","DOI","text"], ["pdf_url","Tautan PDF","text"], ["url","Halaman publikasi","text"],
                ["sort_order","Urutan","number"] ] },

    { key: "awards", label: "Penghargaan", title: "title",
      fields: [ ["kind","Kategori","text"], ["title","Judul","text"], ["subtitle","Keterangan","text"],
                ["issuer","Penyelenggara","text"], ["year","Tahun","text"],
                ["sort_order","Urutan","number"] ] },

    { key: "skills", label: "Keahlian", title: "title",
      fields: [ ["kicker","Kategori","text"], ["title","Judul","text"],
                ["body","Deskripsi","area"], ["items","Item (pisahkan dengan koma)","text"],
                ["sort_order","Urutan","number"] ] },

    { key: "education", label: "Pendidikan", title: "institution",
      fields: [ ["institution","Institusi","text"], ["degree","Jenjang / jurusan","text"],
                ["period","Periode","text"], ["note","Catatan","area"],
                ["sort_order","Urutan","number"] ] },

    { key: "highlights", label: "Highlights", title: "label",
      fields: [ ["label","Label","text"], ["sort_order","Urutan","number"] ] },

    { key: "profile", label: "Profil", title: "full_name",
      fields: [ ["full_name","Nama","text"], ["headline","Headline","text"],
                ["about","Tentang (pisahkan paragraf dengan baris kosong)","area"],
                ["status","Status ketersediaan","text"] ] },

    { key: "messages", label: "Pesan masuk", title: "name", readonly: true,
      fields: [] }
  ];

  const ARRAY_FIELDS = ["items", "stack", "keywords"];

  let active = MODULES[0];
  let editingId = null;

  /* ========================================================
     Autentikasi
     ======================================================== */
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
  $("#logoutBtn").addEventListener("click", async () => { await sb.auth.signOut(); location.reload(); });

  /* ========================================================
     Tab
     ======================================================== */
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

  /* ========================================================
     Daftar baris
     ======================================================== */
  async function loadRows() {
    const box = $("#rows");
    box.innerHTML = `<div class="empty">Memuat…</div>`;

    const order = active.key === "messages" ? "created_at" : "sort_order";
    const { data, error } = await sb.from(active.key).select("*")
      .order(order, { ascending: active.key !== "messages" });

    if (error) {
      box.innerHTML = `<div class="empty">Tabel <b>${active.key}</b> belum ada. Jalankan ulang <code>supabase/schema.sql</code> di SQL Editor.</div>`;
      return;
    }
    if (!data.length) { box.innerHTML = `<div class="empty">Belum ada data. Tambahkan lewat form di bawah.</div>`; return; }

    box.innerHTML = data.map((r) => {
      const sub = active.key === "messages"
        ? `${r.contact || ""} — ${(r.message || "").slice(0, 90)}`
        : (r.subtitle || r.summary || r.body || r.caption || r.degree || r.headline || "");
      const thumb = r.image_url ? `<img class="rowthumb" src="${esc(r.image_url)}" alt="">` : "";
      return `<div class="row">
        <div class="row__main">
          ${thumb}
          <span>
            <strong>${esc(r[active.title] || "(tanpa judul)")}</strong>
            <small>${esc(String(sub).slice(0, 110))}</small>
          </span>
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

  /* ========================================================
     Editor
     ======================================================== */
  function renderEditor(values) {
    $("#editor").classList.toggle("hide", Boolean(active.readonly));
    if (active.readonly) return;

    $("#editorTitle").textContent = editingId ? "Ubah data" : "Tambah data";

    $("#fields").innerHTML = active.fields.map(([name, label, type]) => {
      if (type === "image") {
        return `
          <label class="field">${label}
            <div class="drop" data-drop="${name}">
              Pilih gambar, atau seret ke sini
              <input type="file" accept="image/*" data-file="${name}">
            </div>
          </label>
          <input type="hidden" name="${name}">
          <div class="bar" data-bar="${name}"><i></i></div>
          <div class="thumb hide" data-thumb="${name}">
            <img alt=""><code></code>
            <button type="button" class="mini mini--danger" data-clear="${name}">Hapus</button>
          </div>`;
      }
      if (type === "bool") {
        return `<label class="check"><input type="checkbox" name="${name}">${label}</label>`;
      }
      const input = type === "area"
        ? `<textarea name="${name}" rows="4"></textarea>`
        : `<input name="${name}" type="${type === "number" ? "number" : "text"}">`;
      return `<label class="field">${label}${input}</label>`;
    }).join("");

    if (values) {
      active.fields.forEach(([name, , type]) => {
        const el = document.querySelector(`#fields [name="${name}"]`);
        if (!el) return;
        const v = values[name];
        if (type === "bool") el.checked = Boolean(v);
        else el.value = Array.isArray(v) ? v.join(", ") : (v ?? "");
        if (type === "image" && v) showThumb(name, v);
      });
    }

    bindUploads();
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
      const el = document.querySelector(`#fields [name="${name}"]`);
      if (!el) return;
      if (type === "bool") { payload[name] = el.checked; return; }
      let v = el.value.trim();
      if (ARRAY_FIELDS.includes(name)) v = v ? v.split(",").map((s) => s.trim()).filter(Boolean) : [];
      else if (type === "number") v = v === "" ? 0 : Number(v);
      payload[name] = v;
    });

    const res = editingId
      ? await sb.from(active.key).update(payload).eq("id", editingId)
      : await sb.from(active.key).insert(payload);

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

  /* ========================================================
     Unggah gambar
     ======================================================== */
  function bindUploads() {
    document.querySelectorAll("[data-drop]").forEach((drop) => {
      const name = drop.dataset.drop;
      const input = drop.querySelector("input[type=file]");

      drop.addEventListener("click", () => input.click());
      drop.addEventListener("dragover", (e) => { e.preventDefault(); drop.classList.add("is-over"); });
      drop.addEventListener("dragleave", () => drop.classList.remove("is-over"));
      drop.addEventListener("drop", (e) => {
        e.preventDefault(); drop.classList.remove("is-over");
        if (e.dataTransfer.files[0]) handleFile(name, e.dataTransfer.files[0]);
      });
      input.addEventListener("change", () => {
        if (input.files[0]) handleFile(name, input.files[0]);
      });
    });

    document.querySelectorAll("[data-clear]").forEach((b) =>
      b.addEventListener("click", () => {
        const name = b.dataset.clear;
        document.querySelector(`#fields [name="${name}"]`).value = "";
        document.querySelector(`[data-thumb="${name}"]`).classList.add("hide");
      }));
  }

  async function handleFile(name, file) {
    if (!file.type.startsWith("image/")) { note("err", "File harus berupa gambar."); return; }

    const bar = document.querySelector(`[data-bar="${name}"] i`);
    bar.style.width = "18%";
    note("", "Menyiapkan gambar…");

    try {
      // Foto dari HP bisa 4–8 MB. Diperkecil dulu supaya situs tetap ringan.
      const blob = await shrink(file, 1600, 0.82);
      bar.style.width = "55%";

      const ext = "jpg";
      const path = `${name === "image_url" ? active.key : "media"}/${Date.now()}-${rand()}.${ext}`;

      const { error } = await sb.storage.from(BUCKET)
        .upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000", upsert: false });
      if (error) throw error;

      const { data } = sb.storage.from(BUCKET).getPublicUrl(path);
      document.querySelector(`#fields [name="${name}"]`).value = data.publicUrl;
      showThumb(name, data.publicUrl);

      bar.style.width = "100%";
      note("ok", `Gambar terunggah (${(blob.size / 1024).toFixed(0)} KB). Tekan Simpan untuk menerapkan.`);
      setTimeout(() => { bar.style.width = "0"; }, 900);
    } catch (err) {
      bar.style.width = "0";
      note("err", "Gagal mengunggah: " + (err.message || err));
    }
  }

  /* Perkecil gambar lewat canvas — tanpa pustaka tambahan */
  function shrink(file, maxSide, quality) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        let { width: w, height: h } = img;
        const scale = Math.min(1, maxSide / Math.max(w, h));
        w = Math.round(w * scale); h = Math.round(h * scale);

        const cv = document.createElement("canvas");
        cv.width = w; cv.height = h;
        const ctx = cv.getContext("2d");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, w, h);
        cv.toBlob((b) => b ? resolve(b) : reject(new Error("konversi gagal")), "image/jpeg", quality);
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("file tidak terbaca")); };
      img.src = url;
    });
  }

  function showThumb(name, url) {
    const box = document.querySelector(`[data-thumb="${name}"]`);
    if (!box) return;
    box.classList.remove("hide");
    box.querySelector("img").src = url;
    box.querySelector("code").textContent = url.split("/").pop();
  }

  const rand = () => Math.random().toString(36).slice(2, 8);

  function note(kind, text) {
    const m = $("#dashMsg");
    m.className = "msg " + kind;
    m.textContent = text;
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  boot();
})();
