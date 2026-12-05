/* Rover: design and fabrication of the Mars rover (Mars Rover Team, IIT Bombay).
   Content from content/rover/ (team.json, page.json, cad.json). */
(function () {
  "use strict";
  const { url, esc, fill, md, cv, reveal, $, $$ } = window.Site;
  let T = {};   // wording, from content/rover/page.json → text

  /* ---------- mission patch: generated SVG badge ---------- */
  const PATCH_COL = { "URC-23": "#ff8a4c", "IRC-25": "#7ee0a1", "ERC-25": "#6fd3ff", "SSEA-26": "#e7c66b", "LEAD-26": "#ff6b8b" };
  function patch(m, i) {
    const c = PATCH_COL[m.code] || "#ff8a4c", id = "pp" + i;
    const big = m.result.match(/^(\d)(st|nd|rd|th)/i);
    const center = big ? `<text x="60" y="68" text-anchor="middle" font-family="Barlow Condensed" font-weight="700" font-size="40" fill="${c}">${big[1]}<tspan font-size="16" dy="-16">${big[2].toUpperCase()}</tspan></text>`
      : `<text x="60" y="66" text-anchor="middle" font-family="Barlow Condensed" font-weight="600" font-size="20" letter-spacing="1" fill="${c}">${esc(m.result.toUpperCase())}</text>`;
    return `<svg class="patch" viewBox="0 0 120 120" aria-hidden="true">
      <defs><path id="${id}" d="M60 60m-43 0a43 43 0 1 1 86 0a43 43 0 1 1-86 0"/></defs>
      <circle cx="60" cy="60" r="57" fill="#0b0f14" stroke="${c}" stroke-width="2"/>
      <circle cx="60" cy="60" r="50" fill="none" stroke="${c}" stroke-opacity=".35" stroke-width="1"/>
      <circle cx="60" cy="60" r="33" fill="none" stroke="${c}" stroke-opacity=".6" stroke-width="1" stroke-dasharray="2 3"/>
      <text font-family="IBM Plex Mono" font-size="8.5" letter-spacing="2.2" fill="#e8edf2"><textPath href="#${id}" startOffset="25%" text-anchor="middle">${esc(m.code.replace("-", " · 20"))}</textPath></text>
      ${center}
      <path d="M44 84h32" stroke="${c}" stroke-width="1.2"/>
      <g fill="${c}">${[0, 1, 2].map((k) => `<circle cx="${52 + k * 8}" cy="92" r="1.6"/>`).join("")}</g>
    </svg>`;
  }



  /* figures in rows: each image's width follows its aspect ratio, so a row shares one height and nothing is cropped */
  function rows(x) {
    const by = Object.fromEntries(x.figures.map((g) => [g.src.split("/").pop().split(".")[0], g]));
    return `<div class="rows">${(x.rows || [x.figures.map((g) => g.src.split("/").pop().split(".")[0])]).map((r) => {
      const gs = r.map((n) => by[n]).filter(Boolean), sum = gs.reduce((t, g) => t + g.w / g.h, 0);
      return `<div class="row"${sum < 2 ? ` style="max-width:calc(${sum.toFixed(3)} * 22rem)"` : ""}>${gs.map((g) => `
        <figure class="rfig" data-reveal style="flex:${(g.w / g.h).toFixed(3)} 1 0"><div class="rfig-img" style="aspect-ratio:${g.w} / ${g.h}"><img src="${url(g.src)}" alt="${esc(g.caption)}" width="${g.w}" height="${g.h}" loading="lazy"></div><figcaption>${esc(g.caption)}</figcaption></figure>`).join("")}</div>`;
    }).join("")}</div>`;
  }

  cv().then(async (d) => {
    const R = d.rover;
    const A = await fetch(url("content/rover/page.json")).then((r) => r.json());
    const cadCfg = await fetch(url("content/rover/cad.json")).then((r) => r.json());
    const CH = cadCfg.chapters;
    T = A.text;

    $("#rover").innerHTML = `
    <section class="mc-hero" aria-labelledby="mc-title">
      <div class="mc-scan" aria-hidden="true"></div>
      <div class="wrap">
        <img class="mrt-logo" src="${url(A.logo)}" alt="${esc(T.logoAlt)}" width="120" height="87">
        <h1 id="mc-title">${md(T.heading)}</h1>
        <p class="mc-sub">${esc(R.summary)}<span class="mc-guide">${esc(fill(T.advisor, { guide: R.guide }))}</span><span class="mono">${esc(R.dates)}</span>${R.website ? `<a class="mc-site" href="${esc(R.website)}" rel="noopener">${esc(T.website)}</a>` : ""}</p>
        <figure class="hero-photo-r" data-reveal><img src="${url(A.heroPhoto.src)}" alt="${esc(A.heroPhoto.caption)}" width="${A.heroPhoto.w}" height="${A.heroPhoto.h}" fetchpriority="high"><figcaption class="mono">${esc(A.heroPhoto.caption)}</figcaption></figure>
        <dl class="telemetry">
          ${R.telemetry.map((t) => `<div><dt>${esc(t.k)}</dt><dd>${esc(t.v)}</dd><span>${esc(t.note)}</span></div>`).join("")}
        </dl>
      </div>
    </section>
    <section class="cad" id="cad" aria-labelledby="cad-h" style="--steps:${CH.length}">
      <div class="wrap mc-head cad-head"><h2 id="cad-h">${esc(fill(T.cadHeading, { name: A.name }))}</h2>
        <p class="cad-intro">${esc(A.overview.lede)}</p><p class="cad-how mono">${esc(T.cadHow)}</p></div>
      <div class="cad-track">
        <div class="cad-sticky">
          <div class="cad-stage" id="cad-stage">
            <div class="cad-poster" id="cad-poster"><img src="${url("images/rover/agni-cad.webp")}" alt="" width="593" height="591">
              <button class="hud-btn" type="button" id="cad-load">${esc(T.loadButton)} <span class="mono">${esc(T.loadSize)}</span></button>
              <p class="cad-msg mono" id="cad-msg" aria-live="polite"></p>
            </div>
            <div class="cad-labels" id="cad-labels" aria-hidden="true"></div>
            <span class="hud-corner tl"></span><span class="hud-corner tr"></span><span class="hud-corner bl"></span><span class="hud-corner br"></span>
            <div class="cad-free" id="cad-free" hidden>
              <p class="mono cad-hint">${esc(T.dragHint)}</p>
              <label class="cad-slider mono">${esc(T.explode)} <input type="range" id="cad-ex" min="0" max="1" step="0.01" value="1"></label>
              <div class="cad-zoom"><button type="button" class="hud-btn" data-z="0.85" aria-label="${esc(T.zoomIn)}">+</button><button type="button" class="hud-btn" data-z="1.18" aria-label="${esc(T.zoomOut)}">&minus;</button></div>
            </div>
          </div>
          <ol class="cad-steps" id="cad-steps">
            ${CH.map((s, i) => `<li><button type="button" data-step="${i}"><span class="mono">${String(i + 1).padStart(2, "0")}</span><span class="cs-t">${esc(s.title)}</span><span class="cs-c">${esc(s.caption)}</span></button></li>`).join("")}
          </ol>
        </div>
      </div>
    </section>

    <section class="mc-sec wrap" aria-labelledby="crew-h">
      <header class="mc-head"><h2 id="crew-h">${esc(T.crewHeading)}</h2></header>
      <div class="crew">
        <ol class="rtl">
          ${R.roles.map((r, i) => `
          <li class="rtl-item${i === R.roles.length - 1 ? " now" : ""}" data-reveal>
            <p class="rtl-when mono">${esc(r.dates)}</p>
            <div class="rtl-what"><h3>${esc(r.title)}</h3>${r.unit ? `<p class="mono">${esc(r.unit)}</p>` : ""}</div>
          </li>`).join("")}
        </ol>
        <aside class="spons" data-reveal aria-labelledby="spons-h">
          <p class="spons-k mono">${esc(T.raised)}</p>
          <p class="spons-v">${esc((R.telemetry.find((t) => /budget/i.test(t.k)) || {}).v || "")}</p>
          <h3 id="spons-h">${esc(T.sponsors)}</h3>
          <ul>${R.sponsors.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
        </aside>
      </div>
    </section>
    <section class="mc-sec wrap" aria-labelledby="log-h">
      <header class="mc-head"><h2 id="log-h">${esc(T.logHeading)}</h2></header>
      <ol class="log">
        ${R.missions.map((m, i) => `
          <li class="log-item" data-reveal>
            ${patch(m, i)}
            <div class="log-body">
              <p class="log-meta mono"><span>${esc(m.year)}</span>${m.where ? `<span>${esc(m.where)}</span>` : ""}</p>
              <h3>${esc(m.event)}</h3>
              <p class="log-result">${esc(m.result)}</p>
              <p class="log-detail">${esc(m.detail)}</p>
            </div>
          </li>`).join("")}
      </ol>
    </section>
    <section class="mc-sec wrap" aria-labelledby="pub-h">
      <article class="pub" data-reveal>
        <div class="pub-text">
          <header class="mc-head"><h2 id="pub-h">${esc(T.paperHeading)}</h2></header>
          <p class="mono hud-dim">${esc(R.paper.venue)} · ${esc(R.paper.year)} · ${esc(R.paper.note)}</p>
          <h3>“${esc(R.paper.title)}”</h3>
          <p class="hud-dim">${esc(T.paperAuthors)}</p>
          ${R.paper.url ? `<p><a class="hud-btn" href="${esc(R.paper.url)}" target="_blank" rel="noopener">${esc(T.paperLink)}</a></p>` : ""}
        </div>
        ${R.paper.image ? `<a class="pub-shot" href="${esc(R.paper.url || "#")}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="${url(R.paper.image)}" alt="" width="1100" height="777" loading="lazy"></a>` : ""}
      </article>
    </section>
    ${A.sections.map((x, i) => `
    <section class="mc-sec wrap sub" id="${esc(x.id)}" aria-labelledby="${esc(x.id)}-h">
      <div class="sub-top">
        <header class="mc-head"><p class="hud-label">${esc(fill(T.subsystem, { n: String(i + 1).padStart(2, "0"), label: x.label }))}</p><h2 id="${esc(x.id)}-h">${esc(x.title)}</h2></header>
        <ul class="sub-points">${x.points.map((b) => `<li>${esc(b)}</li>`).join("")}</ul>
      </div>
      ${rows(x)}
    </section>`).join("")}





`;

    reveal();
    setupCAD(cadCfg);
  });

  /* ---------- CAD: scroll drives the chapters; the end of the track unlocks free orbit ---------- */
  function setupCAD(cfg) {
    const track = $(".cad-track"), stepsEl = $$("#cad-steps button"), N = cfg.chapters.length;
    let x = 0, viewer = null, free = false, picked = N - 1;
    const touchFirst = matchMedia("(hover: none), (max-width: 760px)").matches;
    const mark = (i) => {
      stepsEl.forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-current", k === i ? "step" : "false"); });
    };
    function progress() {
      const r = track.getBoundingClientRect(), total = r.height - innerHeight;
      const p = total > 0 ? Math.min(Math.max(-r.top / total, 0), 1) : 0;
      x = p * N;
      const atEnd = p >= 0.995;
      if (atEnd !== free) {
        free = atEnd; $("#cad-free").hidden = !free;
        if (free) { picked = N - 1; mark(picked); $("#cad-ex").value = 1; $("#cad-ex").disabled = !!cfg.chapters[picked].spin; }
        if (viewer) viewer.setFree(free, free ? picked : undefined);
      }
      if (!free) { mark(Math.min(Math.floor(x), N - 1)); if (viewer) viewer.setProgress(x); }
    }
    addEventListener("scroll", () => requestAnimationFrame(progress), { passive: true });
    addEventListener("resize", progress);
    progress();
    // steps: scroll to a chapter, or in free mode switch the model directly
    stepsEl.forEach((b) => b.addEventListener("click", () => {
      const i = +b.dataset.step;
      if (free && viewer) { picked = i; mark(i); $("#cad-ex").value = 1; $("#cad-ex").disabled = !!cfg.chapters[i].spin; viewer.select(i, 1); return; }
      const r = track.getBoundingClientRect(), total = r.height - innerHeight, top = scrollY + r.top;
      scrollTo({ top: top + (total * (i + 0.6)) / N, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }));
    $("#cad-ex").addEventListener("input", (e) => viewer && viewer.setExplode(+e.target.value));
    $$(".cad-zoom button").forEach((b) => b.addEventListener("click", () => viewer && viewer.zoom(+b.dataset.z)));

    const load = () => {
      if (viewer) return;
      $("#cad-load").disabled = true; $("#cad-msg").textContent = T.loading;
      import(url("assets/js/cad.js")).then((m) => m.createCAD($("#cad-stage"), cfg, url, (f) => ($("#cad-msg").textContent = fill(T.loadingPct, { pct: Math.round(f * 100) })))).then((v) => {
        viewer = v; $("#cad-poster").classList.add("hidden");
        if (free) v.setFree(true, picked); else v.setProgress(x);
      }).catch((e) => { console.error(e); $("#cad-msg").textContent = T.unavailable; $("#cad-load").disabled = false; });
    };
    $("#cad-load").addEventListener("click", load);
    if (!touchFirst && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((e) => { if (e[0].isIntersecting) { io.disconnect(); load(); } }, { rootMargin: "600px" });
      io.observe(track);
    }
  }
})();
