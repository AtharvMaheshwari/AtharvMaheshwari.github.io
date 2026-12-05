/* Illustrative 3D phonon band: acoustic branch of a 2D square lattice
   with nearest-neighbour springs, ω(k) = 2 √(sin²(kx a/2) + sin²(ky a/2)),
   over the first Brillouin zone. Drag to rotate. */
(function () {
  window.Viz = window.Viz || {};
  window.Viz.phonon = function (box) {
    box.innerHTML = `
      <div class="vz-stage"><canvas role="img" aria-label="Surface plot of a phonon band over the Brillouin zone, with high-symmetry points Γ, X and M"></canvas></div>
      <div class="vz-ctrl">
        <label>Spring ratio k₂/k₁ <input type="range" min="0" max="1" step="0.01" value="0" aria-label="Second-neighbour spring ratio"> <output>0.00</output></label>
        <span class="vz-status">ω<sub>max</sub> at M: <b>2.83</b></span>
        <span class="vz-status">drag to rotate</span>
      </div>`;
    const cv = box.querySelector("canvas"), cx = cv.getContext("2d");
    const inp = box.querySelector("input"), out = box.querySelector("output"), wm = box.querySelector(".vz-status b");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W, H, yaw = 0.7, pitch = 0.55, k2 = 0, drag = null, vis = true, auto = !still, dirty = true;
    const N = 34;
    const om = (kx, ky) => Math.sqrt(4 * (Math.sin(kx / 2) ** 2 + Math.sin(ky / 2) ** 2) + k2 * 4 * (Math.sin((kx + ky) / 2) ** 2 + Math.sin((kx - ky) / 2) ** 2));
    inp.addEventListener("input", () => { k2 = +inp.value; out.textContent = k2.toFixed(2); wm.textContent = om(Math.PI, Math.PI).toFixed(2); dirty = true; });

    const size = () => { const r = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); dirty = true; };
    new ResizeObserver(size).observe(cv); size();
    new IntersectionObserver((e) => (vis = e[0].isIntersecting)).observe(box);
    cv.addEventListener("pointerdown", (e) => { drag = [e.clientX, e.clientY, yaw, pitch]; auto = false; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", (e) => { if (!drag) return; yaw = drag[2] + (e.clientX - drag[0]) * 0.01; pitch = Math.min(1.3, Math.max(0.1, drag[3] + (e.clientY - drag[1]) * 0.006)); dirty = true; });
    cv.addEventListener("pointerup", () => (drag = null));
    const col = (n) => getComputedStyle(box).getPropertyValue(n).trim();

    function proj(x, y, z, s) { // x,y in [-1,1], z height
      const cxr = Math.cos(yaw), sxr = Math.sin(yaw);
      const X = x * cxr - y * sxr, Yd = x * sxr + y * cxr;
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      return [W / 2 + X * s, H * 0.6 + (Yd * sp - z * cp) * s, Yd * cp + z * sp];
    }
    function draw() {
      const s = Math.min(W, H * 1.4) * 0.36, ink = col("--ink"), acc = col("--accent"), mute = col("--muted");
      cx.clearRect(0, 0, W, H);
      const zmax = om(Math.PI, Math.PI), zs = 0.9 / Math.max(zmax, 2.83) ;
      const P = [];
      for (let a = 0; a <= N; a++) { P[a] = []; for (let b = 0; b <= N; b++) { const kx = -Math.PI + (2 * Math.PI * a) / N, ky = -Math.PI + (2 * Math.PI * b) / N; const z = om(kx, ky) * zs; P[a][b] = [...proj(kx / Math.PI, ky / Math.PI, z, s), z / 0.9]; } }
      // base square
      cx.strokeStyle = mute; cx.globalAlpha = 0.5; cx.lineWidth = 1; cx.beginPath();
      [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].forEach(([x, y], i) => { const p = proj(x, y, 0, s); i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); }); cx.stroke(); cx.globalAlpha = 1;
      // mesh lines, coloured by height (ink → accent)
      cx.lineWidth = 1;
      for (let dir = 0; dir < 2; dir++) for (let a = 0; a <= N; a += 1) {
        for (let b = 0; b < N; b++) {
          const p = dir ? P[a][b] : P[b][a], q = dir ? P[a][b + 1] : P[b + 1][a];
          const h = (p[3] + q[3]) / 2;
          cx.strokeStyle = h > 0.55 ? acc : ink; cx.globalAlpha = 0.18 + 0.6 * h;
          cx.beginPath(); cx.moveTo(p[0], p[1]); cx.lineTo(q[0], q[1]); cx.stroke();
        }
      }
      cx.globalAlpha = 1;
      // high-symmetry points
      cx.font = "12px 'IBM Plex Mono', monospace"; cx.fillStyle = ink;
      const lab = (x, y, t) => { const kx = x * Math.PI, ky = y * Math.PI; const p = proj(x, y, om(kx, ky) * zs, s); cx.beginPath(); cx.arc(p[0], p[1], 3.5, 0, 6.283); cx.fill(); cx.fillText(t, p[0] + 7, p[1] - 6); };
      lab(0, 0, "Γ"); lab(1, 0, "X"); lab(1, 1, "M");
      cx.fillStyle = mute; cx.fillText("ω(kx, ky)", 14, 22);
    }
    let last = performance.now();
    (function loop(t) {
      requestAnimationFrame(loop);
      const dt = Math.max(0, (t - last) / 1000); last = t;
      if (!vis) return;
      if (auto) { yaw += dt * 0.15; dirty = true; }
      if (dirty) { draw(); dirty = false; }
    })(last);
  };
})();
