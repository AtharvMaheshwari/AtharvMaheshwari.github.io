/* =====================================================================
   figures.js: small schematic SVG figures (line drawings), keyed by
   project theme. They use currentColor + var(--accent) so they follow
   light/dark mode and the cooling accent. Schematic only, not data.
   ===================================================================== */
(function () {
  "use strict";
  const A = "var(--accent)";
  const F = {};

  /* Planar Nb–Al–Nb junction, top view + current arrows */
  F.chip = () => `
  <svg viewBox="0 0 320 200" role="img" aria-label="Schematic top view of a planar niobium–aluminium–niobium Josephson junction">
    <defs>
      <pattern id="hatchNb" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="currentColor" stroke-width="1" opacity=".35"/></pattern>
    </defs>
    <rect x="98" y="88" width="124" height="24" fill="${A}" opacity=".22"/>
    <rect x="98" y="88" width="124" height="24" fill="none" stroke="${A}" stroke-width="1.2"/>
    <path d="M24 40h128v32l-6 6v44l6 6v32H24z" fill="url(#hatchNb)" stroke="currentColor" stroke-width="1.4"/>
    <path d="M296 40H168v32l6 6v44l-6 6v32h128z" fill="url(#hatchNb)" stroke="currentColor" stroke-width="1.4"/>
    <g font-family="IBM Plex Mono, monospace" font-size="11" fill="currentColor">
      <text x="44" y="64">Nb</text><text x="262" y="64">Nb</text>
      <text x="148" y="140" fill="${A}">Al</text>
    </g>
    <g stroke="currentColor" stroke-width="1" opacity=".6">
      <path d="M152 30v-10M168 30v-10M152 25h16"/>
    </g>
    <text x="160" y="16" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="9" fill="currentColor" opacity=".7">gap</text>
    <path d="M6 100h12m0 0-4-3m4 3-4 3M302 100h12m0 0-4-3m4 3-4 3" stroke="${A}" stroke-width="1.4" fill="none"/>
    <text x="10" y="92" font-family="IBM Plex Mono, monospace" font-size="10" fill="${A}">I</text>
  </svg>`;

  /* Phonon dispersion: acoustic + optical branches along Γ–X–M–Γ */
  F.lattice = () => {
    const W = 320, H = 200, x0 = 34, x1 = 300, y0 = 172, y1 = 24;
    const seg = [0, 0.33, 0.62, 1];
    const pts = (f) => { let d = ""; for (let i = 0; i <= 120; i++) { const t = i / 120; const x = x0 + (x1 - x0) * t; const y = y0 - (y0 - y1) * f(t); d += (i ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); } return d; };
    const q = (t) => (t < seg[1] ? t / seg[1] : t < seg[2] ? 1 + (t - seg[1]) / (seg[2] - seg[1]) * 0.41 : 1.41 * (1 - (t - seg[2]) / (seg[3] - seg[2])));
    const ac1 = (t) => 0.48 * Math.sin(Math.min(q(t), 1.41) * Math.PI / 2.82) * 1.35;
    const ac2 = (t) => 0.3 * Math.sin(Math.min(q(t), 1.41) * Math.PI / 2.82) * 1.35;
    const op1 = (t) => 0.9 - 0.12 * Math.sin(q(t) * Math.PI / 2.82) ** 2;
    const op2 = (t) => 0.8 - 0.06 * Math.sin(q(t) * Math.PI / 2.82);
    return `
  <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Schematic phonon dispersion with acoustic and optical branches">
    <g stroke="currentColor" stroke-width="1" opacity=".35">
      ${seg.map((s) => `<line x1="${x0 + (x1 - x0) * s}" y1="${y1 - 6}" x2="${x0 + (x1 - x0) * s}" y2="${y0}"/>`).join("")}
    </g>
    <path d="M${x0} ${y1 - 6}V${y0}H${x1}" fill="none" stroke="currentColor" stroke-width="1.2"/>
    <path d="${pts(ac1)}" fill="none" stroke="currentColor" stroke-width="1.6"/>
    <path d="${pts(ac2)}" fill="none" stroke="currentColor" stroke-width="1.6" opacity=".65"/>
    <path d="${pts(op1)}" fill="none" stroke="${A}" stroke-width="1.8"/>
    <path d="${pts(op2)}" fill="none" stroke="${A}" stroke-width="1.6" opacity=".7"/>
    <g font-family="IBM Plex Mono, monospace" font-size="10" fill="currentColor" text-anchor="middle">
      ${["Γ", "X", "M", "Γ"].map((l, i) => `<text x="${x0 + (x1 - x0) * seg[i]}" y="${y0 + 16}">${l}</text>`).join("")}
      <text x="18" y="${(y0 + y1) / 2}">ω</text>
    </g>
  </svg>`;
  };

  /* Rotating saddle (hyperbolic paraboloid) wireframe + ball */
  F.saddle = () => {
    const P = (x, z) => { const y = 0.5 * (x * x - z * z); return [160 + x * 108 + z * 34, 104 + z * 34 - y * 58]; };
    let d = "";
    for (let i = -4; i <= 4; i++) { const u = i / 4; let s = "", t = ""; for (let j = -20; j <= 20; j++) { const v = j / 20; const p = P(u, v), r = P(v, u); s += (j === -20 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1); t += (j === -20 ? "M" : "L") + r[0].toFixed(1) + " " + r[1].toFixed(1); } d += s + t; }
    const c = P(0.02, -0.04);
    return `
  <svg viewBox="0 0 320 200" role="img" aria-label="Schematic rotating saddle surface with a ball near its centre">
    <path d="${d}" fill="none" stroke="currentColor" stroke-width=".9" opacity=".55"/>
    <ellipse cx="160" cy="180" rx="74" ry="9" fill="none" stroke="${A}" stroke-width="1.2" stroke-dasharray="3 4"/>
    <path d="M226 176l8 3-7 4" fill="none" stroke="${A}" stroke-width="1.2"/>
    <text x="240" y="186" font-family="IBM Plex Mono, monospace" font-size="11" fill="${A}">Ω</text>
    <circle cx="${c[0]}" cy="${c[1] - 7}" r="7" fill="${A}"/>
  </svg>`;
  };

  /* Honeycomb with two sublattices */
  F.honeycomb = () => {
    const a = 22, out = [], sites = [];
    for (let r = -1; r < 7; r++) for (let q = -1; q < 10; q++) {
      const cx = 20 + q * a * Math.sqrt(3) + (r % 2 ? a * Math.sqrt(3) / 2 : 0), cy = 10 + r * a * 1.5;
      let p = ""; for (let k = 0; k < 6; k++) { const an = Math.PI / 3 * k + Math.PI / 6; const x = cx + a * Math.cos(an), y = cy + a * Math.sin(an); p += (k ? "L" : "M") + x.toFixed(1) + " " + y.toFixed(1); sites.push([x, y, k % 2 === 1]); }
      out.push(p + "Z");
    }
    return `
  <svg viewBox="0 0 320 200" role="img" aria-label="Honeycomb lattice with its two sublattices">
    <path d="${out.join("")}" fill="none" stroke="currentColor" stroke-width="1" opacity=".45"/>
    ${[...new Map(sites.map((s) => [Math.round(s[0]) + ',' + Math.round(s[1]), s])).values()].filter((s) => s[0] > -5 && s[0] < 325 && s[1] > -5 && s[1] < 205).map((s) => `<circle cx="${s[0].toFixed(1)}" cy="${s[1].toFixed(1)}" r="3.2" fill="${s[2] ? A : "currentColor"}"/>`).join("")}
  </svg>`;
  };

  /* Schematic H–R diagram */
  F.nightsky = () => {
    let s = "", seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 90; i++) { const t = rnd(); const x = 40 + t * 250, y = 30 + t * 140 + (rnd() - 0.5) * 16; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + (1 - t) * 2.2).toFixed(1)}" fill="${t < 0.35 ? A : "currentColor"}" opacity="${(0.45 + 0.5 * rnd()).toFixed(2)}"/>`; }
    for (let i = 0; i < 18; i++) { const x = 200 + rnd() * 70, y = 44 + rnd() * 40; s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" fill="currentColor" opacity=".7"/>`; }
    return `
  <svg viewBox="0 0 320 200" role="img" aria-label="Schematic Hertzsprung–Russell diagram with a main sequence and giant branch">
    <path d="M30 14V180H306" fill="none" stroke="currentColor" stroke-width="1.2"/>
    ${s}
    <g font-family="IBM Plex Mono, monospace" font-size="10" fill="currentColor"><text x="244" y="194">T ←</text><text x="12" y="44">L</text></g>
  </svg>`;
  };

  /* default: a quiet grid with a signal trace */
  F.default = () => {
    let d = ""; for (let i = 0; i <= 140; i++) { const x = 20 + i * 2; const t = i / 140; const y = 100 - 46 * Math.sin(t * 14) * Math.exp(-t * 2.2); d += (i ? "L" : "M") + x + " " + y.toFixed(1); }
    return `
  <svg viewBox="0 0 320 200" role="img" aria-label="Decorative damped oscillation">
    <g stroke="currentColor" opacity=".15">${[40, 70, 100, 130, 160].map((y) => `<line x1="20" x2="300" y1="${y}" y2="${y}"/>`).join("")}</g>
    <path d="${d}" fill="none" stroke="${A}" stroke-width="1.6"/>
  </svg>`;
  };


  /* full-bleed background patterns for project heroes */
  F["chip-bg"] = () => `
  <svg width="100%" height="100%" aria-hidden="true">
    <defs><pattern id="traces" width="120" height="120" patternUnits="userSpaceOnUse">
      <g fill="none" stroke="currentColor" stroke-width="1" opacity=".22">
        <path d="M0 20h40l12 12h68M0 70h20l14-14h36l14 14h36M60 120V96l10-10V52M100 0v26l-8 8v30"/>
      </g>
      <g fill="currentColor" opacity=".35"><circle cx="40" cy="20" r="2.5"/><circle cx="70" cy="52" r="2.5"/><circle cx="92" cy="64" r="2.5"/><rect x="16" y="66" width="8" height="8"/></g>
    </pattern></defs>
    <rect width="100%" height="100%" fill="url(#traces)"/>
  </svg>`;
  F["lattice-bg"] = () => `
  <svg width="100%" height="100%" aria-hidden="true">
    <defs><pattern id="latt" width="44" height="44" patternUnits="userSpaceOnUse">
      <path d="M0 22h44M22 0v44" stroke="currentColor" stroke-width=".8" opacity=".18"/>
      <circle cx="22" cy="22" r="4" fill="currentColor" opacity=".22"/><circle cx="0" cy="0" r="2.2" fill="${A}" opacity=".4"/><circle cx="44" cy="0" r="2.2" fill="${A}" opacity=".4"/><circle cx="0" cy="44" r="2.2" fill="${A}" opacity=".4"/><circle cx="44" cy="44" r="2.2" fill="${A}" opacity=".4"/>
    </pattern></defs>
    <rect width="100%" height="100%" fill="url(#latt)"/>
  </svg>`;

  F["honeycomb-bg"] = () => `
  <svg width="100%" height="100%" aria-hidden="true">
    <defs><pattern id="hex" width="51.96" height="90" patternUnits="userSpaceOnUse">
      <path d="M25.98 0v15L0 30v30l25.98 15v15M25.98 15l25.98 15v30L25.98 75" fill="none" stroke="currentColor" stroke-width=".9" opacity=".22"/>
      <circle cx="25.98" cy="15" r="3" fill="${A}" opacity=".55"/><circle cx="0" cy="30" r="3" fill="currentColor" opacity=".3"/><circle cx="51.96" cy="30" r="3" fill="currentColor" opacity=".3"/>
      <circle cx="0" cy="60" r="3" fill="${A}" opacity=".55"/><circle cx="51.96" cy="60" r="3" fill="${A}" opacity=".55"/><circle cx="25.98" cy="75" r="3" fill="currentColor" opacity=".3"/>
    </pattern></defs>
    <rect width="100%" height="100%" fill="url(#hex)"/>
  </svg>`;

  F["blueprint-bg"] = () => `
  <svg width="100%" height="100%" aria-hidden="true">
    <defs><pattern id="bp-s" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="currentColor" stroke-width=".5" opacity=".18"/></pattern>
    <pattern id="bp-l" width="100" height="100" patternUnits="userSpaceOnUse"><rect width="100" height="100" fill="url(#bp-s)"/><path d="M100 0H0V100" fill="none" stroke="currentColor" stroke-width="1" opacity=".3"/></pattern></defs>
    <rect width="100%" height="100%" fill="url(#bp-l)"/>
    <svg x="78%" y="50%" overflow="visible"><g fill="none" stroke="currentColor" stroke-width="1.2" opacity=".45">
      <circle r="120"/><circle r="92" stroke-dasharray="6 5"/><circle r="40"/><circle r="8"/>
      ${Array.from({ length: 12 }, (_, k) => { const t = (k / 12) * 6.283; return `<circle cx="${(120 * Math.cos(t)).toFixed(1)}" cy="${(120 * Math.sin(t)).toFixed(1)}" r="9"/>`; }).join("")}
      <path d="M-160 0H160M0-160V160" stroke-dasharray="14 6 3 6"/>
    </g></svg>
  </svg>`;
  F["braille-bg"] = () => `
  <svg width="100%" height="100%" aria-hidden="true">
    <defs><pattern id="br-p" width="64" height="96" patternUnits="userSpaceOnUse">
      ${[[12, 12, 1], [12, 30, 0], [12, 48, 1], [12, 66, 0], [30, 12, 1], [30, 30, 1], [30, 48, 0], [30, 66, 1]].map(([x, y, on]) => `<circle cx="${x}" cy="${y}" r="${on ? 4 : 1.6}" fill="${on ? A : "currentColor"}" opacity="${on ? 0.28 : 0.16}"/>`).join("")}
    </pattern></defs>
    <rect width="100%" height="100%" fill="url(#br-p)"/>
  </svg>`;
  F.blueprint = () => {
    const N = 12, e = 5; let d = "";
    for (let k = 0; k <= 360; k++) { const t = (k / 360) * 6.283, r = 52 + 4.5 * Math.cos((N - 1) * t); d += (k ? "L" : "M") + (163 + r * Math.cos(t)).toFixed(1) + " " + (100 + r * Math.sin(t)).toFixed(1); }
    return `
  <svg viewBox="0 0 320 200" role="img" aria-label="Schematic cycloidal reducer: lobed disc inside a ring of pins">
    <circle cx="160" cy="100" r="80" fill="none" stroke="currentColor" stroke-width="1" opacity=".35"/>
    ${Array.from({ length: N }, (_, k) => { const t = (k / N) * 6.283; return `<circle cx="${(160 + 64 * Math.cos(t)).toFixed(1)}" cy="${(100 + 64 * Math.sin(t)).toFixed(1)}" r="6" fill="none" stroke="currentColor" stroke-width="1.3"/>`; }).join("")}
    <path d="${d}Z" fill="none" stroke="${A}" stroke-width="1.8"/>
    <circle cx="163" cy="100" r="13" fill="none" stroke="${A}" stroke-width="1.2"/><circle cx="160" cy="100" r="3" fill="currentColor"/>
    <path d="M40 100h40M240 100h40" stroke="currentColor" stroke-dasharray="8 4 2 4" opacity=".5"/>
  </svg>`;
  };
  F.braille = () => `
  <svg viewBox="0 0 320 200" role="img" aria-label="Three 8-dot Braille cells">
    ${[0, 1, 2].map((c) => [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0], [1, 1], [1, 2], [1, 3]].map(([i, j], k) => { const on = [[1, 0, 1, 0, 0, 1, 0, 0], [1, 1, 1, 0, 0, 0, 1, 0], [0, 1, 0, 1, 1, 1, 0, 1]][c][k]; return `<circle cx="${92 + c * 60 + i * 22}" cy="${52 + j * 26}" r="${on ? 8 : 3}" fill="${on ? A : "currentColor"}" opacity="${on ? 1 : 0.35}"/>`; }).join("")).join("")}
  </svg>`;

  F.arm = () => `
  <svg viewBox="0 0 320 200" role="img" aria-label="Line drawing of a robotic arm">
    <g fill="none" stroke="currentColor" stroke-width="1.6">
      <path d="M100 180h120M130 180v-14h60v14"/><circle cx="160" cy="150" r="14"/>
      <path d="M152 140l-30-62M168 140l-30-62"/><circle cx="128" cy="74" r="12" stroke="${A}"/>
      <path d="M138 66l80-24M140 80l80-24"/><circle cx="226" cy="48" r="9" stroke="${A}"/>
      <path d="M234 44l26 10M234 52l26 14"/>
    </g>
    <circle cx="160" cy="150" r="5" fill="${A}"/>
    <path d="M70 150a90 90 0 0 1 30-60" fill="none" stroke="${A}" stroke-dasharray="3 4"/>
  </svg>`;
  F.imu = () => `
  <svg viewBox="0 0 320 200" role="img" aria-label="Three rotation axes of an IMU">
    <g fill="none" stroke-width="1.6">
      <path d="M160 110V30M160 110l70 40M160 110l-70 40" stroke="currentColor"/>
      <ellipse cx="160" cy="44" rx="26" ry="8" stroke="${A}"/><path d="M184 41l4 4-6 2" stroke="${A}"/>
      <ellipse cx="214" cy="141" rx="8" ry="22" transform="rotate(-60 214 141)" stroke="${A}"/>
      <ellipse cx="106" cy="141" rx="8" ry="22" transform="rotate(60 106 141)" stroke="${A}"/>
      <rect x="146" y="96" width="28" height="28" rx="3" stroke="currentColor" fill="none"/>
    </g>
    <g font-family="IBM Plex Mono, monospace" font-size="11" fill="currentColor"><text x="166" y="28">z</text><text x="236" y="160">x</text><text x="78" y="160">y</text></g>
  </svg>`;

  window.Figures = { get: (theme) => (F[theme] || F.default)() };
})();
