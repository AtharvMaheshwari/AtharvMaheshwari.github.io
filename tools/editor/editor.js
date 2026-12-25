/* Local content editor (only loaded by tools/edit.py, never on the published site).
   Double-click text → edit it; double-click an image → replace it. Items in lists can be added, removed, moved.
   Every change is written into the matching file in content/, then the page reloads where you were.
   How it finds the right place: it compares what's on screen with every text in content/ (links, line breaks and
   {placeholders} taken into account); if the same text lives in several places it lets you pick. */
(function () {
  "use strict";
  const KEY = "editor-state";
  let FILES = {}, ENTRIES = [], on = true, pop = null, mark = null, clickTimer = null;

  /* ---------- reading content/ ---------- */
  const SKIPVAL = /^(https?:|mailto:|#|images\/|content\/|assets\/|resources\/|models\/)|\.(webp|jpe?g|png|svg|pdf|mp4|glb|json|js|css)$/i;
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  const plain = (s) => norm(s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, "$1").replace(/`([^`]+)`/g, "$1"));
  const rx = (s) => new RegExp("^" + plain(s).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\\\{\w+\\\}/g, "(.+?)") + "$");

  function index(files) {
    const out = [];
    const go = (x, file, path) => {
      if (Array.isArray(x)) x.forEach((v, i) => go(v, file, path.concat(i)));
      else if (x && typeof x === "object") Object.entries(x).forEach(([k, v]) => { if (!k.startsWith("_")) go(v, file, path.concat(k)); });
      else if (typeof x === "string" && x.trim().length > 1 && !SKIPVAL.test(x.trim())) {
        const p = plain(x);
        out.push({ file, path, value: x, plain: p, re: /\{\w+\}/.test(x) ? rx(x) : null });
      }
    };
    Object.entries(files).forEach(([f, d]) => go(d, f, []));
    return out;
  }

  /* which content file belongs to the page on screen (listed first when a text appears in several files) */
  function pageFile() {
    const m = location.pathname.match(/\/projects\/([\w-]+)\/?$/);
    if (m) return `content/projects/${m[1]}.json`;
    const p = document.body.dataset.page;
    return { home: "content/home.json", academics: "content/academics.json", projects: "content/projects.json", life: "content/life.json",
      rover: "content/rover/page.json", resources: "content/resources.json", contact: "content/contact.json", snake: "content/snake.json", 404: "content/404.json" }[p];
  }
  const rank = (list) => { const pf = pageFile(); return list.sort((a, b) => (b.file === pf) - (a.file === pf) || b.plain.length - a.plain.length); };

  /* ---------- finding the text under the pointer ---------- */
  function caret(x, y) {
    if (document.caretPositionFromPoint) { const c = document.caretPositionFromPoint(x, y); return c && { node: c.offsetNode, offset: c.offset }; }
    const r = document.caretRangeFromPoint && document.caretRangeFromPoint(x, y);
    return r && { node: r.startContainer, offset: r.startOffset };
  }
  function findText(e) {
    const c = caret(e.clientX, e.clientY);
    let el = c && c.node.nodeType === 3 ? c.node.parentElement : e.target;
    // 1) an element whose whole text is one content text (closest first)
    for (let k = 0, a = el; a && k < 6 && a !== document.body; k++, a = a.parentElement) {
      const t = norm(a.textContent || "");
      if (!t) continue;
      const hit = ENTRIES.filter((x) => x.plain === t || (x.re && x.re.test(t)));
      if (hit.length) return { el: a, hits: rank(hit) };
    }
    // 2) a content text that is part of the clicked line (e.g. "Research · May 2026 – Jul 2026"), the one under the pointer
    if (c && c.node.nodeType === 3) {
      const t = c.node.data, hits = [];
      ENTRIES.forEach((x) => { let i = x.plain.length > 2 ? t.indexOf(x.plain) : -1; while (i >= 0) { if (c.offset >= i && c.offset <= i + x.plain.length) { hits.push(x); break; } i = t.indexOf(x.plain, i + 1); } });
      const pf = pageFile(), own = hits.filter((x) => x.file === pf);
      if (hits.length) return { el, hits: rank(own.length ? own : hits) };   // part of a line: this page's own text first
    }
    return null;
  }

  /* ---------- the bar ---------- */
  const bar = document.createElement("div");
  bar.className = "ed-bar";
  bar.innerHTML = `<button type="button" class="ed-toggle"></button><span class="ed-msg"></span>`;
  document.body.append(bar);
  const msg = (t, bad) => { const m = bar.querySelector(".ed-msg"); m.textContent = t; m.classList.toggle("bad", !!bad); };
  const setOn = (v) => {
    on = v; document.documentElement.classList.toggle("ed-on", on);
    bar.querySelector(".ed-toggle").textContent = on ? "Editing: on" : "Editing: off";
    msg(on ? "Double-click text or an image to change it · E to switch off" : "Links work normally · E to switch editing on");
  };
  bar.querySelector(".ed-toggle").onclick = () => setOn(!on);
  addEventListener("keydown", (e) => { if (e.key.toLowerCase() === "e" && !e.ctrlKey && !e.metaKey && !e.altKey && !/input|textarea/i.test(e.target.tagName) && !e.target.isContentEditable) setOn(!on); });

  /* ---------- clicks: a single click on a link still works, a double click edits ---------- */
  addEventListener("click", (e) => {
    if (!on || !e.isTrusted || e.target.closest(".ed-pop, .ed-bar")) return;
    const a = e.target.closest("a[href], button");
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); e.stopImmediatePropagation();
    clearTimeout(clickTimer);
    if (e.detail > 1) return;   // part of a double click
    clickTimer = setTimeout(() => a.click(), 280);
  }, true);

  addEventListener("dblclick", (e) => {
    if (!on || e.target.closest(".ed-pop, .ed-bar")) return;
    clearTimeout(clickTimer);
    e.preventDefault(); e.stopPropagation();
    getSelection().removeAllRanges();
    const box = e.target.closest("img, .gal-tile, .pp-fig a");
    const img = box && (box.matches("img") ? box : box.querySelector("img"));
    if (img) return editImage(img);
    const f = findText(e);
    if (!f) return msg("This text isn't in content/ (it's built from several pieces or fixed in the code).", true);
    editText(f.el, f.hits);
  }, true);

  /* ---------- the edit box ---------- */
  const label = (h) => h.file.replace(/^content\//, "") + " → " + h.path.map((p) => (typeof p === "number" ? `#${p + 1}` : p)).join(" › ");
  const inList = (h) => h.path.some((p) => typeof p === "number");
  function close() { if (pop) pop.remove(); pop = null; if (mark) mark.classList.remove("ed-mark"); mark = null; }
  function place(el) {
    close();
    mark = el; el.classList.add("ed-mark");
    pop = document.createElement("div");
    pop.className = "ed-pop";
    document.body.append(pop);
    const r = el.getBoundingClientRect();
    pop.style.left = Math.max(8, Math.min(r.left, innerWidth - 560)) + "px";
    pop.style.top = (r.bottom + 8 + 260 < innerHeight ? r.bottom + 8 : Math.max(8, r.top - 8 - 280)) + "px";
    return pop;
  }
  const listButtons = (img) => `<div class="ed-list"><span>${img ? "Photo list" : "List item"}:</span>
    ${img ? `<label class="ed-btn">Add photo after…<input type="file" accept="image/*" data-add hidden></label>` : `<button type="button" data-op="add">＋ Add below</button>`}
    <button type="button" data-op="up" title="Move up">↑</button><button type="button" data-op="down" title="Move down">↓</button>
    <button type="button" data-op="remove" class="ed-danger">Remove</button></div>`;

  function editText(el, hits) {
    let h = hits[0];
    const p = place(el);
    p.innerHTML = `
      <div class="ed-where">${hits.length > 1 ? `<select>${hits.map((x, i) => `<option value="${i}">${esc(label(x))}</option>`).join("")}</select>` : `<span>${esc(label(h))}</span>`}</div>
      <textarea spellcheck="true"></textarea>
      <p class="ed-hint">[text](link) makes a link · Enter for a new line · keep any {placeholder} as it is${hits.length > 1 ? " · this text appears in several places: pick which one" : ""}</p>
      <div class="ed-row"><button type="button" class="ed-save">Save <kbd>Ctrl ↵</kbd></button><button type="button" class="ed-cancel">Cancel <kbd>Esc</kbd></button></div>
      <div class="ed-listslot"></div>`;
    const ta = p.querySelector("textarea");
    const show = () => {
      ta.value = h.value; fit(); p.querySelector(".ed-listslot").innerHTML = inList(h) ? listButtons(false) : "";
      p.querySelectorAll("[data-op]").forEach((b) => (b.onclick = () => (b.dataset.op !== "remove" || confirm("Remove this item?")) && send({ file: h.file, path: h.path, op: b.dataset.op })));
    };
    const fit = () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight + 4, innerHeight * 0.5) + "px"; };
    ta.oninput = fit;
    const sel = p.querySelector("select"); if (sel) sel.onchange = () => { h = hits[+sel.value]; show(); };
    show(); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
    const save = () => { const v = ta.value.replace(/\s+$/, "").replace(/^\s+/, ""); return v === h.value ? close() : send({ file: h.file, path: h.path, op: "set", value: v }); };   // stray spaces / line breaks at the ends dropped
    p.querySelector(".ed-save").onclick = save;
    p.querySelector(".ed-cancel").onclick = close;
    ta.onkeydown = (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) save(); if (e.key === "Escape") close(); e.stopPropagation(); };
  }

  async function editImage(img) {
    const abs = new URL(img.currentSrc || img.src, location.href);
    const src = decodeURIComponent(abs.pathname).replace(/^\//, "").replace(/-(thumb|mid)\.webp$/, ".webp");
    const hits = rank(await (await fetch("/__edit/find-image?src=" + encodeURIComponent(src))).json());
    if (!hits.length) return msg(`This image (${src}) isn't listed in content/, so it can't be changed here.`, true);
    let h = hits[0];
    const p = place(img.closest(".gal-tile, figure, a") || img);
    p.innerHTML = `
      <div class="ed-where">${hits.length > 1 ? `<select>${hits.map((x, i) => `<option value="${i}">${esc(label(x))}</option>`).join("")}</select>` : `<span>${esc(label(h))}</span>`}</div>
      <p class="ed-file">${esc(src)}</p>
      <div class="ed-row"><label class="ed-btn ed-save">Replace with…<input type="file" accept="image/*" data-replace hidden></label><button type="button" class="ed-cancel">Close <kbd>Esc</kbd></button></div>
      <p class="ed-hint">The new photo is resized and saved next to the old one (original kept in raw/, not published). Edit its caption by double-clicking the caption.</p>
      <div class="ed-listslot"></div>`;
    const show = () => {
      p.querySelector(".ed-listslot").innerHTML = inList(h) ? listButtons(true) : "";
      p.querySelectorAll("[data-op]").forEach((b) => (b.onclick = () => (b.dataset.op !== "remove" || confirm("Remove this photo from the page? (The file itself stays.)")) && send({ file: h.file, path: h.path, op: b.dataset.op })));
      p.querySelectorAll("input[type=file]").forEach((inp) => (inp.onchange = () => inp.files[0] && upload(h, inp.hasAttribute("data-add") ? "add" : "replace", inp.files[0])));
    };
    const sel = p.querySelector("select"); if (sel) sel.onchange = () => { h = hits[+sel.value]; show(); };
    show();
    p.querySelector(".ed-cancel").onclick = close;
    p.tabIndex = -1; p.focus();
    p.onkeydown = (e) => { if (e.key === "Escape") close(); };
  }

  /* ---------- saving ---------- */
  function remember() {
    const sheet = document.querySelector(".pp-sheet");
    sessionStorage.setItem(KEY, JSON.stringify({ href: location.href, y: scrollY, sheet: sheet ? sheet.scrollTop : 0, on }));
  }
  async function send(q) {
    msg("Saving…");
    const r = await fetch("/__edit/op", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(q) });
    const j = await r.json();
    if (!r.ok) return msg("Not saved: " + j.error, true);
    remember(); location.reload();
  }
  async function upload(h, mode, file) {
    msg("Uploading " + file.name + "…");
    const q = new URLSearchParams({ file: h.file, path: JSON.stringify(h.path), mode, name: file.name });
    const r = await fetch("/__edit/image?" + q, { method: "POST", body: file });
    const j = await r.json();
    if (!r.ok) return msg("Not saved: " + j.error, true);
    remember(); location.reload();
  }
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------- start: load content/, come back to where you were ---------- */
  fetch("/__edit/index").then((r) => r.json()).then((f) => { FILES = f; ENTRIES = index(f); });
  let st = null; try { st = JSON.parse(sessionStorage.getItem(KEY)); sessionStorage.removeItem(KEY); } catch (e) {}
  setOn(st ? st.on : true);
  if (st && st.href === location.href) {
    msg("Saved ✓ (the site rebuilds in the background)");
    const back = (n) => { scrollTo(0, st.y); const s = document.querySelector(".pp-sheet"); if (s && st.sheet) s.scrollTop = st.sheet; if (n > 0 && (Math.abs(scrollY - st.y) > 2 || (st.sheet && !s))) setTimeout(() => back(n - 1), 150); };
    setTimeout(() => back(20), 100);
  }
  addEventListener("mousedown", (e) => { if (pop && !e.target.closest(".ed-pop")) close(); }, true);
})();
