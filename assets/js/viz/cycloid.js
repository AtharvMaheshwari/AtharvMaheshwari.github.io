/* Cycloidal drive kinematics (exact disc profile).
   N ring pins on radius R (pin radius Rr), disc with N−1 lobes, eccentricity E.
   Disc profile (standard closed form):
     x = R cos t − Rr cos(t+ψ) − E cos(Nt),  y = −R sin t + Rr sin(t+ψ) + E sin(Nt)
     ψ = atan2( sin((1−N)t), R/(E N) − cos((1−N)t) )
   Eccentric at angle θ → disc centre E(cos θ, sin θ), disc rotation φ = −θ/(N−1).
   (Checked numerically: every pin stays in contact with the profile.) */
(function () {
  window.Viz = window.Viz || {};
  window.Viz.cycloid = function (box) {
    box.innerHTML = `
      <div class="vz-stage"><canvas role="img" aria-label="Animated cycloidal drive: a lobed disc rolling inside a ring of pins, with input and output angle readouts"></canvas></div>
      <div class="vz-ctrl">
        <label>Pins N <input type="range" min="6" max="24" step="1" value="12" aria-label="Number of ring pins"> <output>12</output></label>
        <label>Input speed <input type="range" min="0" max="3" step="0.05" value="1" aria-label="Input shaft speed"> <output>1.00</output></label>
        <span class="vz-status">ratio <b>11 : 1</b></span>
      </div>`;
    const cv = box.querySelector("canvas"), cx = cv.getContext("2d");
    const [inN, inS] = box.querySelectorAll("input"), [oN, oS] = box.querySelectorAll("output"), rb = box.querySelector(".vz-status b");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let N = 12, speed = still ? 0 : 1, th = 0.4, prof = [], W, H, vis = true;
    if (still) { inS.value = 0; oS.textContent = "0.00"; }
    const R = 1, Rr = 0.075;
    const E = () => Math.min(0.06, 0.55 / N);
    function build() {
      prof = []; const e = E();
      for (let i = 0; i <= 720; i++) { const t = (i / 720) * 2 * Math.PI; const psi = Math.atan2(Math.sin((1 - N) * t), R / (e * N) - Math.cos((1 - N) * t)); prof.push([R * Math.cos(t) - Rr * Math.cos(t + psi) - e * Math.cos(N * t), -R * Math.sin(t) + Rr * Math.sin(t + psi) + e * Math.sin(N * t)]); }
      rb.textContent = `${N - 1} : 1`;
    }
    inN.addEventListener("input", () => { N = +inN.value; oN.textContent = N; build(); });
    inS.addEventListener("input", () => { speed = +inS.value; oS.textContent = speed.toFixed(2); });
    build();
    const size = () => { const r = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; cx.setTransform(r, 0, 0, r, 0, 0); };
    new ResizeObserver(size).observe(cv); size();
    new IntersectionObserver((e) => (vis = e[0].isIntersecting)).observe(box);
    const col = (n) => getComputedStyle(box).getPropertyValue(n).trim();

    let last = performance.now();
    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05)); last = now;
      if (!vis) return;
      th += dt * speed * 2.2;
      const ink = col("--ink"), acc = col("--accent"), mute = col("--muted");
      const s = Math.min(W * 0.36, H * 0.4), ox = W * (W > 560 ? 0.38 : 0.5), oy = H * 0.5;
      const P = (x, y) => [ox + x * s, oy - y * s];
      const e = E(), phi = -th / (N - 1), dcx = e * Math.cos(th), dcy = e * Math.sin(th), c = Math.cos(phi), sn = Math.sin(phi);
      cx.clearRect(0, 0, W, H);
      // housing
      cx.strokeStyle = mute; cx.lineWidth = 1; cx.beginPath(); cx.arc(ox, oy, (R + Rr * 2.2) * s, 0, 6.283); cx.stroke();
      // ring pins
      cx.fillStyle = ink; cx.globalAlpha = 0.85;
      for (let k = 0; k < N; k++) { const a = (2 * Math.PI * k) / N, p = P(R * Math.cos(a), R * Math.sin(a)); cx.beginPath(); cx.arc(p[0], p[1], Rr * s, 0, 6.283); cx.fill(); }
      cx.globalAlpha = 1;
      // disc
      cx.beginPath();
      prof.forEach(([x, y], i) => { const X = dcx + x * c - y * sn, Y = dcy + x * sn + y * c, p = P(X, Y); i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); });
      cx.closePath(); cx.fillStyle = acc; cx.globalAlpha = 0.16; cx.fill(); cx.globalAlpha = 1; cx.strokeStyle = acc; cx.lineWidth = 2; cx.stroke();
      // disc output holes (move with disc rotation) + output pins (fixed to output, rotate with φ about centre)
      for (let k = 0; k < 6; k++) {
        const a = phi + (k * Math.PI) / 3, rr = 0.5;
        const hp = P(dcx + rr * Math.cos(a), dcy + rr * Math.sin(a)); cx.strokeStyle = acc; cx.lineWidth = 1.2; cx.beginPath(); cx.arc(hp[0], hp[1], (0.11 + e) * s, 0, 6.283); cx.stroke();
        const op = P(rr * Math.cos(a), rr * Math.sin(a)); cx.fillStyle = ink; cx.beginPath(); cx.arc(op[0], op[1], 0.11 * s, 0, 6.283); cx.fill();
      }
      // eccentric input
      const cp = P(dcx, dcy), o = P(0, 0);
      cx.strokeStyle = ink; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(cp[0], cp[1], 0.18 * s, 0, 6.283); cx.stroke();
      cx.beginPath(); cx.moveTo(o[0], o[1]); cx.lineTo(o[0] + Math.cos(th) * 0.32 * s, o[1] - Math.sin(th) * 0.32 * s); cx.stroke();
      cx.fillStyle = ink; cx.beginPath(); cx.arc(o[0], o[1], 3, 0, 6.283); cx.fill();
      // readouts
      const fmt = (a) => (((a * 180) / Math.PI) % 360 + 360) % 360;
      cx.font = "12px 'IBM Plex Mono', monospace"; cx.fillStyle = mute;
      const tx = W > 560 ? W * 0.72 : 14, ty = W > 560 ? H * 0.38 : 22;
      cx.fillText(`input  θ = ${fmt(th).toFixed(0).padStart(3)}°`, tx, ty);
      cx.fillStyle = acc; cx.fillText(`output φ = ${fmt(phi).toFixed(1).padStart(5)}°`, tx, ty + 20);
      cx.fillStyle = mute; cx.fillText(`${N} pins · ${N - 1} lobes`, tx, ty + 40);
    }
    requestAnimationFrame(frame);
  };
})();
