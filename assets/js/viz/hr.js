/* Main-sequence fitting, illustrated with a SYNTHETIC open cluster
   (not the GIT data). The observed stars have apparent magnitudes
   m = M + μ. Slide μ until they sit on the standard main sequence;
   then d = 10^((μ + 5)/5) pc. Ignores extinction. */
(function () {
  window.Viz = window.Viz || {};
  // approximate zero-age main sequence: (log10 T, M_V)
  const ZAMS = [[4.48, -4.0], [4.3, -1.6], [4.18, -0.6], [4.0, 0.9], [3.9, 2.0], [3.85, 2.8], [3.78, 4.2], [3.74, 5.2], [3.69, 6.4], [3.62, 8.2], [3.55, 10.5], [3.5, 12.5]];
  const msM = (lt) => { for (let i = 0; i < ZAMS.length - 1; i++) { const [a, ma] = ZAMS[i], [b, mb] = ZAMS[i + 1]; if (lt <= a && lt >= b) return ma + ((lt - a) / (b - a)) * (mb - ma); } return NaN; };
  window.Viz.hr = function (box) {
    box.innerHTML = `
      <div class="vz-stage"><canvas role="img" aria-label="Hertzsprung–Russell diagram: a synthetic cluster sequence and the standard main sequence. Slide the distance modulus to align them."></canvas></div>
      <div class="vz-ctrl">
        <label>μ = m − M <input type="range" min="4" max="16" step="0.05" value="6" aria-label="Distance modulus"> <output>6.00</output></label>
        <span class="vz-status">distance: <b>158 pc</b></span>
      </div>`;
    const cv = box.querySelector("canvas"), cx = cv.getContext("2d");
    const inp = box.querySelector("input"), out = box.querySelector("output"), st = box.querySelector(".vz-status"), stb = st.querySelector("b");
    const TRUE_MU = 10.4;
    let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const gauss = () => { let u = 0; for (let i = 0; i < 6; i++) u += rnd(); return (u - 3) / 1.2; };
    const stars = [];
    for (let i = 0; i < 170; i++) { const lt = 3.56 + Math.pow(rnd(), 1.6) * 0.5; if (lt > 4.02) continue; const bin = rnd() < 0.15 ? -0.6 : 0; stars.push([lt + gauss() * 0.008, msM(lt) + bin + gauss() * 0.15 + TRUE_MU]); }
    for (let i = 0; i < 14; i++) stars.push([3.64 + rnd() * 0.07, -0.4 + rnd() * 1.4 + TRUE_MU]); // a few giants
    let mu = 6, W, H, dirty = true;
    const fmtD = (m) => { const d = Math.pow(10, (m + 5) / 5); return d >= 1000 ? (d / 1000).toFixed(2) + " kpc" : d.toFixed(0) + " pc"; };
    const upd = () => { mu = +inp.value; out.textContent = mu.toFixed(2); const ok = Math.abs(mu - TRUE_MU) < 0.3; stb.textContent = fmtD(mu) + (ok ? "  ✓ aligned" : ""); dirty = true; };
    inp.addEventListener("input", upd); upd();
    const size = () => { const r = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); dirty = true; };
    new ResizeObserver(size).observe(cv); size();
    document.addEventListener("themechange", () => (dirty = true));
    const col = (n) => getComputedStyle(box).getPropertyValue(n).trim();

    function draw() {
      const ink = col("--ink"), acc = col("--accent"), mute = col("--muted"), rule = col("--rule");
      const L = 54, R = 18, T = 18, B = 40, pw = W - L - R, ph = H - T - B;
      const X = (lt) => L + ((4.5 - lt) / (4.5 - 3.5)) * pw, Y = (M) => T + ((M + 5) / 19) * ph;
      cx.clearRect(0, 0, W, H);
      cx.strokeStyle = rule; cx.lineWidth = 1; cx.font = "11px 'IBM Plex Mono', monospace"; cx.fillStyle = mute;
      for (const t of [30000, 10000, 6000, 4000]) { const x = X(Math.log10(t)); cx.beginPath(); cx.moveTo(x, T); cx.lineTo(x, T + ph); cx.stroke(); cx.fillText(t >= 10000 ? t / 1000 + "k K" : t + " K", x - 18, H - 22); }
      for (let M = -4; M <= 14; M += 4) { const y = Y(M); cx.beginPath(); cx.moveTo(L, y); cx.lineTo(L + pw, y); cx.stroke(); cx.fillText(String(M), L - 26, y + 4); }
      cx.fillText("temperature →  cooler", L + pw - 150, H - 6);
      cx.save(); cx.translate(14, T + ph / 2); cx.rotate(-Math.PI / 2); cx.fillText("absolute magnitude M", -70, 0); cx.restore();
      // standard main sequence
      cx.strokeStyle = ink; cx.lineWidth = 2.5; cx.globalAlpha = 0.35; cx.beginPath();
      ZAMS.forEach(([lt, M], i) => (i ? cx.lineTo(X(lt), Y(M)) : cx.moveTo(X(lt), Y(M)))); cx.stroke(); cx.globalAlpha = 1;
      cx.fillStyle = mute; cx.fillText("standard main sequence", X(4.32) + 10, Y(-1.8));
      // observed (shifted) stars
      cx.fillStyle = acc;
      for (const [lt, m] of stars) { const M = m - mu, y = Y(M); if (y < T - 4 || y > T + ph + 4) continue; cx.globalAlpha = 0.8; cx.beginPath(); cx.arc(X(lt), y, 2.6, 0, 6.283); cx.fill(); }
      cx.globalAlpha = 1;
      cx.fillStyle = acc; cx.fillText("cluster stars (synthetic): M = m − μ", L + 10, T + 14);
    }
    (function loop() { requestAnimationFrame(loop); if (dirty) { draw(); dirty = false; } })();
  };
})();
