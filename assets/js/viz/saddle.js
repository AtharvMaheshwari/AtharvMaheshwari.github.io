/* Rotating-saddle analog of a Paul trap.
   Surface h = κ (x² − z²), rotated by θ = Ω t about the vertical.
   A rolling ball (factor 5/7) feels, in the lab frame,
     a = −(5/7) 2gκ R(2θ) r ,  R(2θ) = [[cos2θ, sin2θ],[sin2θ, −cos2θ]]
   Too slow → it rolls off. Fast enough → averaged trap. Too fast is fine here
   (no upper band in this ideal model, unlike a real Paul trap's Mathieu chart). */
(function () {
  window.Viz = window.Viz || {};
  window.Viz.saddle = function (box) {
    box.innerHTML = `
      <div class="vz-stage"><canvas role="img" aria-label="A ball on a rotating saddle surface. Use the slider to change the rotation speed."></canvas></div>
      <div class="vz-ctrl">
        <label>Ω <input type="range" min="0" max="4" step="0.02" value="1" aria-label="Angular velocity of the saddle"> <output>1.00 rad/s</output></label>
        <span class="vz-status" aria-live="polite">trapped for <b>0.0 s</b></span>
        <button type="button" data-r>Drop ball again</button>
      </div>`;
    const cv = box.querySelector("canvas"), cx = cv.getContext("2d");
    const inp = box.querySelector("input"), out = box.querySelector("output"), st = box.querySelector(".vz-status"), stb = st.querySelector("b");
    const g = 9.81, kap = 0.12, R = 3.2, roll = 5 / 7, OmC = Math.sqrt(roll * 2 * g * kap); // threshold, checked against the simulation
    let Om = 1, th = 0, x, z, vx, vz, held, lost, best = 0, trail = [], yaw = 0.6, drag = null, vis = true;
    const reset = () => { x = 0.35; z = 0.2; vx = vz = 0; held = 0; lost = 0; trail = []; };
    reset();
    inp.addEventListener("input", () => { Om = +inp.value; out.textContent = Om.toFixed(2) + " rad/s"; });
    box.querySelector("[data-r]").onclick = reset;
    cv.addEventListener("pointerdown", (e) => { drag = [e.clientX, yaw]; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener("pointermove", (e) => { if (drag) yaw = drag[1] + (e.clientX - drag[0]) * 0.01; });
    cv.addEventListener("pointerup", () => (drag = null));

    let W, H;
    const size = () => { const r = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); };
    new ResizeObserver(size).observe(cv); size();
    new IntersectionObserver((e) => (vis = e[0].isIntersecting)).observe(box);
    const col = (n) => getComputedStyle(box).getPropertyValue(n).trim();
    const height = (X, Z, t) => { const c = Math.cos(t), s = Math.sin(t); const u = X * c + Z * s, v = -X * s + Z * c; return kap * (u * u - v * v); };
    function P(X, Z, Y, s) { const c = Math.cos(yaw), sn = Math.sin(yaw); const u = X * c - Z * sn, d = X * sn + Z * c; return [W / 2 + u * s, H * 0.5 + d * s * 0.42 - Y * s * 0.5, d]; }

    let last = performance.now();
    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05)); last = now;
      if (!vis) return;
      const h = 1 / 600, n = Math.round(dt / h);
      for (let i = 0; i < n; i++) {
        th += Om * h;
        const c = Math.cos(2 * th), s = Math.sin(2 * th), k = roll * 2 * g * kap;
        const ax = -k * (x * c + z * s) - 0.03 * vx, az = -k * (x * s - z * c) - 0.03 * vz;
        vx += ax * h; vz += az * h; x += vx * h; z += vz * h;
      }
      const r = Math.hypot(x, z);
      if (r > R) { lost += dt; st.classList.add("bad"); stb.textContent = `fell off after ${held.toFixed(1)} s`; if (lost > 1.2) reset(); }
      else { held += dt; best = Math.max(best, held); st.classList.remove("bad"); stb.textContent = `${held.toFixed(1)} s`; }
      trail.push([x, z]); if (trail.length > 220) trail.shift();

      const ink = col("--ink"), acc = col("--accent"), mute = col("--muted");
      const s = Math.min(W / (2 * R + 1.4), H / 3.6);
      cx.clearRect(0, 0, W, H);
      // surface: polar mesh (rings + spokes), clipped to radius R
      cx.lineWidth = 1;
      for (let ring = 1; ring <= 8; ring++) {
        const rr = (R * ring) / 8; cx.beginPath();
        for (let a = 0; a <= 72; a++) { const t = (a / 72) * 6.283, X = rr * Math.cos(t), Z = rr * Math.sin(t); const p = P(X, Z, height(X, Z, th), s); a ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); }
        cx.strokeStyle = ink; cx.globalAlpha = ring === 8 ? 0.55 : 0.16; cx.stroke();
      }
      for (let a = 0; a < 24; a++) {
        const t = (a / 24) * 6.283; cx.beginPath();
        for (let q = 0; q <= 16; q++) { const rr = (R * q) / 16, X = rr * Math.cos(t), Z = rr * Math.sin(t); const p = P(X, Z, height(X, Z, th), s); q ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); }
        cx.globalAlpha = 0.16; cx.stroke();
      }
      cx.globalAlpha = 1;
      // trail
      cx.strokeStyle = acc; cx.lineWidth = 1.5; cx.beginPath();
      trail.forEach(([X, Z], i) => { const p = P(X, Z, height(X, Z, th) + 0.02, s); i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); });
      cx.globalAlpha = 0.5; cx.stroke(); cx.globalAlpha = 1;
      // ball
      const bh = r > R ? height(x, z, th) - (lost * 6) ** 2 * 0.2 : height(x, z, th);
      const b = P(x, z, bh + 0.12, s);
      cx.fillStyle = acc; cx.beginPath(); cx.arc(b[0], b[1], Math.max(6, s * 0.12), 0, 6.283); cx.fill();
      cx.fillStyle = mute; cx.font = "12px 'IBM Plex Mono', monospace";
      cx.fillText(`best ${best.toFixed(1)} s`, 14, 22);
      cx.fillText(`trap needs Ω > Ω꜀ ≈ ${OmC.toFixed(2)} rad/s`, 14, 40);
      cx.fillText("drag to turn the view", 14, H - 14);
    }
    requestAnimationFrame(frame);
  };
})();
