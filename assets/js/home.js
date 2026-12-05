/* Home page: renders from content/cv.json + featured project files. */
(function () {
  "use strict";
  const { url, esc, ICON, cv, projects, projectUrl, reveal, $ } = window.Site;

  cv().then(async (d) => {
    const P = d.person, L = d.links;
    const feat = await projects(d.featured);
    const now = d.now;
    const gpa = (d.stats || []).find((s) => /GPA/.test(s.label));

    $("#home").innerHTML = `
    <section class="hero wrap" aria-labelledby="hero-name">
      <div class="hero-text">
        <p class="eyebrow" data-reveal>Engineering Physics · IIT Bombay${gpa ? ` · GPA ${esc(gpa.value)}${esc(gpa.unit || "")}` : ""}</p>
        <h1 id="hero-name" data-reveal>${esc(P.name)}</h1>
        <p class="lede" data-reveal>${esc(P.descriptor)}</p>
        <p class="hero-interests measure" data-reveal>${esc(P.interests)}</p>
        ${(P.now || []).length ? `<p class="now" data-reveal><span class="now-dot" aria-hidden="true"></span><span class="now-k">Now</span>${P.now.map((n) => `<a href="${url(n.href)}">${esc(n.text)}</a>`).join('<span class="now-sep" aria-hidden="true">/</span>')}</p>` : ""}
        <div class="btn-row" data-reveal>
          <a class="btn btn--solid" href="${url(L.cv)}">${ICON.download} View CV</a>
          <a class="btn" href="mailto:${esc(L.emailPrimary)}">${ICON.mail} Email</a>
          <a class="btn" href="${esc(L.github)}" rel="noopener">${ICON.github} GitHub</a>
          <a class="btn" href="${esc(L.linkedin)}" rel="noopener">${ICON.linkedin} LinkedIn</a>
        </div>
      </div>
      <figure class="hero-fig" data-reveal>
        <div class="hero-photo"><img src="${url(P.headshot)}" alt="Portrait of Atharv Maheshwari" width="720" height="720" fetchpriority="high"></div>
        <figcaption><span class="mono">Fig. 0</span> The author, at 300 K.</figcaption>
      </figure>
    </section>


    <section class="section wrap" aria-labelledby="interests-h">
      <div class="split">
        <div>
          <p class="eyebrow">Research interests</p>
          <h2 id="interests-h">Physics at low temperatures</h2>
        </div>
        <ul class="interest-list">
          ${P.interestTags.map((t, i) => `<li data-reveal style="transition-delay:${i * 50}ms"><span class="mono muted">${String(i + 1).padStart(2, "0")}</span>${esc(t)}</li>`).join("")}
        </ul>
      </div>
    </section>

    <section class="section wrap" aria-labelledby="feat-h">
      <div class="section-head">
        <div><p class="eyebrow">Research</p><h2 id="feat-h">Selected research</h2></div>
        <a class="arrow-link" href="${url("academics/")}">Full academic record →</a>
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
      </div>
    </section>

    <section class="section wrap" aria-labelledby="now-h">
      <div class="split">
        <div>
          <p class="eyebrow">Now</p>
          <h2 id="now-h">What I'm doing this semester</h2>
        </div>
        <ol class="now-list">
          ${now.map((n) => `<li data-reveal><span class="now-k mono">${esc(n.k)}</span><span class="now-v">${esc(n.v)}</span><span class="now-when mono">${esc(n.when)}</span></li>`).join("")}
        </ol>
      </div>
    </section>

    <section class="wrap mc-wrap" aria-labelledby="mc-h">
      <a class="mc-panel" href="${url("rover/")}" data-reveal>
        <div class="mc-grid" aria-hidden="true"></div>
        <div class="mc-copy">
          <p class="mc-eyebrow mono">Engineering · Mars Rover Team, IIT Bombay</p>
          <h2 id="mc-h">Building the rover</h2>
          <p>Designing and fabricating Mars rovers with a 40-member team, now as one of three Team Leads on Agni, our rover for IRC 2027: suspension, steering, a 5 kg arm, an onboard life-detection lab and autonomy.</p>
        </div>
        <ul class="mc-telemetry mono" aria-label="Highlights">
          ${d.rover.telemetry.slice(0, 3).map((t) => `<li><span>${esc(t.k)}</span><b>${esc(t.v)}</b><em>${esc(t.note)}</em></li>`).join("")}
        </ul>
        <span class="mc-cta mono">See the rover ${ICON.arrow}</span>
      </a>
    </section>

    <p class="wrap more-line muted">Also here: <a href="${url("academics/")}">the full academic record</a> · <a href="${url("projects/")}">all projects</a> · <a href="${url("resources/")}">notes and documents</a> · <a href="${url("life/")}">life outside the lab</a>.</p>`;
    reveal();
  });
})();
