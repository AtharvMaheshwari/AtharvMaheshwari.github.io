(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const P = window.PROJECTS, CATS = window.CATS;

  /* ---------- THEME ---------- */
  const body = document.body;
  try { body.dataset.theme = localStorage.getItem("theme") || "dark"; } catch (e) {}
  $("#themeToggle").addEventListener("click", () => {
    const n = body.dataset.theme === "dark" ? "light" : "dark";
    body.dataset.theme = n;
    try { localStorage.setItem("theme", n); } catch (e) {}
  });
  $("#year").textContent = new Date().getFullYear();

  /* ---------- PROJECT CARDS ---------- */
  function cardHTML(p, big) {
    return `<a class="pcard ${big ? "big" : ""}" href="#/project/${p.id}" data-cat="${p.cat}" data-reveal>
      <span class="cat">${CATS[p.cat]}${p.viewer ? " · interactive" : ""}</span>
      <h3>${p.title}</h3><p>${p.short}</p>
      <div class="tags">${p.tags.slice(0, 3).map(t => `<span>${t}</span>`).join("")}</div>
      <span class="go">View project <i>→</i></span></a>`;
  }
  const feat = P.filter(p => p.featured);
  $("#featuredGrid").innerHTML = feat.map((p, i) => cardHTML(p, i === 0)).join("");
  $("#projectGrid").innerHTML = P.map(p => cardHTML(p, p.id === "btp")).join("");
  $("#filters").innerHTML = Object.keys(CATS).map((k, i) => `<button data-f="${k}" class="${i ? "" : "active"}">${CATS[k]}</button>`).join("");
  $("#filters").addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    $$("#filters button").forEach(x => x.classList.toggle("active", x === b));
    $$("#projectGrid .pcard").forEach(c => c.classList.toggle("out", b.dataset.f !== "all" && c.dataset.cat !== b.dataset.f));
  });

  /* ---------- HERO TITLE + TYPED ---------- */
  const heroTitle = $("#heroTitle");
  heroTitle.innerHTML = ["Atharv", "Maheshwari"].map((w, wi) =>
    `<span class="word">${[...w].map((c, i) => `<span class="ch" style="transition-delay:${(wi * 6 + i) * 45 + 150}ms">${c}</span>`).join("")}</span>`).join("");

  const phrases = ["superconductors and Josephson junctions", "how quantum behaviour becomes a device", "nonlinear resonances that protect qubits", "ion-trap analogs on a spinning saddle", "rovers that survive rough terrain"];
  let typedAbort = 0;
  async function typeLoop(id) {
    const el = $("#typed"); let i = 0;
    while (id === typedAbort) {
      const s = phrases[i++ % phrases.length];
      for (let k = 1; k <= s.length && id === typedAbort; k++) { el.textContent = s.slice(0, k); await wait(42); }
      await wait(1600);
      for (let k = s.length; k >= 0 && id === typedAbort; k--) { el.textContent = s.slice(0, k); await wait(20); }
      await wait(300);
    }
  }

  /* ---------- SCROLL REVEAL + COUNTERS ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); $$("[data-count]", e.target).forEach(countUp); } }), { threshold: .12, rootMargin: "0px 0px -6% 0px" });
  function armReveals(view, instant) {
    $$("[data-reveal]", view).forEach(el => { el.classList.remove("in"); io.unobserve(el); });
    $$("[data-count]", view).forEach(el => el.textContent = "0");
    void view.offsetWidth;
    requestAnimationFrame(() => $$("[data-reveal]", view).forEach(el => {
      if (instant && el.getBoundingClientRect().top < innerHeight) {   // first load: above-the-fold content just appears
        el.classList.add("in");
        $$("[data-count]", el).forEach(c => c.textContent = (+c.dataset.count).toFixed(+c.dataset.dec || 0));
      } else io.observe(el);
    }));
  }
  function countUp(el) {
    const to = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0, d = 1500, t0 = performance.now();
    const step = t => { const k = Math.min((t - t0) / d, 1), e = 1 - Math.pow(1 - k, 4); el.textContent = (to * e).toFixed(dec); if (k < 1) requestAnimationFrame(step); };
    reduced ? el.textContent = to.toFixed(dec) : requestAnimationFrame(step);
  }

  /* ---------- TILT + CURSOR GLOW ---------- */
  document.addEventListener("pointermove", e => {
    const t = e.target.closest && e.target.closest(".pcard,.tilt");
    if (t && !reduced && e.pointerType !== "touch") {
      const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      t.style.setProperty("--ry", ((x - .5) * 8).toFixed(2) + "deg");
      t.style.setProperty("--rx", ((.5 - y) * 8).toFixed(2) + "deg");
    }
  });
  document.addEventListener("pointerout", e => { const t = e.target.closest && e.target.closest(".pcard,.tilt"); if (t && !t.contains(e.relatedTarget)) { t.style.setProperty("--rx", "0deg"); t.style.setProperty("--ry", "0deg"); } });

  /* ---------- PROGRESS + TOPBAR ---------- */
  let lastY = 0;
  addEventListener("scroll", () => {
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    $("#progress").style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    $("#topbar").classList.toggle("hide", y > lastY && y > 300);
    lastY = y;
  }, { passive: true });

  /* ---------- TAB PILL ---------- */
  let curTab = "home";
  function movePill(tab) {
    const a = $(`#tabs a[data-tab="${tab}"]`), pill = $("#tabPill");
    $$("#tabs a").forEach(x => x.classList.toggle("active", x === a));
    if (!a) return;
    pill.style.width = a.offsetWidth + "px"; pill.style.transform = `translateX(${a.offsetLeft}px)`;
  }
  addEventListener("resize", () => movePill(curTab));

  /* ---------- PROJECT DETAIL ---------- */
  function renderProject(id) {
    const i = P.findIndex(p => p.id === id), p = P[i]; if (!p) return null;
    const prev = P[(i - 1 + P.length) % P.length], next = P[(i + 1) % P.length];
    const jj = p.viewer === "josephson";
    const v = $("#view-project");
    v.innerHTML = `<div class="wrap page-top">
      <a class="back" href="#/projects" data-reveal>← All projects</a><br>
      <span class="eyebrow" data-reveal>${CATS[p.cat]}</span>
      <h1 class="d-title" data-reveal style="--d:.05s">${p.title}</h1>
      <p class="d-meta" data-reveal style="--d:.1s">${p.meta}</p>
      <div class="tags" data-reveal style="--d:.15s">${p.tags.map(t => `<span>${t}</span>`).join("")}</div>
      ${p.stats ? `<div class="d-stats">${p.stats.map((s, k) => `<div class="d-stat" data-reveal style="--d:${.1 * k}s"><div class="stat-n"><span data-count="${s.n}">0</span><small>${s.suffix}</small></div><div class="stat-l">${s.label}</div></div>`).join("")}</div>` : ""}
      ${p.viewer ? `<div class="viewer-box ${jj ? "jj" : ""}" data-reveal id="viewerBox">${jj ? "" : '<span class="v-badge">Interactive 3D</span><div class="v-load">loading 3D engine…</div>'}</div><p class="v-hint" data-reveal>${p.viewerHint || ""}</p>` : ""}
      <div class="figs" data-reveal>${(p.figures || [{ src: `images/projects/${p.id}/fig1.jpg`, cap: "" }]).map(f => `<figure><img src="${f.src}" alt="${f.cap || p.title}" loading="lazy" onerror="this.closest('figure').remove();var g=document.querySelector('.figs');if(g&&!g.children.length)g.remove()">${f.cap ? `<figcaption>${f.cap}</figcaption>` : ""}</figure>`).join("")}</div>
      <div class="d-sections">${p.sections.map((s, k) => `<div class="d-sec" data-reveal><div class="d-num">${String(k + 1).padStart(2, "0")}</div><div><h2>${s.h}</h2>${s.sub ? `<div class="sub">${s.sub}</div>` : ""}<ul>${s.items.map(t => `<li>${t}</li>`).join("")}</ul></div></div>`).join("")}</div>
      <div class="d-links" data-reveal>${p.links.map(l => `<a class="btn btn-primary" href="${l.u}" target="_blank" rel="noopener">${l.t} <span>↗</span></a>`).join("")}<a class="btn btn-ghost" href="#/resources">All resources <span>→</span></a></div>
      <div class="pn"><a href="#/project/${prev.id}" data-reveal><small>← Previous</small><b>${prev.title}</b></a><a href="#/project/${next.id}" data-reveal style="--d:.08s"><small>Next →</small><b>${next.title}</b></a></div>
    </div>`;
    v.dataset.title = p.title.split(":")[0];
    return p;
  }

  /* ---------- RESOURCES PAGE ---------- */
  function renderResources() {
    const docOf = p => (p.links || []).filter(l => /doc/i.test(l.t));
    const groups = Object.keys(CATS).filter(k => k !== "all").map(k => {
      const rows = P.filter(p => p.cat === k).map(p => {
        const d = docOf(p);
        return `<div class="res-row"><div class="res-t"><a href="#/project/${p.id}"><b>${p.title}</b></a><i>${p.meta.split("·").slice(-1)[0].trim()}</i></div>
          <div class="res-a">${d.length ? d.map(l => `<a class="btn btn-ghost" href="${l.u}" target="_blank" rel="noopener">${l.t} <span>↗</span></a>`).join("") : '<span class="res-soon">docs coming soon</span>'}</div></div>`;
      }).join("");
      return rows ? `<h2 class="sub-h" data-reveal>${CATS[k]} projects</h2><div class="res-list" data-reveal>${rows}</div>` : "";
    }).join("");
    const extra = (window.RESOURCES || []).map(r => `<div class="res-row"><div class="res-t"><b>${r.title}</b><i>${r.desc || ""}</i></div><div class="res-a"><a class="btn btn-ghost" href="${r.url}" target="_blank" rel="noopener">${r.type === "pdf" ? "Open PDF" : "Open"} <span>↗</span></a></div></div>`).join("");
    const notes = window.COURSE_NOTES || [], ng = [...new Set(notes.map(n => n.group))];
    const notesHTML = notes.length ? `<h2 class="sub-h" data-reveal>Course notes</h2>
      <p class="legend" data-reveal>Scanned handwritten notes from my IIT Bombay courses. Being uploaded gradually.</p>
      ${ng.map(g => `<h3 class="note-g" data-reveal>${g}</h3><div class="res-list" data-reveal>${notes.filter(n => n.group === g).map(n => `<div class="res-row"><div class="res-t"><b>${n.key ? "★ " : ""}${n.course}</b></div><div class="res-a">${n.url ? `<a class="btn btn-ghost" href="${n.url}" target="_blank" rel="noopener">Open PDF <span>↗</span></a>` : '<span class="res-soon">notes coming soon</span>'}</div></div>`).join("")}</div>`).join("")}` : "";
    $("#resourcesBody").innerHTML = groups + notesHTML + `<h2 class="sub-h" data-reveal>Other</h2><div class="res-list" data-reveal>${extra}</div>`;
  }
  renderResources();

  /* ---------- LIGHTBOX ---------- */
  const lb = document.createElement("div"); lb.className = "lightbox"; lb.innerHTML = '<img alt=""><span></span>'; document.body.appendChild(lb);
  document.addEventListener("click", e => {
    const im = e.target.closest(".figs img");
    if (im) { lb.querySelector("img").src = im.src; lb.querySelector("span").textContent = im.alt; lb.classList.add("open"); }
    else if (lb.classList.contains("open")) lb.classList.remove("open");
  });
  addEventListener("keydown", e => { if (e.key === "Escape") lb.classList.remove("open"); });

  /* ---------- LIVE WIDGETS ---------- */
  let widget = null;
  function unmount() { if (widget) { widget.dispose(); widget = null; } }
  function mount(view, p) {
    unmount();
    if (view === "home") { widget = window.createJosephson($("#homeJJ")); return; }
    if (!p || !p.viewer) return;
    const box = $("#viewerBox");
    if (p.viewer === "josephson") { widget = window.createJosephson(box); return; }
    window.loadViewer().then(() => {
      if ($("#viewerBox") !== box) return;
      $(".v-load", box)?.remove(); widget = window.createViewer(box, p.viewer, p.model);
    }).catch(() => { const l = $(".v-load", box); if (l) l.textContent = "3D viewer could not load (offline?)"; });
  }

  /* ---------- ROUTER + FAST WIPE ----------
     cover .3s -> swap -> reveal .38s. Navigation unlocks right after the swap. */
  const curtain = $("#curtain");
  let curRoute = null, busy = false, pending = null;

  function parse() {
    const h = location.hash.replace(/^#\/?/, "") || "home", [a, b] = h.split("/");
    if (a === "project" && P.some(p => p.id === b)) return { view: "project", id: b, tab: "projects", key: h };
    if (["home", "academics", "projects", "resources", "life", "contact"].includes(a)) return { view: a, tab: a, key: a };
    return { view: "home", tab: "home", key: "home" };
  }
  async function route() {
    const r = parse();
    if (busy) { pending = r; return; }
    if (curRoute && curRoute.key === r.key) return;
    busy = true;
    const first = !curRoute, anim = !first && !reduced;
    movePill(r.tab);

    if (anim) {
      curtain.classList.remove("reveal"); void curtain.offsetWidth; curtain.classList.add("cover");
      await wait(440);                         // .3s strip + .12s stagger
    }
    unmount(); typedAbort++;
    $$(".view").forEach(v => v.classList.remove("active"));
    const proj = r.view === "project" ? renderProject(r.id) : null;
    const view = $(`#view-${r.view}`);
    view.classList.add("active");
    scrollTo(0, 0); lastY = 0; $("#topbar").classList.remove("hide");
    document.title = r.view === "home" ? "Atharv Maheshwari · Engineering Physics" : `${view.dataset.title} · Atharv Maheshwari`;
    if (first) body.classList.add("noanim");
    if (r.view === "home") { heroTitle.classList.remove("go"); typeLoop(typedAbort); }
    armReveals(view, first);
    mount(r.view, proj);

    if (anim) { curtain.classList.remove("cover"); void curtain.offsetWidth; curtain.classList.add("reveal"); }
    if (r.view === "home") requestAnimationFrame(() => requestAnimationFrame(() => heroTitle.classList.add("go")));
    if (first) setTimeout(() => body.classList.remove("noanim"), 400);
    curRoute = r; curTab = r.tab; busy = false;          // unlock immediately
    if (anim) setTimeout(() => { if (!busy) curtain.classList.remove("reveal"); }, 560);
    if (pending) { const q = pending; pending = null; if (q.key !== curRoute.key) route(); }
  }
  addEventListener("hashchange", route);
  addEventListener("load", () => { movePill(parse().tab); route(); });
  document.fonts && document.fonts.ready.then(() => movePill(curTab));
  document.addEventListener("click", e => { if (e.target.closest('a[href="#"]')) e.preventDefault(); });
})();
