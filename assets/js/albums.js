/* Gallery for "Beyond the Lab": one section per event, scrolled top to bottom, with a full-screen viewer.
   Data: content/life.json → life.albums = [{ title, filter, where, year, mark, icon, accent, tone, layout, dir, items: [...] }]
   - tone: "light" | "tint" | "dark" sets the section band; accent is its highlight colour; layout "right" puts the big photo on the right.
   - Photos need <dir>/<name>.webp, a medium <dir>/<name>-mid.webp and a small <dir>/<name>-thumb.webp (the tile picks the size the screen needs); videos are .mp4 (they loop, muted).
   - Item "hero": true = big 2×2 tile, "wide": true = 2×1; tall portrait photos get a 1×2 tile automatically.
   Usage: Gallery.render(albums, text) → HTML; Gallery.bind(rootElement, albums, text) after inserting it. */
(function () {
  "use strict";
  const { url, esc, fill } = window.Site;
  let T = {};   // wording, from content/life.json → text
  const slug = (a) => a.dir.replace(/\/$/, "").split("/").pop();
  const thumb = (a, it) => url(a.dir + it.src.replace(/\.webp$/, "-thumb.webp"));
  const cap = (a, it) => it.caption || [a.title, a.where, a.year].filter(Boolean).join(" · ");
  const GAP = 6;
  // outline drawings that can stand in for the big faint word (album "icon")
  const ICONS = {
    volleyball: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="0.35" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M11.1 7.1a16.55 16.55 0 0 1 10.9 4"/><path d="M12 12a12.6 12.6 0 0 1-8.7 5"/><path d="M16.8 13.6a16.55 16.55 0 0 1-9 7.5"/><path d="M20.7 17a12.8 12.8 0 0 0-8.7-5 13.3 13.3 0 0 1 0-10"/><path d="M6.3 3.8a16.55 16.55 0 0 0 1.9 11.5"/></svg>', // after Lucide's volleyball icon (ISC)
  };

  function render(albums, text) {
    T = text || T;
    return `
      ${albums.map((a, ai) => `
      <section class="ev ev--${esc(a.tone || "light")}${a.layout === "right" ? " ev--right" : ""}" id="ev-${slug(a)}" style="--ev:${esc(a.accent || "")}" aria-labelledby="ev-${slug(a)}-h">
        <div class="wrap">
          <header class="ev-head">
            <h2 id="ev-${slug(a)}-h">${esc(a.title)}</h2>
            ${a.where || a.year ? `<p class="ev-meta mono">${esc([a.where, a.year].filter(Boolean).join(" · "))}</p>` : ""}
            ${ICONS[a.icon] ? `<span class="ev-mark ev-mark--icon" aria-hidden="true">${ICONS[a.icon]}</span>` : a.mark ? `<span class="ev-mark" aria-hidden="true">${esc(a.mark)}</span>` : ""}
          </header>
          <div class="gal">
            ${a.items.map((it, i) => {
              const size = it.hero ? "hero" : it.wide ? "wide" : !it.video && it.h > it.w * 1.15 ? "tall" : "";
              return `
              <button type="button" class="gal-tile ${size}" data-ai="${ai}" data-i="${i}" aria-label="${esc(fill(T.open, { caption: cap(a, it) }))}">
                ${it.video
                  ? `<video data-src="${url(a.dir + it.src)}" loop muted playsinline preload="none" aria-hidden="true"></video>`
                  : `<img src="${thumb(a, it)}" srcset="${thumb(a, it)} 520w, ${url(a.dir + it.src.replace(".webp", "-mid.webp"))} 1000w, ${url(a.dir + it.src)} 1600w" sizes="(max-width: 600px) 60vw, 400px" alt="" loading="lazy" width="${it.w}" height="${it.h}">`}
              </button>`;
            }).join("")}
          </div>
        </div>
      </section>`).join("")}`;
  }

  /* ---------- viewer (steps through one event at a time) ---------- */
  let box = null, ALB = [], cur = 0, idx = 0;
  function viewer() {
    if (box) return box;
    box = document.createElement("dialog");
    box.className = "lb";
    box.setAttribute("aria-label", T.viewer);
    box.innerHTML = `
      <div class="lb-stage"></div>
      <p class="lb-cap"><span class="lb-t"></span><span class="lb-n mono"></span></p>
      <button type="button" class="lb-btn lb-prev" aria-label="${esc(T.previous)}">‹</button>
      <button type="button" class="lb-btn lb-next" aria-label="${esc(T.next)}">›</button>
      <button type="button" class="lb-btn lb-close" aria-label="${esc(T.close)}">×</button>`;
    document.body.append(box);
    box.querySelector(".lb-prev").onclick = () => go(-1);
    box.querySelector(".lb-next").onclick = () => go(1);
    box.querySelector(".lb-close").onclick = () => box.close();
    box.addEventListener("click", (e) => { if (e.target === box || e.target.classList.contains("lb-stage")) box.close(); });
    box.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); });
    box.addEventListener("close", () => { box.querySelector(".lb-stage").innerHTML = ""; document.documentElement.style.overflow = ""; });
    let x0 = null;
    box.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
    box.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); });
    return box;
  }
  function show() {
    const a = ALB[cur], it = a.items[idx], st = box.querySelector(".lb-stage");
    st.innerHTML = it.video
      ? `<video src="${url(a.dir + it.src)}" autoplay loop muted playsinline></video>`
      : `<img src="${url(a.dir + it.src)}" alt="${esc(cap(a, it))}" width="${it.w}" height="${it.h}">`;
    box.querySelector(".lb-t").textContent = cap(a, it);
    box.querySelector(".lb-n").textContent = `${idx + 1} / ${a.items.length}`;
    const nx = a.items[(idx + 1) % a.items.length];
    if (!nx.video) new Image().src = url(a.dir + nx.src);
  }
  function go(d) { const n = ALB[cur].items.length; idx = (idx + d + n) % n; show(); }

  /* close the gaps a grid leaves at this width: widen / heighten tiles from the end, keeping only changes that help */
  function fit(gal) {
    const tiles = [...gal.querySelectorAll(".gal-tile")];
    tiles.forEach((t) => t.classList.remove("grow", "rise"));
    const holes = () => {
      const cs = getComputedStyle(gal), cols = cs.gridTemplateColumns.split(" ").length, rows = cs.gridTemplateRows.split(" ").length;
      if (cols < 2) return 0;
      const g = gal.getBoundingClientRect(), cw = (g.width + GAP) / cols, rh = (g.height + GAP) / rows;
      return cols * rows - tiles.reduce((k, t) => { const r = t.getBoundingClientRect(); return k + Math.round((r.width + GAP) / cw) * Math.round((r.height + GAP) / rh); }, 0);
    };
    let h = holes();
    for (const cls of ["grow", "rise"]) for (const t of tiles.filter((x) => !/\b(hero|wide)\b/.test(x.className)).reverse()) {
      if (h <= 0) return;
      if (t.classList.contains(cls)) continue;
      t.classList.add(cls);
      const n = holes();
      if (n < h && n >= 0) h = n; else t.classList.remove(cls);
    }
  }

  function bind(root, albums, text) {
    T = text || T;
    ALB = albums;
    const gals = [...root.querySelectorAll(".gal")];
    root.querySelectorAll(".gal-tile").forEach((t) => t.addEventListener("click", () => {
      cur = +t.dataset.ai; idx = +t.dataset.i;
      viewer(); show(); document.documentElement.style.overflow = "hidden"; box.showModal();
    }));
    const fitAll = () => gals.forEach(fit);
    fitAll();
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(fitAll, 150); });

    // looping clips download only when scrolled near (the page stays light), play while on screen, pause when not
    const vids = [...root.querySelectorAll(".gal-tile video")];
    const playV = (v) => { if (!v.src) v.src = v.dataset.src; v.play().catch(() => {}); };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? playV(e.target) : e.target.src && e.target.pause())), { rootMargin: "400px 0px" });
      vids.forEach((v) => io.observe(v));
    } else vids.forEach(playV);

    // sections ease in once as they arrive
    if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const tiles = [...root.querySelectorAll(".gal-tile")];
      tiles.forEach((t) => t.classList.add("pre"));
      const io2 = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        const sib = [...e.target.parentNode.children].filter((x) => x.classList.contains("pre"));
        e.target.style.transitionDelay = Math.min(sib.indexOf(e.target), 6) * 40 + "ms";
        e.target.classList.remove("pre"); io2.unobserve(e.target);
      }), { rootMargin: "0px 0px -6% 0px" });
      tiles.forEach((t) => io2.observe(t));
    }
  }
  window.Gallery = { render, bind };
})();
