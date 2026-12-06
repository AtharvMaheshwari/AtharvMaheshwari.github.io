/* A project opens as a side panel over the Projects list, not as a page of its own.
   The address bar still changes to projects/<slug>/, so links, Back and Google all work;
   opening projects/<slug>/ directly shows the list with that panel already open.
   Each panel reads like an abstract: kind and dates, title, who and where, links,
   one paragraph (abstract), a few bullets (points), what's next (next, ongoing work),
   every figure at full width (figs sets which come first; clicking one opens it full-screen
   in a viewer on the page, ← → to step through), and a playable figure
   at the very end for the projects that have one (viz: braille, saddle, haldane).
   Content: content/projects/<slug>.json; fixed wording: content/projects.json → text.projectPage. */
(function () {
  "use strict";
  const { url, esc, md, cv, project, projects, projectUrl, $ } = window.Site;
  const VIZ = { braille: "braille.js", saddle: "saddle.js", haldane: "haldane.js" };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let el, D, T, order = [], current = null, opener = null, baseTitle = document.title, fromList = false;
  let lb, figs = [], fi = 0;

  /* full-screen figure viewer, on the page itself */
  function viewer() {
    if (lb) return lb;
    lb = document.createElement("dialog");
    lb.className = "lb";
    lb.setAttribute("aria-label", T.viewerLabel);
    lb.innerHTML = `<div class="lb-stage"></div>
      <p class="lb-cap"><span class="lb-t"></span><span class="lb-n mono"></span></p>
      <button type="button" class="lb-btn lb-prev" aria-label="${esc(T.prevFigure)}">‹</button>
      <button type="button" class="lb-btn lb-next" aria-label="${esc(T.nextFigure)}">›</button>
      <button type="button" class="lb-btn lb-close" aria-label="${esc(T.close)}">×</button>`;
    document.body.append(lb);
    lb.querySelector(".lb-prev").onclick = () => step(-1);
    lb.querySelector(".lb-next").onclick = () => step(1);
    lb.querySelector(".lb-close").onclick = () => lb.close();
    lb.addEventListener("click", (e) => { if (e.target === lb || e.target.classList.contains("lb-stage")) lb.close(); });
    lb.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") step(-1); if (e.key === "ArrowRight") step(1); });
    lb.addEventListener("close", () => { lb.querySelector(".lb-stage").innerHTML = ""; });
    let x0 = null;
    lb.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    lb.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); });
    return lb;
  }
  function showFig() {
    const im = figs[fi];
    lb.querySelector(".lb-stage").innerHTML = `<img src="${url(im.full || im.src)}" alt="${esc(im.alt || im.caption || "")}"${im.w ? ` width="${im.w}" height="${im.h}"` : ""}>`;
    lb.querySelector(".lb-t").textContent = im.caption || "";
    lb.querySelector(".lb-n").textContent = figs.length > 1 ? `${fi + 1} / ${figs.length}` : "";
    lb.querySelectorAll(".lb-prev, .lb-next").forEach((b) => (b.hidden = figs.length < 2));
  }
  function step(d) { fi = (fi + d + figs.length) % figs.length; showFig(); }

  function build() {
    el = document.createElement("div");
    el.className = "pp";
    el.hidden = true;
    el.innerHTML = `<div class="pp-backdrop" data-close></div>
      <div class="pp-sheet" role="dialog" aria-modal="true" aria-labelledby="pp-title" tabindex="-1">
        <button type="button" class="pp-x icon-btn" data-close aria-label="${esc(T.close)}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
        <div class="pp-body"></div>
      </div>`;
    document.body.append(el);
    el.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) close(); });
    el.addEventListener("keydown", (e) => {
      if (e.key === "Escape") { e.preventDefault(); close(); }
      if (e.key === "Tab") {   // keep focus inside the panel
        const f = [...el.querySelectorAll('a[href], button, input, [tabindex]:not([tabindex="-1"])')].filter((x) => x.offsetParent);
        if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }
    });
  }

  function render(p, prev, next) {
    const link = (t, u) => (u ? `<a href="${esc(u)}" rel="noopener">${esc(t)}</a>` : esc(t));
    const who = [p.supervisor && link(p.supervisor, p.supervisorUrl), p.group && link(p.group, p.groupUrl), p.institution && esc(p.institution)].filter(Boolean).join(" · ");
    const imgs = p.images || [];
    const first = (p.figs || []).map((r) => imgs.find((im) => im.src.endsWith("/" + r))).filter(Boolean);
    figs = [...first, ...imgs.filter((im) => !first.includes(im))];
    const fig = (im, k) => `<figure class="pp-fig"><a href="${url(im.full || im.src)}" data-fig="${k}"><img src="${url(im.src)}" alt="${esc(im.alt || im.caption || "")}" loading="lazy"${im.w ? ` width="${im.w}" height="${im.h}"` : ""}></a>${im.caption ? `<figcaption>${esc(im.caption)}</figcaption>` : ""}</figure>`;
    const viz = VIZ[p.viz] && { file: VIZ[p.viz], ...D.text.projects.figures[p.viz] };
    return `
      <p class="pp-kind mono">${esc(p.kind)} · ${esc(p.dates)}</p>
      <h2 id="pp-title">${esc(p.title)}</h2>
      ${who ? `<p class="pp-who">${who}</p>` : ""}
      ${p.links && p.links.length ? `<div class="btn-row pp-links">${p.links.map((l, k) => `<a class="btn${k ? "" : " btn--solid"}" href="${esc(l.url)}" rel="noopener">${esc(l.label)} <span aria-hidden="true">↗</span></a>`).join("")}</div>` : ""}
      <p class="pp-abstract">${md(p.abstract || p.summary || "")}</p>
      ${p.points && p.points.length ? `<ul class="pp-points">${p.points.map((x) => `<li>${md(x)}</li>`).join("")}</ul>` : ""}
      ${p.next ? `<p class="pp-next"><span class="mono">${esc(T.nextLabel)}</span> ${md(p.next)}</p>` : ""}
      ${figs.length ? `<div class="pp-figs${figs.length > 1 ? " pp-figs--2" : ""}">${masonry(figs, fig)}</div>` : ""}
      ${viz ? `<section class="pp-viz" aria-labelledby="viz-h"><h3 id="viz-h">${esc(viz.title)}</h3>
        <div class="viz" id="viz" data-file="${viz.file}"><p class="viz-loading mono">${esc(T.loading)}</p></div>
        <p class="viz-note">${esc(viz.note)}</p></section>` : ""}
      <nav class="pp-pager" aria-label="${esc(T.moreLabel)}">
        <a href="${projectUrl(prev.slug)}" data-slug="${esc(prev.slug)}"><span class="mono">${esc(T.previous)}</span>${esc(prev.title)}</a>
        <a href="${projectUrl(next.slug)}" data-slug="${esc(next.slug)}"><span class="mono">${esc(T.next)}</span>${esc(next.title)}</a>
      </nav>`;
  }

  /* two columns, each figure at its own height: every figure goes into whichever column is shorter so far,
     so a short figure never leaves a gap beside a tall one. On phones the columns dissolve and the
     figures fall back into their original order (style order). */
  function masonry(list, fig) {
    if (list.length < 2) return list.map(fig).join("");
    const cols = [[], []], h = [0, 0];
    list.forEach((im, k) => {
      const c = h[0] <= h[1] ? 0 : 1;
      cols[c].push(fig(im, k).replace('<figure class="pp-fig"', `<figure class="pp-fig" style="order:${k}"`));
      h[c] += (im.w && im.h ? im.h / im.w : 0.75) + 0.12;   // 0.12: caption and gap
    });
    return cols.map((c) => `<div class="pp-col">${c.join("")}</div>`).join("");
  }

  function loadViz(box) {
    const s = document.createElement("script");
    s.src = url("assets/js/viz/" + box.dataset.file);
    s.onload = () => { box.innerHTML = ""; window.Viz[box.dataset.file.replace(".js", "")](box); };
    s.onerror = () => { box.innerHTML = `<p class="viz-loading mono">${esc(T.vizError)}</p>`; };
    document.body.append(s);
  }

  async function open(slug, { push = true, replace = false } = {}) {
    const i = order.indexOf(slug);
    if (i < 0) return false;
    const [p, [prev, next]] = await Promise.all([project(slug), projects([order[(i - 1 + order.length) % order.length], order[(i + 1) % order.length]])]);
    if (!el) build();
    if (!current) opener = document.activeElement;
    current = slug;
    const body = el.querySelector(".pp-body");
    body.innerHTML = render(p, prev, next);
    el.querySelector(".pp-sheet").scrollTop = 0;
    body.querySelectorAll(".pp-pager a").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); open(a.dataset.slug, { replace: true }); }));
    const v = body.querySelector("#viz"); if (v) loadViz(v);
    body.querySelectorAll("[data-fig]").forEach((a) => a.addEventListener("click", (e) => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault(); fi = +a.dataset.fig; viewer(); showFig(); lb.showModal();
    }));
    document.title = p.title + baseTitle.slice(baseTitle.indexOf(" · "));
    if (replace) history.replaceState({ slug }, "", projectUrl(slug));        // Previous / Next inside the panel: one history entry
    else if (push) { history.pushState({ slug }, "", projectUrl(slug)); fromList = true; }
    if (el.hidden) {
      el.hidden = false;
      document.documentElement.classList.add("pp-open");
      requestAnimationFrame(() => el.classList.add("in"));
    }
    el.querySelector(".pp-sheet").focus({ preventScroll: true });
    return true;
  }

  function close({ push = true } = {}) {
    if (!el || el.hidden || !current) return;
    current = null;
    el.classList.remove("in");
    document.documentElement.classList.remove("pp-open");
    const done = () => { el.hidden = true; el.querySelector(".pp-body").innerHTML = ""; };
    still ? done() : setTimeout(done, 320);
    document.title = baseTitle;
    if (push) {   // opened from the list: step back to it; opened from a direct link: go to the list's address
      if (fromList) history.back(); else history.pushState({}, "", url("projects/"));
    }
    fromList = false;
    if (opener && opener.focus) opener.focus({ preventScroll: true });
  }

  /* called by the Projects list once it has rendered */
  window.ProjectPanel = {
    async init(root) {
      D = await cv();
      T = D.text.projects.projectPage;
      order = D.pageOrder;
      baseTitle = D.text.projects.title;
      root.addEventListener("click", (e) => {
        const a = e.target.closest("a[href]");
        if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        const m = new URL(a.href, location.href).pathname.match(/\/projects\/([\w-]+)\/?$/);
        if (m && order.includes(m[1])) { e.preventDefault(); open(m[1]); }
      });
      addEventListener("popstate", () => {
        const m = location.pathname.match(/\/projects\/([\w-]+)\/?$/);
        m && order.includes(m[1]) ? open(m[1], { push: false }) : close({ push: false });
      });
      const s = document.body.dataset.slug;   // opened directly at projects/<slug>/
      if (s) { await open(s, { push: false }); history.replaceState({ slug: s }, "", location.href); }
    },
    open, close,
  };
})();
