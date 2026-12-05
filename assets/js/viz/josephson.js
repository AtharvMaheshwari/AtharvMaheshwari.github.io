/* RCSJ toy model of a Josephson junction (normalised units):
     φ'' + α φ' + sin φ = i,   i = I / Ic
   The phase is a particle in the tilted washboard U(φ) = −cos φ − i φ.
   Trapped in a well → zero voltage. Running → ⟨V⟩ ∝ ⟨dφ/dt⟩.
   Right panel: the I–V points you visit, so the hysteresis shows up. */
(function () {
  window.Viz = window.Viz || {};
  window.Viz.josephson = function (box) {
    box.innerHTML = `
      <div class="vz-stage"><canvas aria-label="Washboard potential with the junction phase drawn as a ball, and the current–voltage trace" role="img"></canvas></div>
      <div class="vz-ctrl">
        <label>I / I<sub>c</sub> <input type="range" min="0" max="1.6" step="0.01" value="0.5" aria-label="Bias current over critical current"> <output>0.50</output></label>
        <span class="vz-status">state: <b>zero voltage</b></span>
        <button type="button" data-k>Kick</button>
        <button type="button" data-c>Clear I–V</button>
      </div>`;
    const cv = box.querySelector("canvas"), cx = cv.getContext("2d");
    const inp = box.querySelector("input"), out = box.querySelector("output"), st = box.querySelector(".vz-status"), stb = st.querySelector("b");
    let i = 0.5, ph = 0.3, w = 0, avg = 0, W = 0, H = 0, vis = true, last = performance.now();
    const alpha = 0.2, iv = [];
    inp.addEventListener("input", () => { i = +inp.value; out.textContent = i.toFixed(2); });
    box.querySelector("[data-k]").onclick = () => { w += 1.8; };
    box.querySelector("[data-c]").onclick = () => { iv.length = 0; };

    const size = () => { const r = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); };
    new ResizeObserver(size).observe(cv); size();
    new IntersectionObserver((e) => (vis = e[0].isIntersecting)).observe(box);
    const col = (n) => getComputedStyle(box).getPropertyValue(n).trim();
    const U = (p) => -Math.cos(p) - i * p;

    function frame(now) {
      requestAnimationFrame(frame);
      if (!vis) { last = now; return; }
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.04)); last = now;
      const h = 0.01, n = Math.round((dt * 3) / h);
      for (let s = 0; s < n; s++) { const a = i - Math.sin(ph) - alpha * w; w += a * h; ph += w * h; }
      avg += (w - avg) * Math.min(dt * 2.5, 1);
      const running = Math.abs(avg) > 0.25;
      stb.textContent = running ? "finite voltage" : "zero voltage";
      st.classList.toggle("bad", running);
      if (iv.length === 0 || Math.abs(iv[iv.length - 1][0] - i) > 0.008) iv.push([i, Math.max(avg, 0)]);
      if (iv.length > 400) iv.shift();

      const ink = col("--ink"), mute = col("--muted"), acc = col("--accent"), rule = col("--rule");
      cx.clearRect(0, 0, W, H);
      const narrow = W < 560, wW = narrow ? W : W * 0.64, ivX = narrow ? 0 : wW, ivW = narrow ? W : W - wW, wH = narrow ? H * 0.6 : H;
      /* washboard, window follows the particle */
      const span = 4 * Math.PI, x0 = ph - span / 2, sx = wW / span, yMid = wH * 0.48, sy = wH * 0.15, u0 = U(ph);
      const Y = (p) => yMid - (U(p) - u0) * sy;
      cx.lineWidth = 2; cx.strokeStyle = ink; cx.beginPath();
      for (let px = 0; px <= wW; px += 3) { const y = Y(x0 + px / sx); px ? cx.lineTo(px, y) : cx.moveTo(px, y); }
      cx.stroke();
      cx.fillStyle = acc; cx.beginPath(); cx.arc(wW / 2, Y(ph) - 9, 9, 0, 6.283); cx.fill();
      cx.fillStyle = mute; cx.font = "12px 'IBM Plex Mono', monospace";
      cx.fillText("U(φ) = −cos φ − (I/Ic) φ", 16, 24);
      cx.fillText("⟨V⟩ ∝ " + Math.max(avg, 0).toFixed(2), 16, 42);
      /* I–V panel */
      const px0 = ivX + 40, py0 = narrow ? H - 26 : H - 40, pw = ivW - 60, ph2 = narrow ? H - wH - 40 : H - 80, top = py0 - ph2;
      cx.strokeStyle = rule; cx.lineWidth = 1;
      if (!narrow) { cx.beginPath(); cx.moveTo(ivX + 0.5, 16); cx.lineTo(ivX + 0.5, H - 16); cx.stroke(); }
      else { cx.beginPath(); cx.moveTo(0, wH + 0.5); cx.lineTo(W, wH + 0.5); cx.stroke(); }
      cx.strokeStyle = mute; cx.beginPath(); cx.moveTo(px0, top); cx.lineTo(px0, py0); cx.lineTo(px0 + pw, py0); cx.stroke();
      const vmax = 1.8 / alpha * 0.9;
      const X = (v) => px0 + (v / vmax) * pw, Yi = (c) => py0 - (c / 1.6) * ph2;
      cx.setLineDash([3, 4]); cx.beginPath(); cx.moveTo(px0, Yi(1)); cx.lineTo(px0 + pw, Yi(1)); cx.stroke(); cx.setLineDash([]);
      cx.fillStyle = mute; cx.fillText("V", px0 + pw - 8, py0 + 16); cx.fillText("I", px0 - 14, top + 8); cx.fillText("Ic", px0 - 22, Yi(1) + 4);
      cx.fillStyle = acc; for (const [c, v] of iv) { cx.beginPath(); cx.arc(X(Math.min(v, vmax)), Yi(c), 2, 0, 6.283); cx.fill(); }
      cx.strokeStyle = acc; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(X(Math.min(Math.max(avg, 0), vmax)), Yi(i), 5, 0, 6.283); cx.stroke();
    }
    requestAnimationFrame(frame);
  };
})();
