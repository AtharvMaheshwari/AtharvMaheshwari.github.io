/* Resources: notes, project documents and other material.
   Content from content/resources.json; files live in resources/files/<category>/. */
(function () {
  "use strict";
  const { url, esc, ICON, getJSON, projectUrl, reveal, $, $$ } = window.Site;
  const load = getJSON("content/resources.json");

  load.then((R) => {
    const all = R.categories.flatMap((c) => c.items), T = R.text;
    const ext = (it) => (it.file ? (it.file.split(".").pop() || "").toUpperCase() : /drive\.google/.test(it.url) ? T.drive : T.link);
    const href = (it) => (it.file ? url(it.file) : it.url);
    const row = (it) => `
      <li class="res" data-text="${esc([it.title, it.meta, it.desc, it.kind, ...(it.tags || [])].join(" ").toLowerCase())}">
        <a class="res-main" href="${esc(href(it))}" rel="noopener">
          <span class="res-type mono">${esc(ext(it))}</span>
          <span class="res-title">${esc(it.title)}</span>
          ${it.meta ? `<span class="res-meta mono">${esc(it.meta)}</span>` : ""}
          ${it.desc ? `<span class="res-desc">${esc(it.desc)}</span>` : ""}
        </a>
        ${it.project ? `<a class="res-proj mono" href="${projectUrl(it.project)}">${esc(T.projectPage)}</a>` : ""}
      </li>`;

    $("#res").innerHTML = `
      <div class="wrap">
        <header class="page-head">
          <h1>${esc(T.heading)}</h1>
          <p class="lede">${esc(R.intro)}</p>
        </header>
        <div class="res-tools">
          <div class="res-chips" role="group" aria-label="${esc(T.showLabel)}">
            <button type="button" class="chip on" data-cat="">${esc(T.all)} <span class="mono">${all.length}</span></button>
            ${R.categories.map((c) => `<button type="button" class="chip" data-cat="${esc(c.id)}">${esc(c.title)} <span class="mono">${c.items.length}</span></button>`).join("")}
          </div>
          <label class="res-search"><span class="sr-only">${esc(T.searchLabel)}</span><input type="search" id="res-q" placeholder="${esc(T.searchPlaceholder)}" autocomplete="off"></label>
        </div>
        ${R.categories.map((c, i) => `
          <section class="res-sec" id="${esc(c.id)}" data-cat="${esc(c.id)}" aria-labelledby="${esc(c.id)}-h">
            <h2 id="${esc(c.id)}-h" class="pi-h"><span class="mono">${String(i + 1).padStart(2, "0")}</span> ${esc(c.title)}</h2>
            <p class="muted res-blurb">${esc(c.blurb)}</p>
            ${c.items.length ? `<ul class="res-list">${c.items.map(row).join("")}</ul>` : `<p class="res-empty mono">${esc(T.empty)}</p>`}
          </section>`).join("")}
        <p class="res-none muted" id="res-none" hidden>${esc(T.noMatch)}</p>
      </div>`;

    let cat = "", q = "";
    const apply = () => {
      let shown = 0;
      $$(".res-sec").forEach((s) => {
        const inCat = !cat || s.dataset.cat === cat;
        let n = 0;
        $$(".res", s).forEach((r) => { const ok = inCat && (!q || r.dataset.text.includes(q)); r.hidden = !ok; if (ok) n++; });
        s.hidden = !inCat || (q && !n);
        shown += n;
      });
      $("#res-none").hidden = !(q && !shown);
    };
    $$(".chip").forEach((b) => b.addEventListener("click", () => { cat = b.dataset.cat; $$(".chip").forEach((x) => x.classList.toggle("on", x === b)); apply(); }));
    $("#res-q").addEventListener("input", (e) => { q = e.target.value.trim().toLowerCase(); apply(); });
    reveal();
  });
})();
