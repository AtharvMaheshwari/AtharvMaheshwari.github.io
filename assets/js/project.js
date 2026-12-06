/* Shared project-page template.
   Every project page has the same structure: title, summary and links at the top; then
   why → what was to be done → what I did → what I'm doing now → what I expect → results
   (each only if the project's file has it), figures, and an interactive figure at the end
   when the project sets "viz". The theme only changes the hero background.
   Stub pages just set <body data-slug="...">. */
(function () {
  "use strict";
  const { url, esc, fill, cv, project, projects, projectUrl, reveal, $ } = window.Site;
  const slug = document.body.dataset.slug;

  /* which script draws each interactive figure; titles and notes are in content/projects.json → text.figures */
  const VIZ = { braille: "braille.js", saddle: "saddle.js" };
  let PT = {};

  Promise.all([cv(), project(slug)]).then(async ([d, p]) => {
    const T = (PT = d.text.projects.projectPage);
    document.title = p.title + fill(d.text.site.titleSuffix, { name: d.person.name });
    document.body.classList.add("theme-" + (p.theme || "default"));
    const order = d.pageOrder.includes(slug) ? d.pageOrder : [slug, ...d.pageOrder];
    const i = order.indexOf(slug);
    const [prev, next] = await projects([order[(i - 1 + order.length) % order.length], order[(i + 1) % order.length]]);
    const viz = VIZ[p.viz] && { file: VIZ[p.viz], ...d.text.projects.figures[p.viz] };
    const list = (arr) => `<ul class="plist">${arr.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
    const metaRow = (k, v) => (v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : "");
    const link = (t, u) => (u ? `<a href="${esc(u)}" rel="noopener">${esc(t)}</a>` : esc(t));
    const sec = (k, body) => `<section class="proj-sec" aria-labelledby="${k}-h"><h2 id="${k}-h" class="sec-h">${esc(T[k])}</h2>${body}</section>`;

    $("#project").innerHTML = `
    <article class="proj">
      <header class="proj-hero">
        <div class="proj-bg" aria-hidden="true"></div>
        <div class="wrap proj-hero-in">
          <nav class="crumbs mono" aria-label="${esc(T.crumbsLabel)}"><a href="${url("projects/")}">${esc(T.crumbProjects)}</a> <span aria-hidden="true">/</span> ${p.section === "rover" ? `<a href="${url("rover/")}">${esc(T.crumbRover)}</a> <span aria-hidden="true">/</span> ` : ""}<span>${esc(p.kind)}</span></nav>
          <h1>${esc(p.title)}</h1>
          <p class="lede">${esc(p.summary)}</p>
          <ul class="tags">${(p.tags || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
          ${p.links && p.links.length ? `<div class="btn-row proj-links" aria-label="${esc(T.linksLabel)}">${p.links.map((l, k) => `<a class="btn${k ? "" : " btn--solid"}" href="${esc(l.url)}" rel="noopener">${esc(l.label)} <span aria-hidden="true">↗</span></a>`).join("")}</div>` : ""}
        </div>
      </header>

      <div class="wrap proj-body">
        <aside class="proj-meta" aria-label="${esc(T.detailsLabel)}">
          <dl>
            ${metaRow(esc(T.supervisor), p.supervisor && link(p.supervisor, p.supervisorUrl))}
            ${metaRow(esc(T.group), p.group && link(p.group, p.groupUrl))}
            ${metaRow(esc(T.institution), p.institution && esc(p.institution))}
            ${metaRow(esc(T.dates), `<span class="mono">${esc(p.dates)}</span>`)}
            ${metaRow(esc(T.type), esc(p.kind))}
          </dl>
          ${p.stat ? `<p class="proj-stat"><span class="mono">${esc(p.stat.value)}<small>${esc(p.stat.unit)}</small></span>${esc(p.stat.label)}</p>` : ""}
        </aside>

        <div class="proj-main">
          ${p.why ? sec("why", `<p class="proj-why">${esc(p.why)}</p>`) : ""}
          ${["aim", "done", "doing", "expect", "results"].map((k) => (p[k] && p[k].length ? sec(k, list(p[k])) : "")).join("")}
          ${p.images && p.images.length ? sec("figures", `<div class="gallery">${p.images.map((im, k) => `<figure class="gal-item${im.wide ? " wide" : ""}"><a href="${url(im.full || im.src)}"><img src="${url(im.src)}" alt="${esc(im.alt || im.caption || "")}" loading="lazy"${im.w ? ` width="${im.w}" height="${im.h}"` : ""}></a>${im.caption ? `<figcaption><span class="mono">${esc(T.fig)} ${k + 1}</span> ${esc(im.caption)}</figcaption>` : ""}</figure>`).join("")}</div>`) : ""}
          ${viz ? `<section class="viz-sec" aria-labelledby="viz-h">
            <h2 id="viz-h" class="sec-h">${esc(viz.title)}</h2>
            <div class="viz" id="viz" data-file="${viz.file}"><p class="viz-loading mono">${esc(T.loading)}</p></div>
            <p class="viz-note">${esc(viz.note)}</p>
          </section>` : ""}
        </div>
      </div>

      <nav class="wrap proj-pager" aria-label="${esc(T.moreLabel)}">
        <a href="${projectUrl(prev.slug)}"><span class="mono">${esc(T.previous)}</span>${esc(prev.title)}</a>
        <a href="${projectUrl(next.slug)}"><span class="mono">${esc(T.next)}</span>${esc(next.title)}</a>
      </nav>
    </article>`;
    reveal();
    themeBackground(p.theme);
    if (viz) lazyViz($("#viz"));
  }).catch((e) => { console.error(e); cv().then((d) => { const T = d.text.projects.projectPage; $("#project").innerHTML = `<div class="wrap section"><h1>${esc(T.notFound)}</h1><p><a href="${url("projects/")}">${esc(T.allProjects)}</a></p></div>`; }); });

  /* load the interactive figure only when it scrolls near view */
  function lazyViz(box) {
    const go = () => {
      const s = document.createElement("script");
      s.src = url("assets/js/viz/" + box.dataset.file);
      s.onload = () => { box.innerHTML = ""; window.Viz[box.dataset.file.replace(".js", "")](box); };
      s.onerror = () => { box.innerHTML = `<p class="viz-loading mono">${esc(PT.vizError)}</p>`; };
      document.body.append(s);
    };
    if (!("IntersectionObserver" in window)) return go();
    const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); go(); } }, { rootMargin: "300px" });
    io.observe(box);
  }

  /* subtle themed hero backgrounds (static unless motion is allowed) */
  function themeBackground(theme) {
    const bg = $(".proj-bg");
    if (!bg) return;
    if (["honeycomb", "lattice", "chip", "blueprint", "braille"].includes(theme)) { bg.innerHTML = window.Figures.get(theme + "-bg"); const sv = bg.querySelector("svg"); sv.setAttribute("preserveAspectRatio", "xMidYMid slice"); sv.removeAttribute("role"); sv.setAttribute("aria-hidden", "true"); return; }
    if (theme !== "nightsky") return;
    const c = document.createElement("canvas"); bg.append(c);
    const x = c.getContext("2d"), still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W, H, stars = [];
    const size = () => { const r = devicePixelRatio || 1; W = bg.clientWidth; H = bg.clientHeight; c.width = W * r; c.height = H * r; x.setTransform(r, 0, 0, r, 0, 0); stars = Array.from({ length: Math.round(W * H / 2600) }, () => ({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.2 + 0.2, p: Math.random() * 6.28, s: 0.5 + Math.random() * 1.5, h: Math.random() })); };
    const draw = (t) => {
      x.clearRect(0, 0, W, H);
      for (const s of stars) { const a = still ? 0.7 : 0.45 + 0.4 * Math.sin(s.p + t * 0.001 * s.s); x.fillStyle = s.h < 0.15 ? `rgba(170,200,255,${a})` : s.h > 0.9 ? `rgba(255,210,160,${a})` : `rgba(255,255,255,${a})`; x.beginPath(); x.arc(s.x, s.y, s.r, 0, 6.283); x.fill(); }
      if (!still && vis) requestAnimationFrame(draw);
    };
    let vis = true;
    new IntersectionObserver((e) => { const was = vis; vis = e[0].isIntersecting; if (vis && !was && !still) requestAnimationFrame(draw); }).observe(bg);
    size(); addEventListener("resize", () => { size(); if (still) draw(0); });
    requestAnimationFrame(draw);
  }
})();
