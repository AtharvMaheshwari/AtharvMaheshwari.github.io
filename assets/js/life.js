/* Life & Contact */
(function () {
  "use strict";
  const { url, esc, ICON, cv, reveal, $ } = window.Site;
  cv().then((d) => {
    const L = d.links, life = d.life;
    $("#life").innerHTML = `
      <div class="wrap">
        <header class="page-head">
          <p class="eyebrow">Off the clock</p>
          <h1>Life &amp; Contact</h1>
          <p class="lede">${esc(life.intro)}</p>
        </header>

        <section class="journal" aria-label="Hobbies">
          ${life.entries.map((e, i) => `
            <article class="jentry ${e.image ? "" : "noimg"}" data-reveal>
              ${e.image ? `<figure class="jimg"><img src="${url(e.image)}" alt="${esc(e.alt)}" loading="lazy" width="900" height="900"></figure>` : `<div class="jimg jnum" aria-hidden="true"><svg viewBox="0 0 100 100" width="96" height="96" fill="none" stroke="currentColor" stroke-width="2"><circle cx="50" cy="50" r="40"/><path d="M50 10c-6 16-4 32 6 44M90 50c-16-3-30 2-40 14M22 78c10-12 24-18 40-16M14 34c14 4 26 12 36 30M78 22c-2 14-10 26-22 32"/></svg></div>`}
              <div class="jtext">
                <p class="mono jwhen">${esc(e.when)}</p>
                <h2>${esc(e.title)}</h2>
                <p>${esc(e.text)}</p>
              </div>
            </article>`).join("")}
        </section>

        <section class="extras" aria-labelledby="ex-h">
          <h2 id="ex-h" class="pi-h"><span class="mono">+</span> Also</h2>
          <ul>${life.extras.map((x) => `<li data-reveal><span>${esc(x.text)}</span><span class="mono muted">${esc(x.year)}</span></li>`).join("")}</ul>
        </section>

        <section class="contact" id="contact" aria-labelledby="c-h">
          <div class="c-intro">
            <p class="eyebrow">Contact</p>
            <h2 id="c-h">Say hello.</h2>
            <p class="muted">For research, collaboration, questions, or the rover. Email is best.</p>
            <img class="c-photo" src="${url("images/web/portrait-night.webp")}" alt="Atharv Maheshwari smiling by the water at night" loading="lazy" width="720" height="720">
          </div>
          <ul class="c-list">
            <li><a href="mailto:${esc(L.emailPrimary)}"><span class="mono">Email · IITB</span><b>${esc(L.emailPrimary)}</b></a></li>
            <li><a href="mailto:${esc(L.emailPersonal)}"><span class="mono">Email · personal</span><b>${esc(L.emailPersonal)}</b></a></li>
            <li><a href="${esc(L.github)}" rel="noopener"><span class="mono">GitHub</span><b>AtharvMaheshwari ↗</b></a></li>
            <li><a href="${esc(L.linkedin)}" rel="noopener"><span class="mono">LinkedIn</span><b>atharv-maheshwari ↗</b></a></li>
            <li><a href="${esc(L.instagram)}" rel="noopener"><span class="mono">Instagram</span><b>@itsatharvmaheshwari ↗</b></a></li>
            <li><a href="${url(L.cv)}"><span class="mono">CV</span><b>Open PDF ${ICON.download}</b></a></li>
          </ul>
        </section>
      </div>`;
    reveal();
  });
})();
