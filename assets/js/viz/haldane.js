/* Haldane model on the honeycomb lattice, computed live.
   H(k) = 2t₂cosφ Σ cos(k·bᵢ) + t₁ Σ [cos(k·aᵢ) σx + sin(k·aᵢ) σy]
          + [M − 2t₂ sinφ Σ sin(k·bᵢ)] σz
   Left: Berry curvature of the lower band (Fukui–Hatsugai plaquettes),
   with the hexagonal Brillouin zone. Right: the phase diagram, where
   |M| < 3√3 t₂ |sin φ| gives Chern number C = ±1. */
(function () {
  window.Viz = window.Viz || {};
  const S3 = Math.sqrt(3), t1 = 1, t2 = 0.06; // small t2 → sharp curvature peaks at K, K′
  const a = [[0, 1], [-S3 / 2, -0.5], [S3 / 2, -0.5]];
  const b = [[a[1][0] - a[2][0], a[1][1] - a[2][1]], [a[2][0] - a[0][0], a[2][1] - a[0][1]], [a[0][0] - a[1][0], a[0][1] - a[1][1]]];
  function dvec(kx, ky, M, phi) {
    let dx = 0, dy = 0, sb = 0;
    for (const [x, y] of a) { const p = kx * x + ky * y; dx += Math.cos(p); dy += Math.sin(p); }
    for (const [x, y] of b) sb += Math.sin(kx * x + ky * y);
    return [t1 * dx, t1 * dy, M - 2 * t2 * Math.sin(phi) * sb];
  }
  // lower-band eigenvector of d·σ as [re0, im0, re1, im1], picking the well-conditioned gauge
  function u(kx, ky, M, phi) {
    const [x, y, z] = dvec(kx, ky, M, phi), n = Math.hypot(x, y, z);
    let v = z + n > n - z ? [x, -y, -(z + n), 0] : [z - n, 0, x, y];
    const nn = Math.hypot(...v) || 1; return v.map((c) => c / nn);
  }
  const dot = (p, q) => [p[0] * q[0] + p[1] * q[1] + p[2] * q[2] + p[3] * q[3], p[0] * q[1] - p[1] * q[0] + p[2] * q[3] - p[3] * q[2]]; // <p|q>
  const mul = (z, w) => [z[0] * w[0] - z[1] * w[1], z[0] * w[1] + z[1] * w[0]];
    const plaq = (k1, k2, k3, k4) => { const z = mul(mul(dot(k1, k2), dot(k2, k3)), mul(dot(k3, k4), dot(k4, k1))); return Math.atan2(z[1], z[0]); };

  // reciprocal vectors for lattice vectors b0, b1 (for the Chern sum)
  const A1 = b[0], A2 = b[1], det = A1[0] * A2[1] - A1[1] * A2[0];
  const G1 = [(2 * Math.PI * A2[1]) / det, (-2 * Math.PI * A2[0]) / det], G2 = [(-2 * Math.PI * A1[1]) / det, (2 * Math.PI * A1[0]) / det];
  function chern(M, phi, N = 48) {
    const U = []; for (let i = 0; i <= N; i++) { U[i] = []; for (let j = 0; j <= N; j++) { const kx = (i / N) * G1[0] + (j / N) * G2[0], ky = (i / N) * G1[1] + (j / N) * G2[1]; U[i][j] = u(kx, ky, M, phi); } }
    let s = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) s += plaq(U[i][j], U[i + 1][j], U[i + 1][j + 1], U[i][j + 1]);
    return Math.round(-s / (2 * Math.PI));
  }

  window.Viz.haldane = function (box) {
    box.innerHTML = `
      <div class="vz-stage hal"><canvas role="img" aria-label="Berry curvature map over the Brillouin zone, and the Haldane phase diagram with the current parameters marked"></canvas></div>
      <div class="vz-ctrl">
        <label>M / t₂ <input type="range" min="-7" max="7" step="0.05" value="0" data-m aria-label="Sublattice mass M over t2"> <output data-mo>0.00</output></label>
        <label>φ <input type="range" min="-3.1416" max="3.1416" step="0.01" value="1.5708" data-p aria-label="Flux phase phi"> <output data-po>0.50π</output></label>
        <span class="vz-status">Chern number <b>C = 1</b></span>
      </div>`;
    const cv = box.querySelector("canvas"), cx = cv.getContext("2d");
    const im = box.querySelector("[data-m]"), ip = box.querySelector("[data-p]"), mo = box.querySelector("[data-mo]"), po = box.querySelector("[data-po]"), cb = box.querySelector(".vz-status b");
    let Mr = 0, phi = Math.PI / 2, W, H, dirty = true, img = null;
    const onIn = () => { Mr = +im.value; phi = +ip.value; mo.textContent = Mr.toFixed(2); po.textContent = (phi / Math.PI).toFixed(2) + "π"; dirty = true; };
    im.addEventListener("input", onIn); ip.addEventListener("input", onIn);
    const size = () => { const r = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); dirty = true; };
    new ResizeObserver(size).observe(cv); size();
    document.addEventListener("themechange", () => (dirty = true));
    const col = (n) => getComputedStyle(box).getPropertyValue(n).trim();
    const Kmag = (4 * Math.PI) / (3 * S3);

    function draw() {
      const M = Mr * t2, ink = col("--ink"), mute = col("--muted"), rule = col("--rule");
      const narrow = W < 600, mapW = narrow ? W : Math.min(W * 0.58, H * 1.15), mapH = narrow ? H * 0.62 : H;
      cx.clearRect(0, 0, W, H);
      // ----- curvature map -----
      const res = 4, nx = Math.floor(mapW / res), ny = Math.floor(mapH / res);
      const ext = Kmag * 1.25, sc = (2 * ext) / Math.min(mapW, mapH), dk = sc * res * 0.5;
      const F = new Float32Array(nx * ny); let fmax = 1e-9;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const kx = (i * res + res / 2 - mapW / 2) * sc, ky = -(j * res + res / 2 - mapH / 2) * sc;
        const f = -plaq(u(kx - dk, ky - dk, M, phi), u(kx + dk, ky - dk, M, phi), u(kx + dk, ky + dk, M, phi), u(kx - dk, ky + dk, M, phi));
        F[j * nx + i] = f; fmax = Math.max(fmax, Math.abs(f));
      }
      const dark = document.documentElement.dataset.theme === "dark";
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const v = F[j * nx + i] / fmax, a = Math.min(1, Math.abs(v) ** 0.6);
        cx.fillStyle = v > 0 ? `rgba(205,55,60,${a})` : `rgba(50,105,210,${a})`;
        cx.fillRect(i * res, j * res, res, res);
      }
      // hexagonal BZ outline + K points
      const toPx = (kx, ky) => [mapW / 2 + kx / sc, mapH / 2 - ky / sc];
      cx.strokeStyle = ink; cx.lineWidth = 1.2; cx.beginPath();
      for (let n = 0; n <= 6; n++) { const t = (n * Math.PI) / 3; const p = toPx(Kmag * Math.cos(t), Kmag * Math.sin(t)); n ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); }
      cx.stroke();
      cx.fillStyle = ink; cx.font = "11px 'IBM Plex Mono', monospace";
      const g = toPx(0, 0); cx.fillText("Γ", g[0] + 4, g[1] - 4);
      const k1 = toPx(Kmag, 0), k2 = toPx(-Kmag, 0); cx.fillText("K", k1[0] + 5, k1[1] + 4); cx.fillText("K′", k2[0] - 18, k2[1] + 4);
      cx.fillStyle = mute; cx.fillText("Ω(k), lower band", 10, 18);
      // ----- phase diagram -----
      const px = narrow ? 44 : mapW + 52, py = narrow ? mapH + 18 : 26, pw = narrow ? W - 64 : W - mapW - 72, ph = narrow ? H - mapH - 46 : H - 62;
      cx.strokeStyle = rule; cx.strokeRect(px, py, pw, ph);
      const PX = (p) => px + ((p + Math.PI) / (2 * Math.PI)) * pw, PY = (m) => py + ph / 2 - (m / 7) * (ph / 2);
      // lobes: C = −1 for φ<0, +1 for φ>0 (sign convention of this model)
      const lobe = (s0, s1, color) => { cx.beginPath(); for (let i = 0; i <= 60; i++) { const p = s0 + (i / 60) * (s1 - s0); const m = 3 * S3 * Math.abs(Math.sin(p)); i ? cx.lineTo(PX(p), PY(m)) : cx.moveTo(PX(p), PY(m)); } for (let i = 60; i >= 0; i--) { const p = s0 + (i / 60) * (s1 - s0); cx.lineTo(PX(p), PY(-3 * S3 * Math.abs(Math.sin(p)))); } cx.closePath(); cx.fillStyle = color; cx.fill(); cx.strokeStyle = ink; cx.globalAlpha = 0.6; cx.stroke(); cx.globalAlpha = 1; };
      lobe(0, Math.PI, dark ? "rgba(205,55,60,.3)" : "rgba(205,55,60,.18)");
      lobe(-Math.PI, 0, dark ? "rgba(50,105,210,.35)" : "rgba(50,105,210,.18)");
      cx.fillStyle = mute;
      cx.fillText("φ", px + pw / 2 - 3, py + ph + 14); cx.fillText("−π", px - 4, py + ph + 14); cx.fillText("π", px + pw - 6, py + ph + 14);
      cx.fillText("M/t₂", px - 38, py + 10);
      cx.fillStyle = ink; cx.fillText("C≠0", PX(Math.PI / 2) - 12, PY(0) + 4); cx.fillText("C≠0", PX(-Math.PI / 2) - 12, PY(0) + 4);
      cx.fillStyle = mute; cx.fillText("C = 0", PX(0) - 16, PY(5.6));
      // marker
      const c = chern(M, phi);
      cb.textContent = "C = " + c;
      cx.strokeStyle = ink; cx.lineWidth = 2; cx.beginPath(); cx.arc(PX(phi), PY(Mr), 6, 0, 6.283); cx.stroke();
    }
    (function loop() { requestAnimationFrame(loop); if (dirty) { dirty = false; draw(); } })();
  };
})();
