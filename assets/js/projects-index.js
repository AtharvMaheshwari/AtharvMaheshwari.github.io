/* Projects index in two parts.
   01 Academic research: one editorial row per project, each in its own colour, then shorter studies.
   02 Technical projects: a dark workshop band with a tile per project (the rover links to its own page).
   Lists come from cv.json: academicProjects, academicStudies, technicalProjects. */
(function () {
  "use strict";
  const { url, esc, cv, getJSON, projects, projectUrl, reveal, $, $$ } = window.Site;
  const HUE = { josephson: 255, phonons: 172, "ion-trap": 32, "topological-bands": 300, "star-clusters": 78 };

  /* oscilloscope trace for the lock-in tile: a noisy input and the recovered sine */
  function scope() {
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) - 0.5;
    const noisy = [], clean = [];
    for (let x = 0; x <= 400; x += 2) {
      const s = Math.sin(x / 400 * Math.PI * 6);
      noisy.push(`${x},${(60 - 14 * s + 38 * rnd()).toFixed(1)}`);
      clean.push(`${x},${(60 - 26 * s).toFixed(1)}`);
    }
    const grid = [...Array(9)].map((_, i) => `<line x1="${i * 50}" y1="0" x2="${i * 50}" y2="120"/>`).join("") + [...Array(5)].map((_, i) => `<line x1="0" y1="${i * 30}" x2="400" y2="${i * 30}"/>`).join("");
    return `<svg viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
      <g stroke="rgb(120 255 170 / .12)" stroke-width="1">${grid}</g>
      <polyline points="${noisy.join(" ")}" fill="none" stroke="rgb(120 255 170 / .35)" stroke-width="1"/>
      <polyline points="${clean.join(" ")}" fill="none" stroke="#7dffaa" stroke-width="2"/></svg>`;
  }

  cv().then(async (d) => {
    const [acad, studies, tech, rov] = await Promise.all([
      projects(d.academicProjects), projects(d.academicStudies),
      projects(d.technicalProjects.filter((s) => s !== "rover")), getJSON("content/rover.json"),
    ]);
    const R = d.rover;

    const art = (p) => p.cover
      ? `<img src="${url(p.cover)}" alt="" loading="lazy"${p.coverStyle ? ` style="${esc(p.coverStyle)}"` : ""}>`
      : `<div class="ar-draw">${window.Figures.get(p.figure || p.theme)}</div>`;
    const row = (p, i) => `
      <article class="ar" data-reveal style="--h:${HUE[p.slug] ?? 220}">
        <a class="ar-fig${p.cover ? "" : " ar-fig--draw"}" href="${projectUrl(p.slug)}" tabindex="-1" aria-hidden="true">${art(p)}</a>
        <div class="ar-text">
          <p class="ar-n">${String(i + 1).padStart(2, "0")}</p>
          <p class="ar-meta mono">${esc(p.kind)} · ${esc(p.dates)}</p>
          <h3><a href="${projectUrl(p.slug)}">${esc(p.title)}</a></h3>
          <p class="ar-short">${esc(p.short)}</p>
          ${p.supervisor || p.institution ? `<p class="ar-who">${esc([p.supervisor, p.institution].filter(Boolean).join(", "))}</p>` : ""}
          ${(p.tags || []).length ? `<ul class="ar-tags">${p.tags.slice(0, 4).map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
          <a class="arrow-link" href="${projectUrl(p.slug)}">Project page →</a>
        </div>
      </article>`;
    const study = (p) => `
      <li class="st" data-reveal>
        <p class="mono">${esc(p.kind)} · ${esc(p.dates)}</p>
        <h4>${esc(p.title)}</h4>
        <p>${esc(p.short)}</p>
      </li>`;

    const tile = (p) => {
      if (p.slug === "lock-in-amplifier") return `
        <article class="tt tt--scope" data-reveal>
          <div class="tt-screen">${scope()}</div>
          <div class="tt-body"><p class="mono tt-meta">${esc(p.kind)}${p.dates ? " · " + esc(p.dates) : ""}</p><h3>${esc(p.title)}</h3><p>${esc(p.short)}</p>${p.draft ? `<p class="mono tt-soon">Write-up coming soon</p>` : ""}</div>
        </article>`;
      const cls = p.slug === "braillify" ? "tt--braille" : "tt--blueprint";
      return `
        <article class="tt ${cls}" data-reveal>
          <div class="tt-art">${window.Figures.get(p.slug === "gyro-controller" ? "imu" : p.figure || p.theme)}</div>
          <div class="tt-body"><p class="mono tt-meta">${esc(p.kind)} · ${esc(p.dates)}</p><h3><a class="stretch" href="${projectUrl(p.slug)}">${esc(p.title)}</a></h3><p>${esc(p.short)}</p></div>
        </article>`;
    };
    const roverTile = `
      <article class="tt tt--rover" data-reveal>
        <img class="tt-photo" src="${url(rov.heroPhoto.src)}" alt="" loading="lazy">
        <div class="tt-body">
          <p class="mono tt-meta">${esc(R.team)} · ${esc(R.dates)}</p>
          <h3><a class="stretch" href="${url("rover/")}">Mars Rover Team</a></h3>
          <p>${esc(R.summary)} Building ${esc(rov.name)} for the ${esc(rov.season)}.</p>
          <p class="tt-roles mono">${R.roles.map((r) => esc(r.title)).join(" → ")}</p>
          <span class="tt-go mono">The rover page →</span>
        </div>
      </article>`;

    $("#plist").innerHTML = `
      <div class="wrap">
        <header class="page-head">
          <p class="eyebrow">Work</p>
          <h1>Projects</h1>
          <p class="lede">Academic research first, then technical projects.</p>
        </header>
      </div>
      <nav class="pi-switch" aria-label="Project sections"><div class="wrap">
        <a href="#academic" data-k="academic"><span class="mono">01</span> Academic research</a>
        <a href="#technical" data-k="technical"><span class="mono">02</span> Technical projects</a>
      </div></nav>
      <section class="pi-acad" id="academic" aria-labelledby="ac-h">
        <div class="wrap">
          <h2 id="ac-h" class="pi-h"><span class="mono">01</span> Academic research</h2>
          <div class="ar-list">${acad.map(row).join("")}</div>
          <h3 class="st-h">Shorter studies <span class="mono">course and research projects</span></h3>
          <ul class="st-list">${studies.map(study).join("")}</ul>
        </div>
      </section>
      <div class="pi-shift" aria-hidden="true"></div>
      <section class="pi-tech" id="technical" aria-labelledby="te-h">
        <div class="wrap">
          <h2 id="te-h" class="pi-h"><span class="mono">02</span> Technical projects</h2>
          <div class="tt-grid">${roverTile}${tech.map(tile).join("")}</div>
        </div>
      </section>`;

    /* the switch follows the scroll and turns dark over the technical band */
    const sw = $(".pi-switch"), links = $$(".pi-switch a");
    const setOn = (k) => { links.forEach((a) => a.classList.toggle("on", a.dataset.k === k)); sw.classList.toggle("dark", k === "technical"); };
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    io.observe($("#academic")); io.observe($("#technical"));
    setOn("academic");
    reveal();
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  });
})();
