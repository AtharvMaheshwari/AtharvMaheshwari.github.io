/* =========================================================
   Josephson junction toy model (RCSJ, normalised units):
     φ'' + α φ' + sin φ = i        i = I / Ic
   The phase φ is a particle in the tilted washboard
     U(φ) = -cos φ - i φ
   Zero voltage = trapped in a well. Running = finite voltage (<φ'> ∝ V).
   ========================================================= */
window.createJosephson = function (box, opts) {
  opts = opts || {};
  const cv = document.createElement("canvas");
  box.insertBefore(cv, box.firstChild);
  const cx = cv.getContext("2d");
  const ctrl = document.createElement("div"); ctrl.className = "v-ctrl"; box.appendChild(ctrl);
  ctrl.innerHTML = `<div class="v-slider"><span>I / I<sub>c</sub></span><input type="range" min="0" max="1.6" step="0.01" value="0.5"><span class="v-readout"><b id="jI">0.50</b></span></div>
    <div class="v-slider v-readout" id="jS">state: <b>zero voltage</b></div>
    <button id="jK">Kick</button>`;
  const inp = ctrl.querySelector("input"), jI = ctrl.querySelector("#jI"), jS = ctrl.querySelector("#jS b"), jSbox = ctrl.querySelector("#jS");
  let i = .5, ph = 0.2, w = 0, avg = 0, W = 0, H = 0, DPR = 1, raf = 0, visible = true, last = performance.now();
  const alpha = .18;               // underdamped, so you can see hysteresis
  inp.oninput = () => { i = +inp.value; jI.textContent = i.toFixed(2); };
  ctrl.querySelector("#jK").onclick = () => { w += 1.6; };

  function size() {
    DPR = Math.min(devicePixelRatio || 1, 2);
    W = box.clientWidth; H = box.clientHeight;
    cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  const ro = new ResizeObserver(size); ro.observe(box); size();
  const vis = new IntersectionObserver(e => visible = e[0].isIntersecting); vis.observe(box);

  function U(p) { return -Math.cos(p) - i * p; }
  function loop(now) {
    raf = requestAnimationFrame(loop);
    if (!visible) { last = now; return; }
    const dt = Math.min((now - last) / 1000, .04); last = now;
    const h = .01, n = Math.round(dt * 3 / h);              // sim runs ~3x real time
    for (let s = 0; s < n; s++) { const a = i - Math.sin(ph) - alpha * w; w += a * h; ph += w * h; }
    avg += (w - avg) * Math.min(dt * 2.5, 1);
    const running = Math.abs(avg) > .25;
    jS.textContent = running ? "finite voltage" : "zero voltage";
    jSbox.classList.toggle("bad", running);

    const cs = getComputedStyle(document.body);
    const ink = cs.getPropertyValue("--text").trim(), mute = cs.getPropertyValue("--muted").trim(), acc = cs.getPropertyValue("--accent").trim();
    cx.clearRect(0, 0, W, H);
    // window follows the particle horizontally
    const span = 4 * Math.PI, x0 = ph - span / 2, sx = W / span;
    const yMid = H * .46, sy = H * .16;
    const u0 = U(ph);
    const Y = p => yMid - (U(p) - u0) * sy;
    cx.lineWidth = 2; cx.strokeStyle = ink; cx.globalAlpha = .85; cx.beginPath();
    for (let px = 0; px <= W; px += 3) { const p = x0 + px / sx, y = Y(p); px ? cx.lineTo(px, y) : cx.moveTo(px, y); }
    cx.stroke(); cx.globalAlpha = 1;
    // particle
    const bx = W / 2, by = Y(ph) - 9;
    cx.fillStyle = acc; cx.beginPath(); cx.arc(bx, by, 9, 0, 6.283); cx.fill();
    // labels
    cx.fillStyle = mute; cx.font = "12px 'JetBrains Mono', monospace";
    cx.fillText("U(φ) = −cos φ − (I/Ic) φ", 18, 26);
    cx.fillText("φ = " + (ph / Math.PI).toFixed(1) + " π", 18, 46);
    cx.textAlign = "right"; cx.fillText("⟨V⟩ ∝ ⟨dφ/dt⟩ = " + Math.max(avg, 0).toFixed(2), W - 18, 26); cx.textAlign = "left";
  }
  raf = requestAnimationFrame(loop);
  return { dispose() { cancelAnimationFrame(raf); ro.disconnect(); vis.disconnect(); } };
};
