/* ============================================================
   app.js — routing, render, dan lapisan interaksi.
   Tanpa framework. Semua animasi memakai transform & opacity.
   ============================================================ */
(function () {
  "use strict";

  const $  = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (v) => String(v == null ? "" : v)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const arr = (v) => Array.isArray(v) ? v
    : (v ? String(v).split(",").map((x) => x.trim()).filter(Boolean) : []);

  const ROUTES = ["beranda","profil","keahlian","karya","riset","galeri","penghargaan","kontak"];
  const LABEL  = { beranda:"beranda", profil:"profil", keahlian:"keahlian", karya:"karya",
                   riset:"publikasi", galeri:"galeri", penghargaan:"penghargaan", kontak:"kontak" };

  const loader    = $("#loader");
  const loaderTag = $("#loaderTag");
  const rail      = $(".rail");
  const burger    = $("#burger");
  const progress  = $("#progress");

  const reduced  = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const HOLD     = reduced ? 0 : (window.CONFIG.LOADER_MS || 620);

  let DATA = null;          // data aktif setelah dimuat
  let lbItems = [];         // isi lightbox saat ini
  let lbIndex = 0;

  /* ========================================================
     1. ANIMASI DASAR
     ======================================================== */

  /* Nama di hero dipecah jadi huruf supaya bisa masuk satu per satu */
  (function splitHero() {
    if (reduced) return;
    const el = $("#heroTitle");
    if (!el) return;
    const text = el.textContent.trim();
    el.textContent = "";
    text.split("").forEach((ch, i) => {
      const s = document.createElement("span");
      s.textContent = ch;
      s.style.setProperty("--n", i);
      el.appendChild(s);
    });
  })();

  /* Garis kemajuan gulir */
  if (!reduced) {
    let ticking = false;
    const draw = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.transform = `scaleX(${h > 0 ? window.scrollY / h : 0})`;
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(draw); }
    }, { passive: true });
  }

  /* Muncul saat tergulir */
  const io = ("IntersectionObserver" in window)
    ? new IntersectionObserver((entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 })
    : null;

  function watchReveals(scope) {
    const items = $$(".reveal", scope || document);
    items.forEach((el, i) => {
      if (el.classList.contains("is-in")) return;
      if (el.style.getPropertyValue("--i") === "") el.style.setProperty("--i", i % 8);
      if (io) io.observe(el); else el.classList.add("is-in");
    });
  }

  /* Kartu miring mengikuti kursor + sorotan cahaya */
  function bindTilt(scope) {
    if (!canHover || reduced) return;
    $$(".tilt", scope || document).forEach((el) => {
      if (el.dataset.tilted) return;
      el.dataset.tilted = "1";
      let raf = null;

      el.addEventListener("pointermove", (ev) => {
        const r = el.getBoundingClientRect();
        const px = (ev.clientX - r.left) / r.width;
        const py = (ev.clientY - r.top) / r.height;
        el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        if (raf) return;
        raf = requestAnimationFrame(() => {
          el.classList.add("is-live");
          el.style.transform =
            `perspective(900px) rotateX(${((0.5 - py) * 4).toFixed(2)}deg) ` +
            `rotateY(${((px - 0.5) * 5).toFixed(2)}deg) translateY(-3px)`;
          raf = null;
        });
      });

      el.addEventListener("pointerleave", () => {
        el.classList.remove("is-live");
        el.style.transform = "";
      });
    });
  }

  /* Tombol yang sedikit tertarik ke arah kursor */
  function bindMagnet(scope) {
    if (!canHover || reduced) return;
    $$(".magnet", scope || document).forEach((el) => {
      if (el.dataset.magnet) return;
      el.dataset.magnet = "1";
      el.addEventListener("pointermove", (ev) => {
        const r = el.getBoundingClientRect();
        const dx = (ev.clientX - (r.left + r.width / 2)) / r.width;
        const dy = (ev.clientY - (r.top + r.height / 2)) / r.height;
        el.style.transform = `translate(${(dx * 7).toFixed(1)}px, ${(dy * 5).toFixed(1)}px)`;
      });
      el.addEventListener("pointerleave", () => { el.style.transform = ""; });
    });
  }

  /* Gambar dimuat malas, dengan rangka berkilau sementara */
  function lazyImg(src, alt, cls) {
    return `<img loading="lazy" decoding="async" src="${esc(src)}" alt="${esc(alt)}"
             class="${cls || ""}" onload="this.parentNode.classList.remove('skel')">`;
  }

  /* ========================================================
     2. ROUTING
     ======================================================== */
  function currentRoute() {
    const r = (location.hash || "").replace(/^#\/?/, "").split("?")[0];
    return ROUTES.includes(r) ? r : "beranda";
  }

  function paint(route) {
    $$(".view").forEach((v) => v.classList.toggle("is-active", v.dataset.view === route));
    $$("[data-nav]").forEach((a) =>
      a.dataset.nav === route ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
    document.title = route === "beranda"
      ? "Handoyo — AI & System Engineer"
      : LABEL[route].charAt(0).toUpperCase() + LABEL[route].slice(1) + " — Handoyo";
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    watchReveals($("#view-" + route));
  }

  let busy = false;
  function go(route) {
    if (busy) return;
    if (HOLD === 0) { paint(route); return; }
    busy = true;
    loaderTag.textContent = "memuat " + LABEL[route];
    loader.classList.remove("is-done");
    setTimeout(() => {
      paint(route);
      loader.classList.add("is-done");
      busy = false;
    }, HOLD);
  }

  window.addEventListener("hashchange", () => { closeMenu(); go(currentRoute()); });

  function closeMenu() {
    rail.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
  }
  burger.addEventListener("click", () => {
    const open = rail.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(open));
  });

  /* ========================================================
     3. RENDER
     ======================================================== */

  function renderMarquee(items) {
    const line = items.map((h) => `<span>${esc(h.label)}</span>`).join("");
    $("#marqueeTrack").innerHTML = line + line;   // digandakan supaya sambung mulus
  }

  function renderMetrics(d) {
    const cells = [
      [d.projects.length, "Karya dibangun"],
      [d.research.length, "Publikasi & riset"],
      [d.awards.length,   "Penghargaan & sertifikat"],
      [d.gallery.length,  "Dokumentasi kegiatan"]
    ];
    $("#metrics").innerHTML = cells
      .map(([n, l]) => `<div><b data-count="${n}">0</b><span>${l}</span></div>`).join("");
    countUp();
  }

  /* Angka menghitung naik saat strip terlihat */
  function countUp() {
    const nodes = $$("#metrics b");
    if (reduced || !io) { nodes.forEach((n) => (n.textContent = n.dataset.count)); return; }
    const ob = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target, end = Number(el.dataset.count) || 0;
        const t0 = performance.now(), dur = 900;
        const step = (t) => {
          const p = Math.min(1, (t - t0) / dur);
          el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        ob.unobserve(el);
      });
    }, { threshold: 0.4 });
    nodes.forEach((n) => ob.observe(n));
  }

  function renderEducation(rows) {
    $("#education").innerHTML = rows.map((e, i) => `
      <article class="tl reveal" style="--i:${i}">
        <h4>${esc(e.institution)}</h4>
        ${e.degree ? `<p>${esc(e.degree)}</p>` : ""}
        ${e.note ? `<p>${esc(e.note)}</p>` : ""}
        ${e.period ? `<time>${esc(e.period)}</time>` : ""}
      </article>`).join("");
  }

  function renderSkills(rows) {
    $("#skills").innerHTML = rows.map((s, i) => `
      <article class="card reveal tilt spot" style="--i:${i}">
        <p class="card__kicker">${esc(s.kicker)}</p>
        <h3 class="card__title">${esc(s.title)}</h3>
        <p class="card__body">${esc(s.body)}</p>
        ${arr(s.items).length
          ? `<ul class="chips">${arr(s.items).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
      </article>`).join("");
  }

  function renderProjects(rows) {
    const box = $("#projects");
    if (!rows.length) {
      box.innerHTML = `<div class="blank"><b>Belum ada karya</b>Tambahkan proyek pertamamu lewat dashboard admin.</div>`;
      return;
    }
    box.innerHTML = rows.map((p, i) => {
      const media = p.image_url
        ? `<div class="work__media skel">
             ${p.featured ? `<span class="work__flag">Unggulan</span>` : ""}
             ${lazyImg(p.image_url, p.title)}
           </div>`
        : "";
      return `
      <article class="work reveal spot ${i % 2 ? "work--flip" : ""}" style="--i:${i}">
        ${media}
        <div class="work__body">
          <p class="work__meta">
            ${p.role ? `<b>${esc(p.role)}</b>` : ""}
            ${p.year ? `<span>${esc(p.year)}</span>` : ""}
          </p>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.summary)}</p>
          ${arr(p.stack).length
            ? `<ul class="chips">${arr(p.stack).map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
          <div class="work__links">
            ${p.url ? `<a class="linkbtn linkbtn--solid" href="${esc(p.url)}" target="_blank" rel="noopener">Buka situs →</a>` : ""}
            ${p.repo_url ? `<a class="linkbtn" href="${esc(p.repo_url)}" target="_blank" rel="noopener">Kode sumber</a>` : ""}
          </div>
        </div>
      </article>`;
    }).join("");
  }

  function renderResearch(rows) {
    const box = $("#research");
    if (!rows.length) {
      box.innerHTML = `<div class="blank"><b>Belum ada publikasi</b>Tambahkan naskah atau riset lewat dashboard admin.</div>`;
      return;
    }
    box.innerHTML = rows.map((r, i) => {
      const st = (r.status || "").toLowerCase();
      const cls = st.includes("terbit") ? "pill pill--done"
                : st.includes("review") ? "pill" : "pill pill--live";
      const meta = [
        r.authors && ["Penulis", r.authors],
        r.venue   && ["Terbit di", r.venue],
        r.year    && ["Tahun", r.year],
        r.doi     && ["DOI", r.doi]
      ].filter(Boolean);

      return `
      <article class="paper reveal spot" style="--i:${i}">
        <div class="paper__head">
          <p class="paper__type">${esc(r.type || "Publikasi")}</p>
          ${r.status ? `<span class="${cls}">${esc(r.status)}</span>` : ""}
        </div>
        <h3>${esc(r.title)}</h3>
        ${r.subtitle ? `<p class="paper__sub">${esc(r.subtitle)}</p>` : ""}
        <p class="paper__body">${esc(r.body)}</p>
        ${arr(r.keywords).length
          ? `<ul class="chips">${arr(r.keywords).map((k) => `<li>${esc(k)}</li>`).join("")}</ul>` : ""}
        ${meta.length ? `<dl class="paper__meta">${meta
          .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>` : ""}
        ${(r.pdf_url || r.url) ? `<div class="paper__links">
          ${r.pdf_url ? `<a class="linkbtn linkbtn--solid" href="${esc(r.pdf_url)}" target="_blank" rel="noopener">Unduh PDF</a>` : ""}
          ${r.url ? `<a class="linkbtn" href="${esc(r.url)}" target="_blank" rel="noopener">Halaman publikasi</a>` : ""}
        </div>` : ""}
        <span class="c c--tl"></span><span class="c c--br"></span>
      </article>`;
    }).join("");
  }

  function renderAwards(rows) {
    $("#awards").innerHTML = rows.map((a, i) => `
      <article class="card reveal tilt spot" style="--i:${i}">
        ${a.year ? `<span class="card__year">${esc(a.year)}</span>` : ""}
        <p class="card__kicker">${esc(a.kind || "Penghargaan")}</p>
        <h3 class="card__title">${esc(a.title)}</h3>
        <p class="card__body">${esc(a.subtitle)}${a.issuer ? " · " + esc(a.issuer) : ""}</p>
      </article>`).join("");
  }

  function renderGallery(rows) {
    const box = $("#gallery");
    const bar = $("#galleryFilters");

    if (!rows.length) {
      bar.innerHTML = "";
      box.innerHTML = `<div class="blank"><b>Galeri masih kosong</b>Unggah foto kegiatan dan sertifikat lewat dashboard admin.</div>`;
      return;
    }

    const cats = ["Semua", ...Array.from(new Set(rows.map((g) => g.category || "Lainnya")))];
    bar.innerHTML = cats.map((c, i) => {
      const n = c === "Semua" ? rows.length : rows.filter((g) => (g.category || "Lainnya") === c).length;
      return `<button role="tab" data-cat="${esc(c)}" aria-selected="${i === 0}">${esc(c)}<span>${n}</span></button>`;
    }).join("");

    box.innerHTML = rows.map((g, i) => `
      <button class="shot reveal skel" style="--i:${i % 8}" data-idx="${i}"
              data-cat="${esc(g.category || "Lainnya")}" aria-label="Perbesar: ${esc(g.title)}">
        ${lazyImg(g.image_url, g.title)}
        <span class="shot__tag">${esc(g.category || "Lainnya")}</span>
        <span class="shot__cap">
          <b>${esc(g.title)}</b>
          <span>${esc(g.caption || "")}${g.taken_on ? " · " + esc(g.taken_on) : ""}</span>
        </span>
      </button>`).join("");

    bar.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      bar.querySelectorAll("button").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      const cat = b.dataset.cat;
      $$(".shot", box).forEach((s) => {
        s.classList.toggle("is-hidden", cat !== "Semua" && s.dataset.cat !== cat);
      });
      syncLightboxSet(rows);
    }));

    $$(".shot", box).forEach((s) => s.addEventListener("click", () => {
      syncLightboxSet(rows);
      const id = Number(s.dataset.idx);
      lbIndex = Math.max(0, lbItems.findIndex((x) => x._i === id));
      openLightbox();
    }));

    syncLightboxSet(rows);
  }

  function syncLightboxSet(rows) {
    lbItems = rows
      .map((g, i) => ({ ...g, _i: i }))
      .filter((g) => {
        const node = $(`.shot[data-idx="${g._i}"]`);
        return node && !node.classList.contains("is-hidden");
      });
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

  /* ========================================================
     4. LIGHTBOX
     ======================================================== */
  const lb = $("#lightbox");

  function showSlide() {
    const it = lbItems[lbIndex];
    if (!it) return;
    $("#lbImg").src = it.image_url;
    $("#lbImg").alt = it.title || "";
    $("#lbTitle").textContent = it.title || "";
    $("#lbCaption").textContent = [it.caption, it.taken_on].filter(Boolean).join(" · ");
    $("#lbCount").textContent = `${lbIndex + 1} / ${lbItems.length}`;
    const many = lbItems.length > 1;
    $("#lbPrev").hidden = !many;
    $("#lbNext").hidden = !many;
  }

  function openLightbox() {
    if (!lbItems.length) return;
    showSlide();
    lb.hidden = false;
    document.body.style.overflow = "hidden";
    requestAnimationFrame(() => lb.classList.add("is-open"));
    $("#lbClose").focus();
  }

  function closeLightbox() {
    lb.classList.remove("is-open");
    document.body.style.overflow = "";
    setTimeout(() => { lb.hidden = true; }, reduced ? 0 : 280);
  }

  const step = (d) => {
    lbIndex = (lbIndex + d + lbItems.length) % lbItems.length;
    showSlide();
  };

  $("#lbClose").addEventListener("click", closeLightbox);
  $("#lbPrev").addEventListener("click", () => step(-1));
  $("#lbNext").addEventListener("click", () => step(1));
  lb.addEventListener("click", (e) => { if (e.target === lb) closeLightbox(); });
  document.addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });

  /* ========================================================
     5. MUAT DATA
     ======================================================== */
  function renderAll(d) {
    DATA = d;
    renderMarquee(d.highlights);
    renderMetrics(d);
    renderEducation(d.education);
    renderSkills(d.skills);
    renderProjects(d.projects);
    renderResearch(d.research);
    renderGallery(d.gallery);
    renderAwards(d.awards);
    renderContact();

    watchReveals($("#view-" + currentRoute()));
    bindTilt(); bindMagnet();
  }

  async function load() {
    const F = window.FALLBACK;
    renderAll(F);                       // tampilkan dulu, jangan biarkan layar kosong
    if (!window.DB.enabled) return;

    const q = "select=*&order=sort_order.asc";
    const [hl, ed, sk, pj, rs, gl, aw, pr] = await Promise.all([
      DB.select("highlights", q), DB.select("education", q), DB.select("skills", q),
      DB.select("projects", q),   DB.select("research", q),  DB.select("gallery", q),
      DB.select("awards", q),     DB.select("profile", "select=*&limit=1")
    ]);

    renderAll({
      highlights: hl || F.highlights,
      education:  ed || F.education,
      skills:     sk || F.skills,
      projects:   pj || F.projects,
      research:   rs || F.research,
      gallery:    gl || F.gallery,
      awards:     aw || F.awards
    });

    if (pr && pr[0]) {
      const p = pr[0];
      if (p.about) {
        $("#aboutText").innerHTML = String(p.about).split(/\n\s*\n/)
          .map((par) => `<p>${esc(par.trim())}</p>`).join("");
      }
      if (p.status) $("#statusText").textContent = p.status;
    }
  }

  /* ========================================================
     6. FORM KONTAK
     ======================================================== */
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
      const teks = `Halo Handoyo, saya ${data.name} (${data.contact}).\n\n${data.message}`;
      window.open("https://wa.me/" + window.CONFIG.WHATSAPP + "?text=" + encodeURIComponent(teks), "_blank", "noopener");
      status.className = "form__status ok";
      status.textContent = "Pesan dibuka di WhatsApp. Tinggal tekan kirim.";
      return;
    }

    status.className = "form__status";
    status.textContent = "Mengirim…";
    try {
      await DB.insert("messages", { name: data.name, contact: data.contact, message: data.message });
      form.reset();
      status.className = "form__status ok";
      status.textContent = "Pesan terkirim. Saya balas secepatnya.";
    } catch (_) {
      status.className = "form__status err";
      status.textContent = "Pengiriman gagal. Coba lewat WhatsApp atau email di samping.";
    }
  });

  /* ========================================================
     7. MULAI
     ======================================================== */
  $("#waFab").href  = window.CONFIG.WA_LINK;
  $("#heroWa").href = window.CONFIG.WA_LINK;
  $("#heroWa").target = "_blank";
  $("#heroWa").rel = "noopener";
  $("#year").textContent = new Date().getFullYear();

  paint(currentRoute());
  load();

  window.addEventListener("load", () => {
    setTimeout(() => loader.classList.add("is-done"), reduced ? 0 : 420);
  });
  setTimeout(() => loader.classList.add("is-done"), 2600);   // jaring pengaman
})();
