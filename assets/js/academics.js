/* Academics & Research: the academic record, ordered for a professor's two-minute read.
   Research links into the project pages; everything else is set out here.
   Data and wording: content/academics.json (sections appear in the order of text.sections),
   plus the paper from content/rover/team.json. */
(function () {
  "use strict";
  const { url, esc, fill, md, cv, project, projects, projectUrl, reveal, $, $$ } = window.Site;

  cv().then(async (d) => {
    const T = d.text.academics, H = T.sections;
    const research = await Promise.all(d.research.map((r) => (r.project ? project(r.project) : r)));
    const course = await projects(d.keyProjects);

    const table = (head, rows, cls = "") => `<div class="table-wrap"><table class="atable ${cls}"><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
    const clist = (v) => `<ul class="clist">${v.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>`;

    /* education timeline (the internship links to its project page).
       The dot is filled while an entry is ongoing and open once it is completed: worked out from the
       end of its dates ("Present", or a year/month still ahead), or set with "status": "ongoing" | "done". */
    const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
    const ongoing = (e) => {
      if (e.status) return e.status === "ongoing";
      const end = String(e.dates).split(/[–-]/).pop().trim().toLowerCase();
      if (/present|now/.test(end)) return true;
      const y = +(end.match(/\d{4}/) || [0])[0], m = MONTHS.indexOf(end.slice(0, 3)), now = new Date();
      return y > now.getFullYear() || (y === now.getFullYear() && m > now.getMonth());
    };
    const education = `<ol class="tl">${d.education.map((e) => `
      <li class="tl-item${e.minor ? " minor" : ""}${ongoing(e) ? " is-ongoing" : ""}" data-reveal>
        <p class="tl-when mono">${esc(e.dates)}</p>
        <div class="tl-what">
          <h3>${e.project ? `<a href="${projectUrl(e.project)}">${esc(e.degree)} <span aria-hidden="true">→</span></a>` : esc(e.degree)}</h3>
          <p class="tl-where">${esc(e.institution)}</p>
          ${e.detail ? `<p class="tl-detail">${esc(e.detail)}</p>` : ""}
          ${e.gpa ? `<p class="tl-gpa mono">${esc(fill(T.gpa, { gpa: e.gpa }))}</p>` : ""}
        </div>
      </li>`).join("")}</ol>`;

    /* publications: newest first, from academics.json → publications */
    const publications = `<ol class="pubs">${(d.publications || []).map((p) => `
      <li><a class="pub-row${p.image ? " pub-row--img" : ""}" href="${esc(p.url)}" rel="noopener">
        ${p.image ? `<span class="pub-img"><img src="${url(p.image)}" alt="" loading="lazy"></span>` : ""}
        <span class="pub-t">${esc(p.title)}</span>
        ${p.authors ? `<span class="pub-a">${esc(p.authors)}</span>` : ""}
        <span class="pub-m">${esc([p.venue, p.note].filter(Boolean).join(" · "))}</span>
        <span class="pub-y mono">${esc(p.year)}</span><span class="pub-go" aria-hidden="true">↗</span></a></li>`).join("")}</ol>`;

    /* research: one row per project with its one-line result; course projects after */
    const row = (p) => p.slug ? `
      <li><a class="rx-row" href="${projectUrl(p.slug)}">
        <h3 class="rx-title">${esc(p.title)}</h3>
        <span class="rx-meta">${esc([p.kind, p.supervisor, p.institution].filter(Boolean).join(" · "))}</span>
        ${p.short ? `<span class="rx-short">${esc(p.short)}</span>` : ""}
        <span class="rx-when mono">${esc(p.dates)}</span><span class="rx-go" aria-hidden="true">→</span></a></li>` : `
      <li class="rx-row rx-row--static">
        <h3 class="rx-title">${esc(p.title)}</h3>
        <span class="rx-meta">${esc(p.where)}</span>
        <span class="rx-when mono">${esc(p.dates)}</span>
        <ul class="rx-points">${p.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></li>`;
    const researchBody = `
      <ul class="rx">${research.map(row).join("")}</ul>
      ${course.length ? `<h3 class="rx-sub">${esc(T.courseProjects)}</h3><ul class="rx rx--minor">${course.map(row).join("")}</ul>` : ""}
      <p class="aside">${md(T.allProjectsNote)}</p>`;

    /* referees: how each one knows me, worked out from supervisors and the teaching table */
    const last = (n) => n.replace(/^Prof\.?\s*/, "").trim().split(/\s+/).pop().toLowerCase();
    const relation = (r) => r.relation || [
      ...[...research, ...course].filter((p) => p.supervisor && last(p.supervisor) === last(r.name)).map((p) => fill(T.supervisorOf, { title: p.title })),
      ...d.teaching.filter((t) => last(t.prof) === last(r.name)).map((t) => fill(T.taFor, { code: t.code })),
    ].join("; ");

    const BODY = {
      education,
      ...((d.publications || []).length ? { publications } : {}),
      research: researchBody,
      teaching: `<p class="aside aside--top">${esc(T.teachingNote)}</p>` +
        table(T.teachingHead, d.teaching.map((t) => `<tr><td><span class="code mono">${esc(t.code).replace(" ", "&nbsp;")}</span> ${esc(t.course)}</td><td>${esc(t.prof)}</td><td class="mono">${esc(t.dates)}</td></tr>`)),
      skills: table(T.skillsHead, Object.entries(d.skills).map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td><ul class="sklist${((d.skillColumns || {})[k] || 2) > 2 ? " sklist--short" : ""}" style="--cols:${(d.skillColumns || {})[k] || 2}">${v.map((x) => {
        const it = typeof x === "string" ? { name: x } : x;
        return `<li${it.wide ? ' class="wide"' : ""}>${esc(it.name)}${it.aside ? ` <span class="sk-aside">(${esc(it.aside)})</span>` : ""}${it.sub ? `<span class="sk-sub">(${esc(it.sub)})</span>` : ""}</li>`;
      }).join("")}</ul></td></tr>`), "atable--groups"),
      honors: `<div class="blk blk--honor"><h3>${esc(d.nius.title)}</h3><p class="blk-meta">${esc(d.nius.about)}</p><ul>${d.nius.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>
        <ul class="honors">${d.honors.map((h) => `<li><span class="mono">${esc(h.year)}</span><span>${esc(h.text)}</span></li>`).join("")}</ul>`,
      courses: table(T.coursesHead, [
        ...Object.entries(d.courses).map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${clist(v)}</td></tr>`),
        ...(d.coursesAlso ? [`<tr class="minor"><th scope="row">${esc(T.alsoTaken)}</th><td>${clist(d.coursesAlso)}</td></tr>`] : []),
      ], "atable--groups"),
      "journal-club": `<div class="blk"><h3>${esc(d.journalClub.role)}</h3><p class="blk-meta">${esc(d.journalClub.where)} <span class="mono">${esc(d.journalClub.dates)}</span></p><ul>${d.journalClub.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>`,
      references: `<ul class="refs">${d.references.map((r) => { const rel = relation(r); return `<li>${r.url ? `<a href="${esc(r.url)}" rel="noopener">${esc(r.name)} <span aria-hidden="true">↗</span></a>` : `<b>${esc(r.name)}</b>`}<span>${esc(r.position)}</span>${rel ? `<span class="ref-rel">${esc(rel)}</span>` : ""}</li>`; }).join("")}</ul>
        <p class="aside">${md(T.refsNote, { cv: d.links.cv })}</p>`,
    };
    const ids = Object.keys(H).filter((id) => BODY[id]);

    $("#paper").innerHTML = `
    <div class="wrap">
      <header class="page-head">
        <h1>${esc(T.heading)}</h1>
        <p class="lede">${esc(d.person.interests)}</p>
        <div class="btn-row"><a class="btn btn--solid" href="${url(d.links.cv)}">${esc(T.cvButton)}</a></div>
      </header>
      <nav class="ajump" aria-label="${esc(T.jumpLabel)}">
        <div class="ajump-links">${ids.map((id) => `<a href="#${id}">${esc(H[id])}</a>`).join("")}</div>
        <a class="ajump-cv" href="${url(d.links.cv)}">${esc(T.cvShort)}</a>
      </nav>
      ${ids.map((id) => `
      <section class="asec" id="${id}" aria-labelledby="${id}-h">
        <h2 id="${id}-h">${esc(H[id])}</h2>
        <div class="asec-body">${BODY[id]}</div>
      </section>`).join("")}
    </div>`;

    /* the section bar follows the scroll; on phones the active tab slides into view */
    const links = $$(".ajump-links a"), bar = $(".ajump-links");
    const setOn = (id) => links.forEach((a) => {
      const on = a.getAttribute("href") === "#" + id;
      a.classList.toggle("on", on);
      if (on) { a.setAttribute("aria-current", "location"); bar.scrollTo({ left: a.offsetLeft - bar.clientWidth / 2 + a.clientWidth / 2, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }
      else a.removeAttribute("aria-current");
    });
    setOn(ids[0]);
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setOn(e.target.id)), { rootMargin: "-30% 0px -60% 0px" });
    $$(".asec").forEach((s) => io.observe(s));
    reveal();
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  }).catch((e) => {
    console.error(e);
    // content failed to load: say so, and point to the CV (wording from the page's own file when it is reachable)
    window.Site.getJSON("content/academics.json").catch(() => null).then((a) => {
      const msg = a ? md(a.text.loadError, { cv: "Atharv_Maheshwari_CV.pdf" }) : `<a href="${url("Atharv_Maheshwari_CV.pdf")}">CV (PDF)</a>`;
      $("#paper").innerHTML = `<div class="wrap section"><p class="lede">${msg}</p></div>`;
    });
  });
})();
