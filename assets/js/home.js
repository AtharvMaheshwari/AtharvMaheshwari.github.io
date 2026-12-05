/* Home page: renders from content/site.json, content/home.json + featured project files. */
(function () {
  "use strict";
  const { url, esc, fill, ICON, cv, projects, projectUrl, reveal, $ } = window.Site;

  cv().then(async (d) => {
    const P = d.person, L = d.links, T = d.text.home, B = T.buttons;
    const feat = await projects(d.featured);
    const now = d.now || [];
    const gpa = (d.stats || []).find((s) => /GPA/.test(s.label));

    $("#home").innerHTML = `
    <section class="hero wrap" aria-labelledby="hero-name">
      <div class="hero-text">
                <h1 id="hero-name" data-reveal>${esc(P.name)}</h1>
        <p class="lede" data-reveal>${esc(P.descriptor)}</p>
        ${gpa ? `<p class="hero-gpa mono" data-reveal>${esc(fill(T.gpa, { value: gpa.value, unit: gpa.unit || "" }))}</p>` : ""}
        <p class="hero-interests measure" data-reveal>${esc(P.interests)}</p>
        ${(P.now || []).length ? `<div class="now" data-reveal><span class="now-dot" aria-hidden="true"></span><span class="now-tag">${esc(T.now)}</span><ul class="now-items">${P.now.map((n) => `<li><a href="${url(n.href)}">${esc(n.text)}</a></li>`).join("")}</ul></div>` : ""}
        <div class="btn-row" data-reveal>
          <a class="btn btn--solid" href="${url(L.cv)}">${ICON.download} ${esc(B.cv)}</a>
          <a class="btn" href="mailto:${esc(L.emailPrimary)}">${ICON.mail} ${esc(B.email)}</a>
          <a class="btn" href="${esc(L.github)}" rel="noopener">${ICON.github} ${esc(B.github)}</a>
          <a class="btn" href="${esc(L.linkedin)}" rel="noopener">${ICON.linkedin} ${esc(B.linkedin)}</a>
        </div>
      </div>
      <figure class="hero-fig" data-reveal>
        <div class="hero-photo"><img src="${url(P.headshot)}" alt="${esc(T.portraitAlt)}" width="720" height="720" fetchpriority="high"></div>
        <figcaption><span class="mono">${esc(T.figLabel)}</span> ${esc(T.figCaption)}</figcaption>
      </figure>
      <a class="scroll-cue" href="#now-h" aria-label="${esc(T.scrollCueLabel)}"><span class="mono">${esc(T.scrollCue)}</span><i aria-hidden="true"></i></a>
    </section>


    <section class="section wrap" aria-labelledby="now-h">
      <div class="split">
        <div>
          <h2 id="now-h">${esc(T.nowHeading)}</h2>
        </div>
        <ol class="now-list">
          ${now.map((n) => `<li data-reveal><span class="now-k mono">${esc(n.k)}</span><span class="now-v">${esc(n.v)}</span><span class="now-when mono">${esc(n.when)}</span></li>`).join("")}
        </ol>
      </div>
    </section>

    <section class="section wrap" aria-labelledby="feat-h">
      <div class="section-head">
        <div><h2 id="feat-h">${esc(T.featHeading)}</h2></div>
        <a class="arrow-link" href="${url("projects/")}">${esc(T.allProjects)}</a>
      </div>
      <div class="feat-grid">
        ${feat.map((p, i) => `
          <article class="card" data-reveal style="transition-delay:${i * 90}ms">
            <div class="card-fig${p.cover ? " card-fig--photo" : ""}">${p.cover ? `<img src="${url(p.cover)}" alt="" loading="lazy"${p.coverStyle ? ` style="${esc(p.coverStyle)}"` : ""}>` : window.Figures.get(p.figure || p.theme)}</div>
            <div class="card-body">
              <p class="meta">${esc(p.institution)} · ${esc(p.dates)}</p>
              <h3><a class="stretch" href="${projectUrl(p.slug)}">${esc(p.title)}</a></h3>
              <p>${esc(p.short)}</p>
              <p class="meta card-foot">${esc(p.supervisor || "")}</p>
            </div>
          </article>`).join("")}
        <article class="card card--rover" data-reveal>
          <div class="card-fig card-fig--photo"><img src="${url(d.roverCard.image)}" alt="" loading="lazy"></div>
          <div class="card-body">
            <p class="meta">${esc(d.roverCard.meta)}</p>
            <h3><a class="stretch" href="${url("rover/")}">${esc(d.roverCard.title)}</a></h3>
            <p>${esc(d.roverCard.text)}</p>
            <ul class="rc-stats mono" aria-label="${esc(T.roverHighlights)}">${d.rover.telemetry.slice(0, 3).map((t) => `<li><b>${esc(t.v)}</b> ${esc(t.k)}</li>`).join("")}</ul>
            <p class="meta card-foot">${esc(T.roverCardFoot)}</p>
          </div>
        </article>
      </div>
    </section>`;
    const cue = () => document.documentElement.classList.toggle("scrolled", scrollY > 40);
    addEventListener("scroll", cue, { passive: true }); cue();
    reveal();
  });
})();
