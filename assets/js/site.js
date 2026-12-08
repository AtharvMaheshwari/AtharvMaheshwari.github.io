/* =====================================================================
   site.js: shared by every page.
   - works out the site root (so the site runs at the domain root or in a sub-folder)
   - renders the identical header + footer
   - theme toggle (light / dark), reveal-on-scroll
   - content loading helpers (content/*.json, content/projects/*.json)
   - the "cooling down" readout (pages with <body data-cooling>)
   ===================================================================== */
(function () {
  "use strict";
  const script = document.currentScript;
  const ROOT = script.src.replace(/assets\/js\/site\.js(\?.*)?$/, "");
  const url = (p) => (/^(https?:|mailto:|#)/.test(p) ? p : ROOT + p.replace(/^\.?\//, ""));

  /* ---------- tiny HTML helpers ---------- */
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  /* text from content/: fill("Hi {name}", {name}) → "Hi Atharv"; md() also escapes it, turns [text](link) into a link and \n into a line break */
  const fill = (s, v = {}) => String(s ?? "").replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
  const md = (s, v) => esc(fill(s, v)).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, h) => `<a href="${url(h.replace(/&amp;/g, "&"))}">${t}</a>`).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\n/g, "<br>");

  const ICON = {
    sun: '<svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 19h14"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.3 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.74c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.5h4V21H3V9.5Zm6.5 0h3.8v1.6h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1V21h-4v-5.1c0-1.22-.02-2.78-1.7-2.78-1.7 0-1.96 1.33-1.96 2.7V21h-4V9.5Z"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14m0 0-5-5m5 5-5 5"/></svg>',
  };

  /* ---------- content loading ---------- */
  const cache = {};
  const getJSON = (p) => (cache[p] ||= fetch(url(p), { cache: "no-cache" }).then((r) => { if (!r.ok) throw new Error(p + " " + r.status); return r.json(); }));
  /* all page data merged into one object; each part lives in its own file under content/ */
  /* every file's "text" block (the fixed wording of that page) is kept apart under text.<file> */
  const cv = () => (cache.__cv ||= Promise.all(["site", "home", "academics", "projects", "life", "rover/team"].map((f) => getJSON(`content/${f}.json`)))
    .then(([site, home, academics, projects, life, rover]) => ({ ...site, ...home, ...academics, ...projects, ...life, rover,
      text: { site: site.text, home: home.text, academics: academics.text, projects: projects.text, life: life.text } })));
  const project = (slug) => getJSON(`content/projects/${slug}.json`);
  const projects = (slugs) => Promise.all(slugs.map(project));
  const projectUrl = (slug) => url(`projects/${slug}/`);

  /* ---------- theme ---------- */
  const rootEl = document.documentElement;
  function setTheme(t) { rootEl.dataset.theme = t; try { localStorage.setItem("theme", t); } catch (e) {} document.dispatchEvent(new CustomEvent("themechange", { detail: t })); }

  /* ---------- header & footer (wording in content/site.json → text) ---------- */
  /* the header is placed at once (so nothing jumps) and filled when content/site.json arrives */
  const header = document.createElement("header");
  header.className = "site-header";
  document.body.prepend(header);
  function renderHeader(page, site) {
    const T = site.text, h = header, name = site.person.name;
    h.innerHTML = `
      <a class="skip" href="#main">${esc(T.skip)}</a>
      <div class="wrap">
        <a class="brand" href="${url("")}" aria-label="${esc(fill(T.brandLabel, { name }))}"><span class="brand-mark" aria-hidden="true">${esc(T.monogram)}</span><span>${esc(name)}</span></a>
        <nav class="nav" aria-label="${esc(T.navLabel)}">
          <ul id="nav-list">
            ${T.nav.map((n) => `<li><a href="${url(n.href)}" ${n.id === page ? 'aria-current="page"' : ""}>${esc(n.label)}</a></li>`).join("")}
          </ul>
          <button class="icon-btn theme-btn" type="button" aria-label="${esc(T.themeToggle)}">${ICON.moon}${ICON.sun}</button>
          <button class="icon-btn menu-btn" type="button" aria-label="${esc(T.menu)}" aria-expanded="false" aria-controls="nav-list">${ICON.menu}</button>
        </nav>
      </div>`;
    $(".theme-btn", h).addEventListener("click", () => setTheme(rootEl.dataset.theme === "dark" ? "light" : "dark"));
    const mb = $(".menu-btn", h), list = $("#nav-list", h);
    mb.addEventListener("click", () => { const o = list.classList.toggle("open"); mb.setAttribute("aria-expanded", o); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && list.classList.contains("open")) { list.classList.remove("open"); mb.setAttribute("aria-expanded", "false"); mb.focus(); } });
  }

  function renderFooter(site) {
    const f = document.createElement("footer"), v = { year: new Date().getFullYear(), name: site.person.name, date: site.updated };
    f.className = "site-footer";
    f.innerHTML = `<div class="wrap"><span>${esc(fill(site.text.footerLeft, v))}</span><span class="foot-r">${esc(fill(site.text.footerRight, v))}${site.text.footerGame ? `<a class="foot-game" href="${url(site.text.footerGameLink)}"><span aria-hidden="true">▸</span> ${esc(site.text.footerGame)}</a>` : ""}</span></div>`;
    document.body.append(f);
  }

  /* ---------- reveal on scroll ---------- */
  function reveal(scope = document) {
    const els = $$("[data-reveal]:not(.in)", scope);
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => io.observe(e));
  }

  /* ---------- cooling down: 300 K → 10 mK with scroll ---------- */
  function cooling(C) {
    const T0 = 300, T1 = 0.01, H0 = 40, H1 = -125; // copper → crimson → violet → cryo blue (avoids olive)
    const marks = C.marks;
    const lg = (T) => Math.log(T / T0) / Math.log(T1 / T0); // 0 at 300 K, 1 at 10 mK
    const el = document.createElement("div");
    el.className = "cryo";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "off");
    el.innerHTML = `<span class="cryo-read mono">300 K</span>
      <div class="cryo-col"><div class="cryo-track"><span class="cryo-dot"></span></div>
      <div class="cryo-ticks" aria-hidden="true">${marks.map((m) => `<span style="top:${(lg(m.T) * 100).toFixed(2)}%">${esc(m.label)}</span>`).join("")}</div></div>`;
    el.title = C.title;
    document.body.append(el);
    const dot = $(".cryo-dot", el), read = $(".cryo-read", el), ticks = $$(".cryo-ticks span", el);
    const fmt = (T) => (T >= 10 ? T.toFixed(0) + " K" : T >= 1 ? T.toFixed(1) + " K" : (T * 1000).toFixed(T < 0.1 ? 0 : 0) + " mK");
    const wide = matchMedia("(min-width: 1400px)");
    wide.addEventListener("change", () => update());
    let ticking = false;
    function update() {
      ticking = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(Math.max(scrollY / max, 0), 1) : 0;
      const T = T0 * Math.pow(T1 / T0, p);
      rootEl.style.setProperty("--hue", (H0 + (H1 - H0) * p).toFixed(1));
      if (wide.matches) { dot.style.top = (p * 100).toFixed(2) + "%"; dot.style.left = ""; } else { dot.style.left = (p * 100).toFixed(2) + "%"; dot.style.top = ""; }
      read.textContent = fmt(T);
      ticks.forEach((t, i) => t.classList.toggle("hit", T <= marks[i].T * 1.0001));
    }
    addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener("resize", update);
    update();
  }

  /* ---------- links open in a new tab ----------
     Every link except in-site page navigation and mailto: opens in a new tab.
     That covers the CV (and any PDF), which then opens in the browser's
     PDF viewer instead of downloading. Applied to links added later too. */
  function newTab(scope) {
    scope.querySelectorAll("a[href]").forEach((a) => {
      const href = a.getAttribute("href");
      if (/^(mailto:|tel:|#)/.test(href)) return;
      const u = new URL(a.href, location.href);
      const sitePage = u.origin === location.origin && u.href.startsWith(ROOT) && !/\.[a-z0-9]{2,5}$/i.test(u.pathname);
      if (sitePage) return;
      a.target = "_blank";
      a.rel = "noopener";
      a.removeAttribute("download");
    });
  }
  new MutationObserver((muts) => muts.forEach((m) => m.addedNodes.forEach((n) => n.nodeType === 1 && newTab(n)))).observe(document.documentElement, { childList: true, subtree: true });

  /* ---------- page transitions: content rises in when it arrives; links prefetch on hover ---------- */
  function enterPage() {
    const m = $("#main");
    if (m) {
      const go = () => { m.classList.add("page-enter"); mo.disconnect(); };
      const mo = new MutationObserver(() => { if ([...m.children].some((c) => c.children.length)) go(); });
      mo.observe(m, { childList: true, subtree: true });
      if ([...m.children].some((c) => c.children.length)) go();
    }
    if (HTMLScriptElement.supports && HTMLScriptElement.supports("speculationrules")) {
      const sr = document.createElement("script");
      sr.type = "speculationrules";
      sr.textContent = JSON.stringify({ prefetch: [{ source: "document", where: { href_matches: ROOT + "*" }, eagerness: "moderate" }] });
      document.head.append(sr);
    }
  }

  /* the theme is locked to the visitor's choice: it changes only through the toggle, and every page
     (including ones restored with the back button, and other open tabs) follows the saved choice */
  const saved = () => { try { return localStorage.getItem("theme"); } catch (e) { return null; } };
  const sync = () => { const t = saved() || "dark"; if (rootEl.dataset.theme !== t) { rootEl.dataset.theme = t; document.dispatchEvent(new CustomEvent("themechange", { detail: t })); } };
  addEventListener("pageshow", sync);
  addEventListener("storage", (e) => { if (e.key === "theme") sync(); });

  /* the header's grid follows the page grid as you scroll */
  let syq = false;
  const sy = () => { syq = false; rootEl.style.setProperty("--sy", Math.round(scrollY)); };
  addEventListener("scroll", () => { if (!syq) { syq = true; requestAnimationFrame(sy); } }, { passive: true });
  sy();

  /* ---------- boot ---------- */
  const page = document.body.dataset.page || "";
  const siteData = getJSON("content/site.json");
  siteData.then((site) => {
    renderHeader(page, site);
    if (document.body.hasAttribute("data-cooling")) cooling(site.text.cooling);
  }).catch((e) => {
    console.error(e);
    const m = $("#main");
    if (m) m.insertAdjacentHTML("afterbegin", '<p class="wrap" style="padding:2rem 0;color:#b00">Content could not load. Serve the folder over HTTP (python3 -m http.server) instead of opening the file directly.</p>');
  });
  const ready = siteData.then((site) => { renderFooter(site); return site; });
  newTab(document);
  enterPage();
  document.addEventListener("DOMContentLoaded", () => reveal());

  window.Site = { ROOT, url, esc, fill, md, $, $$, ICON, getJSON, cv, project, projects, projectUrl, ready, reveal };
})();
