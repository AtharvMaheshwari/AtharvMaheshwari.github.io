/* Shared project-page template.
   Every project page = same structure (summary, supervisor & dates, role,
   method, results, links). Only the theme "skin" + the interactive figure
   change, picked by the project's `theme` field. Stub pages just set
   <body data-slug="...">. */
(function () {
  "use strict";
  const { url, esc, cv, project, projects, projectUrl, reveal, $ } = window.Site;
  const slug = document.body.dataset.slug;

  const VIZ = {
    arm: { file: "arm.js", title: "Take the arm apart", note: "The arm from the rover CAD. Choose a part, set the explode, drag to rotate." },
    cycloid: { file: "cycloid.js", title: "How a cycloidal drive reduces speed", note: "Live kinematics of a cycloidal reducer: the eccentric input spins the lobed disc inside a ring of pins. With N pins and N−1 lobes, the disc turns backwards once for every N−1 input turns, and every lobe stays in contact, which is why it can run with near-zero backlash." },
    braille: { file: "braille.js", title: "Type in 8-dot Braille", note: "Each raised dot is one pin on the device, lifted by its own electromagnetic actuator. Letters a–z; dot 7 marks a capital." },
    chip: { file: "josephson.js", title: "The junction as a particle in a tilted washboard", note: "Toy RCSJ model in normalised units. Raise the bias current past the critical current and the phase starts to run: a voltage appears across the junction." },
    lattice: { file: "phonon.js", title: "A phonon band in 3D", note: "Illustrative: the acoustic band ω(k) of a 2D square lattice with nearest-neighbour springs (add second-neighbour springs with the slider). Drag to rotate. The real tool computes full band structures from DFT force constants." },
    saddle: { file: "saddle.js", title: "Spin the saddle", note: "Live simulation of a ball rolling on a rotating saddle. It starts too slow, so the ball rolls off. Raise Ω above the threshold and the rotating potential averages into a trap: the same physics as a Paul trap." },
    nightsky: { file: "hr.js", title: "Main-sequence fitting", note: "Illustrative synthetic cluster, not the GIT data. Slide the observed sequence until it sits on the standard main sequence; the shift is the distance modulus." },
    honeycomb: { file: "haldane.js", title: "Haldane model: Berry curvature", note: "Berry curvature of the lower band over the Brillouin zone, computed live. Change the mass M and flux phase φ and watch the Chern number jump at M = ±3√3 t₂ sin φ." },
  };

  Promise.all([cv(), project(slug), fetch(url("content/projects/index.json")).then((r) => r.json())]).then(async ([d, p, all]) => {
    document.title = `${p.title} · Atharv Maheshwari`;
    document.body.classList.add("theme-" + (p.theme || "default"));
    const order = d.mainProjects.filter((s) => all.includes(s));
    const i = order.indexOf(slug);
    const [prev, next] = await projects([order[(i - 1 + order.length) % order.length], order[(i + 1) % order.length]]);
    const viz = VIZ[p.viz || p.theme];
    const list = (arr) => `<ul class="plist">${arr.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
    const metaRow = (k, v) => (v ? `<div><dt>${k}</dt><dd>${v}</dd></div>` : "");
    const link = (t, u) => (u ? `<a href="${esc(u)}" rel="noopener">${esc(t)}</a>` : esc(t));

    $("#project").innerHTML = `
    <article class="proj">
      <header class="proj-hero">
        <div class="proj-bg" aria-hidden="true"></div>
        <div class="wrap proj-hero-in">
          <nav class="crumbs mono" aria-label="Breadcrumb"><a href="${url("projects/")}">Projects</a> <span aria-hidden="true">/</span> ${p.section === "rover" ? `<a href="${url("rover/")}">Mars Rover</a> <span aria-hidden="true">/</span> ` : ""}<span>${esc(p.kind)}</span></nav>
          <h1>${esc(p.title)}</h1>
          <p class="lede">${esc(p.summary)}</p>
          <ul class="tags">${(p.tags || []).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
        </div>
      </header>

      <div class="wrap proj-body">
        <aside class="proj-meta" aria-label="Project details">
          <dl>
            ${metaRow("Supervisor", p.supervisor && link(p.supervisor, p.supervisorUrl))}
            ${metaRow("Group", p.group && link(p.group, p.groupUrl))}
            ${metaRow("Institution", p.institution && esc(p.institution))}
            ${metaRow("Dates", `<span class="mono">${esc(p.dates)}</span>`)}
            ${metaRow("Type", esc(p.kind))}
          </dl>
          ${p.stat ? `<p class="proj-stat"><span class="mono">${esc(p.stat.value)}<small>${esc(p.stat.unit)}</small></span>${esc(p.stat.label)}</p>` : ""}
          ${p.links && p.links.length ? `<div class="proj-links">${p.links.map((l) => `<a class="btn" href="${esc(l.url)}" rel="noopener">${esc(l.label)} <span aria-hidden="true">↗</span></a>`).join("")}</div>` : ""}
        </aside>

        <div class="proj-main">
          ${viz ? `<section class="viz-sec" aria-labelledby="viz-h">
            <h2 id="viz-h" class="sec-h"><span class="mono">Fig.</span> ${esc(viz.title)}</h2>
            <div class="viz" id="viz" data-file="${viz.file}"><p class="viz-loading mono">Loading interactive figure…</p></div>
            <p class="viz-note">${esc(viz.note)}</p>
          </section>` : `<figure class="viz-static">${window.Figures.get(p.figure || p.theme)}</figure>`}
          <section aria-labelledby="role-h"><h2 id="role-h" class="sec-h"><span class="mono">01</span> My role</h2>${list(p.role || [])}</section>
          <section aria-labelledby="method-h"><h2 id="method-h" class="sec-h"><span class="mono">02</span> Method</h2>${list(p.method || [])}</section>
          <section aria-labelledby="results-h"><h2 id="results-h" class="sec-h"><span class="mono">03</span> Results</h2>${list(p.results || [])}</section>
          ${p.images && p.images.length ? `<section aria-labelledby="gal-h"><h2 id="gal-h" class="sec-h"><span class="mono">04</span> Figures</h2>
            <div class="gallery">${p.images.map((im, k) => `<figure class="gal-item${im.wide ? " wide" : ""}"><a href="${url(im.full || im.src)}"><img src="${url(im.src)}" alt="${esc(im.alt || im.caption || "")}" loading="lazy"${im.w ? ` width="${im.w}" height="${im.h}"` : ""}></a>${im.caption ? `<figcaption><span class="mono">Fig. ${k + 1}</span> ${esc(im.caption)}</figcaption>` : ""}</figure>`).join("")}</div></section>` : ""}
          <section aria-labelledby="links-h"><h2 id="links-h" class="sec-h"><span class="mono">${p.images && p.images.length ? "05" : "04"}</span> Links</h2>
            ${p.links && p.links.length ? `<ul class="plist">${p.links.map((l) => `<li><a class="ext" href="${esc(l.url)}" rel="noopener">${esc(l.label)}</a></li>`).join("")}</ul>` : `<p class="muted">No public documents yet.</p>`}
          </section>
        </div>
      </div>

      <nav class="wrap proj-pager" aria-label="More projects">
        <a href="${projectUrl(prev.slug)}"><span class="mono">← Previous</span>${esc(prev.title)}</a>
        <a href="${projectUrl(next.slug)}"><span class="mono">Next →</span>${esc(next.title)}</a>
      </nav>
    </article>`;
    reveal();
    themeBackground(p.theme);
    if (viz) lazyViz($("#viz"));
  }).catch((e) => { console.error(e); $("#project").innerHTML = `<div class="wrap section"><h1>Project not found</h1><p><a href="${url("projects/")}">All projects</a></p></div>`; });

  /* load the interactive figure only when it scrolls near view */
  function lazyViz(box) {
    const go = () => {
      const s = document.createElement("script");
      s.src = url("assets/js/viz/" + box.dataset.file);
      s.onload = () => { box.innerHTML = ""; window.Viz[box.dataset.file.replace(".js", "")](box); };
      s.onerror = () => { box.innerHTML = '<p class="viz-loading mono">The interactive figure could not load.</p>'; };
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
