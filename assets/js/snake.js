/* Snake for the 404 page. Grid of N × N cells drawn on a canvas, in the site's colours.
   Keys: arrows / WASD to steer, space to pause. Touch: swipe on the board or use the pad. */
(function () {
  "use strict";
  const N = 14, cv = document.getElementById("sn-canvas"), ctx = cv.getContext("2d");
  const overlay = document.getElementById("sn-overlay"), msg = document.getElementById("sn-msg"), startBtn = document.getElementById("sn-start");
  const scoreEl = document.getElementById("sn-score"), bestEl = document.getElementById("sn-best");
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const KEYS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
  let snake, dir, queue, food, score, best = +(localStorage.getItem("snake-best") || 0), timer = null, state = "idle", step;
  bestEl.textContent = best;

  /* wording from content/404.json */
  let T = {};
  /* the game's wording is in content/404.json; the play/ page adds its own heading from content/snake.json */
  const extra = document.body.dataset.text;
  Promise.all([window.Site.getJSON("content/404.json"), extra ? window.Site.getJSON(`content/${extra}.json`) : { text: {} }]).then(([d, e]) => {
    T = { ...d.text, ...e.text };
    document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = T[el.dataset.t] ?? ""));
    document.querySelectorAll("[data-t-aria]").forEach((el) => el.setAttribute("aria-label", T[el.dataset.tAria] ?? ""));
    document.getElementById("nf-links").innerHTML = T.links.map((l, i) => `<a class="btn${i ? "" : " btn--solid"}" href="${window.Site.url(l.href)}">${window.Site.esc(l.label)}</a>`).join("");
  });

  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  function fit() {   // crisp canvas at any size
    const s = cv.clientWidth, r = devicePixelRatio || 1;
    cv.width = cv.height = Math.round(s * r);
    draw();
  }
  function place() {
    let p;
    do p = [Math.floor(Math.random() * N), Math.floor(Math.random() * N)]; while (snake.some((c) => c[0] === p[0] && c[1] === p[1]));
    food = p;
  }
  function reset() {
    snake = [[5, 7], [4, 7], [3, 7]]; dir = "right"; queue = []; score = 0; step = 190;   // ms per move: starts gentle
    scoreEl.textContent = 0; place();
  }
  function draw() {
    if (!snake) return;
    const c = cv.width / N;
    ctx.fillStyle = css("--paper-2") || "#efe9dc"; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.strokeStyle = css("--rule") || "#ddd"; ctx.lineWidth = 1;
    for (let i = 1; i < N; i++) { ctx.beginPath(); ctx.moveTo(i * c, 0); ctx.lineTo(i * c, cv.height); ctx.moveTo(0, i * c); ctx.lineTo(cv.width, i * c); ctx.globalAlpha = 0.35; ctx.stroke(); ctx.globalAlpha = 1; }
    ctx.fillStyle = css("--accent") || "#b5532d";
    ctx.beginPath(); ctx.arc((food[0] + 0.5) * c, (food[1] + 0.5) * c, c * 0.32, 0, Math.PI * 2); ctx.fill();
    const ink = css("--ink") || "#1b1a17";
    snake.forEach(([x, y], i) => {
      ctx.fillStyle = ink; ctx.globalAlpha = i === 0 ? 1 : 0.55 + 0.45 * (1 - i / snake.length);
      const g = c * 0.1; ctx.beginPath(); ctx.roundRect(x * c + g, y * c + g, c - 2 * g, c - 2 * g, c * 0.22); ctx.fill();
    });
    ctx.globalAlpha = 1;
  }
  function tick() {
    if (queue.length) dir = queue.shift();
    const [dx, dy] = DIRS[dir], head = [snake[0][0] + dx, snake[0][1] + dy];
    const hit = head[0] < 0 || head[1] < 0 || head[0] >= N || head[1] >= N || snake.slice(0, -1).some((c) => c[0] === head[0] && c[1] === head[1]);
    if (hit) return over();
    snake.unshift(head);
    if (head[0] === food[0] && head[1] === food[1]) {
      score++; scoreEl.textContent = score; place();
      if (step > 120) { step -= 2; clearInterval(timer); timer = setInterval(tick, step); }
    } else snake.pop();
    draw();
  }
  function start() {
    if (state === "playing") return;
    if (state !== "paused") reset();
    state = "playing"; overlay.hidden = true; draw();
    clearInterval(timer); timer = setInterval(tick, step);
    cv.focus({ preventScroll: true });
  }
  function pause() {
    if (state !== "playing") return;
    state = "paused"; clearInterval(timer);
    msg.textContent = T.paused; startBtn.textContent = T.resume; overlay.hidden = false;
  }
  function over() {
    clearInterval(timer); state = "over";
    if (score > best) { best = score; localStorage.setItem("snake-best", best); bestEl.textContent = best; }
    msg.textContent = window.Site.fill(T.gameOver, { score }); startBtn.textContent = T.playAgain; overlay.hidden = false;
  }
  function turn(d) {
    if (state !== "playing") return;
    const last = queue.length ? queue[queue.length - 1] : dir, [lx, ly] = DIRS[last], [nx, ny] = DIRS[d];
    if (lx + nx === 0 && ly + ny === 0) return;   // no reversing into yourself
    if (d !== last && queue.length < 3) queue.push(d);
  }

  addEventListener("keydown", (e) => {
    if (KEYS[e.key]) { if (state === "playing") { e.preventDefault(); turn(KEYS[e.key]); } else if (e.key.startsWith("Arrow") && document.activeElement === startBtn) { e.preventDefault(); start(); } }
    else if (e.key === " " && (state === "playing" || state === "paused")) { e.preventDefault(); state === "playing" ? pause() : start(); }
  });
  startBtn.addEventListener("click", start);
  document.querySelectorAll(".snake-pad button").forEach((b) => b.addEventListener("click", () => turn(b.dataset.dir)));
  let t0 = null;
  cv.addEventListener("touchstart", (e) => { t0 = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  cv.addEventListener("touchmove", (e) => { if (state === "playing") e.preventDefault(); }, { passive: false });
  cv.addEventListener("touchend", (e) => {
    if (!t0) return; const dx = e.changedTouches[0].clientX - t0[0], dy = e.changedTouches[0].clientY - t0[1]; t0 = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
  });
  document.addEventListener("visibilitychange", () => document.hidden && pause());
  new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });   // redraw on theme change
  new ResizeObserver(fit).observe(cv);
  reset(); fit();
})();
