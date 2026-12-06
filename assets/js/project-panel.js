/* A project opens as a side panel over the Projects list, not as a page of its own.
   The address bar still changes to projects/<slug>/, so links, Back and Google all work;
   opening projects/<slug>/ directly shows the list with that panel already open.
   Each panel reads like an abstract: kind and dates, title, who and where, links,
   one paragraph (abstract), a few bullets (points), what's next (next, ongoing work),
   figures (figs picks which; the rest show as small thumbnails), and a playable figure
   at the very end for the projects that have one (viz: braille, saddle, haldane).
   Content: content/projects/<slug>.json; fixed wording: content/projects.json → text.projectPage. */
(function () {
  "use strict";
  const { url, esc, md, cv, project, projects, projectUrl, $ } = window.Site;
  const VIZ = { braille: "braille.js", saddle: "saddle.js", haldane: "haldane.js" };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let el, D, T, order = [], current = null, opener = null, baseTitle = document.title, fromList = false;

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
    const pick = (p.figs || []).map((r) => imgs.find((im) => im.src.endsWith("/" + r))).filter(Boolean);
    const main = pick.length ? pick : imgs.slice(0, 2);
    const rest = imgs.filter((im) => !main.includes(im));
    const fig = (im) => `<figure class="pp-fig"><a href="${url(im.full || im.src)}"><img src="${url(im.src)}" alt="${esc(im.alt || im.caption || "")}" loading="lazy"${im.w ? ` width="${im.w}" height="${im.h}"` : ""}></a>${im.caption ? `<figcaption>${esc(im.caption)}</figcaption>` : ""}</figure>`;
    const viz = VIZ[p.viz] && { file: VIZ[p.viz], ...D.text.projects.figures[p.viz] };
    return `
      <p class="pp-kind mono">${esc(p.kind)} · ${esc(p.dates)}</p>
      <h2 id="pp-title">${esc(p.title)}</h2>
      ${who ? `<p class="pp-who">${who}</p>` : ""}
      ${p.links && p.links.length ? `<div class="btn-row pp-links">${p.links.map((l, k) => `<a class="btn${k ? "" : " btn--solid"}" href="${esc(l.url)}" rel="noopener">${esc(l.label)} <span aria-hidden="true">↗</span></a>`).join("")}</div>` : ""}
      <p class="pp-abstract">${md(p.abstract || p.summary || "")}</p>
      ${p.points && p.points.length ? `<ul class="pp-points">${p.points.map((x) => `<li>${md(x)}</li>`).join("")}</ul>` : ""}
      ${p.next ? `<p class="pp-next"><span class="mono">${esc(T.nextLabel)}</span> ${md(p.next)}</p>` : ""}
      ${main.length ? `<div class="pp-figs${main.length > 1 ? " pp-figs--2" : ""}">${main.map(fig).join("")}</div>` : ""}
      ${rest.length ? `<div class="pp-thumbs" aria-label="${esc(T.moreFigures)}">${rest.map((im) => `<a href="${url(im.full || im.src)}" title="${esc(im.caption || "")}"><img src="${url(im.src)}" alt="${esc(im.alt || im.caption || "")}" loading="lazy"></a>`).join("")}</div>` : ""}
      ${viz ? `<section class="pp-viz" aria-labelledby="viz-h"><h3 id="viz-h">${esc(viz.title)}</h3>
        <div class="viz" id="viz" data-file="${viz.file}"><p class="viz-loading mono">${esc(T.loading)}</p></div>
        <p class="viz-note">${esc(viz.note)}</p></section>` : ""}
      <nav class="pp-pager" aria-label="${esc(T.moreLabel)}">
        <a href="${projectUrl(prev.slug)}" data-slug="${esc(prev.slug)}"><span class="mono">${esc(T.previous)}</span>${esc(prev.title)}</a>
        <a href="${projectUrl(next.slug)}" data-slug="${esc(next.slug)}"><span class="mono">${esc(T.next)}</span>${esc(next.title)}</a>
      </nav>`;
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
