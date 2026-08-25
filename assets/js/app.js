/* ============================================================
   app.js — routing + animasi loading + render konten
   Tanpa framework. Total < 8 KB, tidak memblokir render.
   ============================================================ */
(function () {
  "use strict";

  const $  = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (v) => String(v == null ? "" : v)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

  const ROUTES = ["beranda", "profil", "keahlian", "riset", "penghargaan", "kontak"];
  const LABEL = {
    beranda: "beranda", profil: "profil", keahlian: "keahlian",
    riset: "riset", penghargaan: "penghargaan", kontak: "kontak"
  };

  const loader    = $("#loader");
  const loaderTag = $("#loaderTag");
  const rail      = $(".rail");
  const burger    = $("#burger");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const HOLD = reduceMotion ? 0 : (window.CONFIG.LOADER_MS || 620);

  /* ---------------- Routing ---------------- */
  function currentRoute() {
    const r = (location.hash || "").replace(/^#\/?/, "").split("?")[0];
    return ROUTES.includes(r) ? r : "beranda";
  }

  function paint(route) {
    $$(".view").forEach((v) => v.classList.toggle("is-active", v.dataset.view === route));
    $$("[data-nav]").forEach((a) =>
      a.dataset.nav === route ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")
    );
    document.title = route === "beranda"
      ? "Handoyo — AI & System Engineer"
      : LABEL[route].charAt(0).toUpperCase() + LABEL[route].slice(1) + " — Handoyo";
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  }

  let busy = false;
  function go(route, instant) {
    if (busy) return;
    if (instant || HOLD === 0) { paint(route); return; }
    busy = true;
    loaderTag.textContent = "memuat " + LABEL[route];
    loader.classList.remove("is-done");
    setTimeout(() => {
      paint(route);
      loader.classList.add("is-done");
      busy = false;
    }, HOLD);
  }

  window.addEventListener("hashchange", () => {
    closeMenu();
    go(currentRoute());
  });

  /* ---------------- Menu mobile ---------------- */
  function closeMenu() {
    rail.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
  }
  burger.addEventListener("click", () => {
    const open = rail.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(open));
  });

  /* ---------------- WhatsApp ---------------- */
  $("#waFab").href = window.CONFIG.WA_LINK;
  $("#heroWa").href = window.CONFIG.WA_LINK;
  $("#heroWa").target = "_blank";
  $("#heroWa").rel = "noopener";
  $("#year").textContent = new Date().getFullYear();

  /* ---------------- Render ---------------- */
  function renderHighlights(rows) {
    $("#highlights").innerHTML = rows
      .map((h) => `<li>${esc(h.label)}</li>`).join("");
  }

  function renderEducation(rows) {
    $("#education").innerHTML = rows.map((e) => `
      <article class="tl">
        <h4>${esc(e.institution)}</h4>
        ${e.degree ? `<p>${esc(e.degree)}</p>` : ""}
        ${e.note ? `<p>${esc(e.note)}</p>` : ""}
        ${e.period ? `<time>${esc(e.period)}</time>` : ""}
      </article>`).join("");
  }

  function renderSkills(rows) {
    $("#skills").innerHTML = rows.map((s) => `
      <article class="card">
        <p class="card__kicker">${esc(s.kicker)}</p>
        <h3 class="card__title">${esc(s.title)}</h3>
        <p class="card__body">${esc(s.body)}</p>
        ${(s.items && s.items.length)
          ? `<ul class="chips">${s.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : ""}
      </article>`).join("");
  }

  function renderResearch(rows) {
    $("#research").innerHTML = rows.map((r) => `
      <article class="paper">
        <p class="paper__type">${esc(r.type || "Publikasi")}</p>
        <h3>${esc(r.title)}</h3>
        ${r.subtitle ? `<p class="paper__sub">${esc(r.subtitle)}</p>` : ""}
        <p class="paper__body">${esc(r.body)}</p>
        ${r.url ? `<a class="paper__link" href="${esc(r.url)}" target="_blank" rel="noopener">Baca naskah lengkap →</a>` : ""}
        <span class="c c--tl"></span><span class="c c--br"></span>
      </article>`).join("");
  }

  function renderAwards(rows) {
    $("#awards").innerHTML = rows.map((a) => `
      <article class="card">
        ${a.year ? `<span class="card__year">${esc(a.year)}</span>` : ""}
        <p class="card__kicker">${esc(a.kind || "Penghargaan")}</p>
        <h3 class="card__title">${esc(a.title)}</h3>
        <p class="card__body">${esc(a.subtitle)}${a.issuer ? " · " + esc(a.issuer) : ""}</p>
      </article>`).join("");
  }

  function renderContact() {
    const C = window.CONFIG;
    $("#contactList").innerHTML = `
      <a href="${esc(C.WA_LINK)}" target="_blank" rel="noopener"><span>WhatsApp</span><span>+${esc(C.WHATSAPP)}</span></a>
      <a href="mailto:${esc(C.EMAIL)}"><span>Email</span><span>${esc(C.EMAIL)}</span></a>
      <a href="${esc(C.LINKEDIN)}" target="_blank" rel="noopener"><span>LinkedIn</span><span>Profil lengkap</span></a>
      <a href="${esc(C.GITHUB)}" target="_blank" rel="noopener"><span>GitHub</span><span>Repositori</span></a>
      <div><span>Lokasi</span><span>${esc(C.LOCATION)}</span></div>`;
  }

  /* ---------------- Muat data ---------------- */
  async function load() {
    const F = window.FALLBACK;
    const pick = (rows, fb) => (rows && rows.length ? rows : fb);

    // Render langsung dari fallback supaya halaman tidak pernah kosong,
    // lalu timpa kalau Supabase menjawab.
    renderHighlights(F.highlights);
    renderEducation(F.education);
    renderSkills(F.skills);
    renderResearch(F.research);
    renderAwards(F.awards);
    renderContact();

    if (!window.DB.enabled) return;

    const q = "select=*&order=sort_order.asc";
    const [hl, ed, sk, rs, aw, pr] = await Promise.all([
      DB.select("highlights", q), DB.select("education", q), DB.select("skills", q),
      DB.select("research", q),   DB.select("awards", q),    DB.select("profile", "select=*&limit=1")
    ]);

    if (hl) renderHighlights(pick(hl, F.highlights));
    if (ed) renderEducation(pick(ed, F.education));
    if (sk) renderSkills(pick(sk, F.skills).map((s) => ({
      ...s, items: Array.isArray(s.items) ? s.items : (s.items ? String(s.items).split(",").map((x) => x.trim()) : [])
    })));
    if (rs) renderResearch(pick(rs, F.research));
    if (aw) renderAwards(pick(aw, F.awards));

    if (pr && pr[0]) {
      const p = pr[0];
      if (p.about) {
        $("#aboutText").innerHTML = String(p.about).split(/\n\s*\n/)
          .map((par) => `<p>${esc(par.trim())}</p>`).join("");
      }
      if (p.status) $("#statusText").textContent = p.status;
    }
  }

  /* ---------------- Form kontak ---------------- */
  $("#msgForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const status = $("#formStatus");
    const data = Object.fromEntries(new FormData(form).entries());

    if (!data.name || !data.contact || !data.message) {
      status.className = "form__status err";
      status.textContent = "Lengkapi nama, kontak, dan pesan dulu.";
      return;
    }

    if (!window.DB.enabled) {
      // Tanpa Supabase, pesan diteruskan ke WhatsApp.
      const teks = `Halo Handoyo, saya ${data.name} (${data.contact}).\n\n${data.message}`;
      window.open("https://wa.me/" + window.CONFIG.WHATSAPP + "?text=" + encodeURIComponent(teks), "_blank", "noopener");
      status.className = "form__status ok";
      status.textContent = "Pesan dibuka di WhatsApp. Tinggal tekan kirim.";
      return;
    }

    status.className = "form__status";
    status.textContent = "Mengirim…";
    try {
      await DB.insert("messages", {
        name: data.name, contact: data.contact, message: data.message
      });
      form.reset();
      status.className = "form__status ok";
      status.textContent = "Pesan terkirim. Saya balas secepatnya.";
    } catch (_) {
      status.className = "form__status err";
      status.textContent = "Pengiriman gagal. Coba lewat WhatsApp atau email di samping.";
    }
  });

  /* ---------------- Start ---------------- */
  paint(currentRoute());
  load();

  window.addEventListener("load", () => {
    setTimeout(() => loader.classList.add("is-done"), reduceMotion ? 0 : 420);
  });
  // Jaring pengaman kalau event load telat.
  setTimeout(() => loader.classList.add("is-done"), 2600);
})();
