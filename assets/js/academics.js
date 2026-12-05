/* Academics & Research: full-width record of what is not on the Projects page.
   Research and projects appear only as a clickable index into their project pages. */
(function () {
  "use strict";
  const { url, esc, cv, project, projects, projectUrl, reveal, $, $$ } = window.Site;

  cv().then(async (d) => {
    const research = await Promise.all(d.research.map((r) => (r.project ? project(r.project) : r)));
    const key = await projects(d.keyProjects);
    const work = [...research, ...key];

    const S = [];
    const sec = (id, title, body) => { S.push({ id, title }); return `
      <section class="asec" id="${id}" aria-labelledby="${id}-h">
        <h2 id="${id}-h"><span class="mono">${String(S.length).padStart(2, "0")}</span>${title}</h2>
        <div class="asec-body">${body}</div>
      </section>`; };
    const table = (head, rows, cls = "") => `<div class="table-wrap"><table class="atable ${cls}"><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;

    /* education timeline (the internship sits in it, linked to its project page) */
    const timeline = `<ol class="tl">${d.education.map((e) => `
      <li class="tl-item${e.minor ? " minor" : ""}${e.kind ? " tl-" + esc(e.kind) : ""}" data-reveal>
        <p class="tl-when mono">${esc(e.dates)}</p>
        <div class="tl-what">
          <h3>${e.project ? `<a href="${projectUrl(e.project)}">${esc(e.degree)}</a>` : esc(e.degree)}</h3>
          <p class="tl-where">${esc(e.institution)}</p>
          ${e.detail ? `<p class="tl-detail">${esc(e.detail)}</p>` : ""}
          ${e.gpa ? `<p class="tl-gpa mono">GPA ${esc(e.gpa)}</p>` : ""}
        </div>
      </li>`).join("")}</ol>`;

    /* research and projects: an index into the project pages */
    const index = `<ul class="rx">${work.map((p) => p.slug ? `
      <li><a class="rx-row" href="${projectUrl(p.slug)}">
        <span class="rx-title">${esc(p.title)}</span>
        <span class="rx-meta">${esc([p.kind, p.supervisor, p.institution].filter(Boolean).join(" · "))}</span>
        <span class="rx-when mono">${esc(p.dates)}</span><span class="rx-go" aria-hidden="true">→</span></a></li>` : `
      <li class="rx-row rx-row--static">
        <span class="rx-title">${esc(p.title)}</span>
        <span class="rx-meta">${esc(p.where)}</span>
        <span class="rx-when mono">${esc(p.dates)}</span>
        <ul class="rx-points">${p.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></li>`).join("")}</ul>
      <p class="aside">Every project, with figures and documents, is on the <a href="${url("projects/")}">Projects page</a>.</p>`;

    const listTable = (obj, also) => table(["Area", "Courses", ""], [
      ...Object.entries(obj).map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td><ul class="clist">${v.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></td><td class="num mono">${v.length}</td></tr>`),
      ...(also ? [`<tr class="minor"><th scope="row">Also taken</th><td><ul class="clist">${also.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></td><td class="num mono">${also.length}</td></tr>`] : []),
    ], "atable--groups");
    const skills = table(["Category", "Tools and languages"], Object.entries(d.skills).map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td><ul class="clist">${v.map((c) => `<li>${esc(c)}</li>`).join("")}</ul></td></tr>`), "atable--groups");

    const body = [
      sec("education", "Education", timeline),
      sec("research", "Research &amp; projects", index),
      sec("courses", "Key courses", listTable(d.courses, d.coursesAlso)),
      sec("skills", "Technical skills", skills),
      sec("teaching", "Teaching", `<p class="aside aside--top">Teaching assistant, Department of Physics, IIT Bombay.</p>` +
        table(["Course", "Instructor", "Term"], d.teaching.map((t) => `<tr><td><span class="mono">${esc(t.code)}</span> ${esc(t.course)}</td><td>${esc(t.prof)}</td><td class="mono">${esc(t.dates)}</td></tr>`))),
      sec("journal-club", "Journal club", `<div class="blk"><h3>${esc(d.journalClub.role)}</h3><p class="blk-meta">${esc(d.journalClub.where)} <span class="mono">${esc(d.journalClub.dates)}</span></p><ul>${d.journalClub.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>`),
      sec("honors", "Honours", `<ul class="honors">${d.honors.map((h) => `<li><span class="mono">${esc(h.year)}</span><span>${esc(h.text)}</span></li>`).join("")}</ul>
        <div class="blk"><h3>${esc(d.nius.title)}</h3><p class="blk-meta">${esc(d.nius.about)}</p><ul>${d.nius.bullets.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>`),
      sec("references", "Referees", `<ul class="refs">${d.references.map((r) => `<li>${r.url ? `<a href="${esc(r.url)}" target="_blank" rel="noopener">${esc(r.name)} ↗</a>` : `<b>${esc(r.name)}</b>`}<span>${esc(r.position)}</span></li>`).join("")}</ul>
        <p class="aside">Contact details are on the <a href="${url(d.links.cv)}" target="_blank" rel="noopener">CV</a>.</p>`),
    ].join("");

    $("#paper").innerHTML = `
    <div class="wrap">
      <header class="page-head">
        <p class="eyebrow">Academic record</p>
        <h1>Academics &amp; Research</h1>
        <p class="lede">${esc(d.person.interests)}</p>
        <div class="btn-row"><a class="btn" href="${url(d.links.cv)}" target="_blank" rel="noopener">View the CV (PDF)</a></div>
      </header>
      <nav class="ajump" aria-label="On this page">${S.map((s) => `<a href="#${s.id}">${s.title}</a>`).join("")}</nav>
      ${body}
    </div>`;

    const links = $$(".ajump a");
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-30% 0px -60% 0px" });
    $$(".asec").forEach((s) => io.observe(s));
    reveal();
    if (location.hash) { const t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
  });
})();
