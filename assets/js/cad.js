/* Rover CAD bay: scroll-driven exploded views of the real rover model, then free orbit.
   createCAD(stage, cfg, url) → { setProgress(chapterFloat), setFree(bool), select(i), setExplode(0..1) }
   cfg (content/rover/cad.json): files {key: path}, chapters [{ file, root, mode, axis, depth, keepWhole,
   isolate, spread, view, labels }]. Models are built by tools/cad/build.mjs. */
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (t) => Math.min(Math.max(t, 0), 1);

export async function createCAD(stage, cfg, url, onProgress) {
  const test = document.createElement("canvas");
  if (!(test.getContext("webgl2") || test.getContext("webgl"))) throw new Error("WebGL unavailable");

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.className = "cad-canvas";
  renderer.domElement.setAttribute("role", "img");
  renderer.domElement.setAttribute("aria-label", "3D model of the rover, exploded part by part");
  stage.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.75;
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(2, 4, 3); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9fdcff, 0.9); rim.position.set(-3, 2, -3); scene.add(rim);
  scene.add(new THREE.HemisphereLight(0xdfe8f2, 0x221a14, 0.35));
  const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 40);

  /* ---- load the model files (each sits at its true position in rover space) ---- */
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const groups = {};
  const keys = Object.keys(cfg.files);
  let loaded = 0;
  await Promise.all(keys.map(async (k) => {
    const g = await loader.loadAsync(url(cfg.files[k]), (e) => onProgress && e.total && onProgress((loaded + e.loaded / e.total) / keys.length));
    loaded++; onProgress && onProgress(loaded / keys.length);
    g.scene.visible = false; g.scene.updateMatrixWorld(true);
    groups[k] = g.scene; scene.add(g.scene);
  }));
  // ground grid under the rover
  const rb = new THREE.Box3().setFromObject(groups[keys[0]]);
  const grid = new THREE.GridHelper(4, 40, 0x2b6f8f, 0x15262f);
  grid.material.transparent = true; grid.material.opacity = 0.35;
  grid.position.set((rb.min.x + rb.max.x) / 2, rb.min.y - 0.002, (rb.min.z + rb.max.z) / 2); scene.add(grid);

  /* ---- chapters: parts, explode offsets, camera poses ---- */
  const findNode = (root, re) => { let hit = null; root.traverse((o) => { if (!hit && re.test(o.name)) hit = o; }); return hit; };
  // skip glTF wrapper chains: a node with no mesh and one child
  const unwrap = (o) => { while (!o.isMesh && o.children.length === 1 && o.children[0].children.length) o = o.children[0]; return o; };
  const kids = (o) => unwrap(o).children.filter((c) => { const b = new THREE.Box3().setFromObject(c); return !b.isEmpty(); });

  const chapters = cfg.chapters.map((ch) => {
    const group = groups[ch.file];
    const root = findNode(group, new RegExp(ch.root));
    if (!root) { console.warn("cad: root not found", ch.root); return null; }
    const whole = ch.keepWhole ? new RegExp(ch.keepWhole, "i") : null;
    let parts = ch.spin ? [] : kids(root);
    for (let d = 1; d < (ch.depth || 1); d++) parts = parts.flatMap((p) => (whole && whole.test(p.name)) || !kids(p).length || unwrap(p).isMesh ? [p] : kids(p));
    // optional fixed rotation for this view (degrees about x, y, z), applied only while the view is shown
    const q0 = root.quaternion.clone(), q1 = q0.clone();
    if (ch.rotate) { q1.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...ch.rotate.map(THREE.MathUtils.degToRad)))); root.quaternion.copy(q1); }
    group.updateMatrixWorld(true);
    const rbox = new THREE.Box3().setFromObject(root), rc = rbox.getCenter(new THREE.Vector3()), rsize = rbox.getSize(new THREE.Vector3());
    const R = rsize.length() / 2;
    const info = parts.map((o) => {
      const b = new THREE.Box3().setFromObject(o);
      return { o, c: b.getCenter(new THREE.Vector3()), base: o.position.clone() };
    });
    // world-space offsets
    if (ch.mode === "axial" || ch.mode === "hybrid") {
      const ax = new THREE.Vector3(...({ x: [1, 0, 0], y: [0, 1, 0], z: [0, 0, 1] }[ch.axis] || ch.axis));
      info.forEach((p) => (p.t = p.c.clone().sub(rc).dot(ax)));
      const sorted = [...info].sort((a, b) => a.t - b.t);
      let level = 0, prev = null; const tol = ch.tol || 0.002;
      sorted.forEach((p) => { if (prev !== null && p.t - prev > tol) level++; p.level = level; prev = p.t; });
      const mid = level / 2, gap = (ch.spread || 0.6) * Math.max(rsize.x, rsize.y, rsize.z) / Math.max(level, 1) * 1.6;
      info.forEach((p) => {
        p.w = ax.clone().multiplyScalar((p.level - mid) * gap);
        if (ch.mode === "hybrid") {   // plus a push away from the axis
          const d = p.c.clone().sub(rc); d.addScaledVector(ax, -d.dot(ax));
          const len = d.length(); if (len > R * 0.08) p.w.addScaledVector(d.divideScalar(len), R * (ch.radial || 0.4) * Math.min(len / R, 1));
        }
      });
    } else {
      info.forEach((p) => {
        const d = p.c.clone().sub(rc); const len = d.length();
        if (len < R * 0.05) d.set(0, 1, 0); else d.divideScalar(len);
        if (ch.flat) d.y = Math.max(d.y, 0);
        if (ch.lift) d.y += ch.lift;
        d.normalize();
        p.w = d.multiplyScalar(R * (ch.spread || 0.6) * (0.55 + 0.45 * Math.min(len / R, 1)));
      });
    }
    // per-part overrides: these parts move only along the given direction (in units of the assembly radius)
    //   "^Part": [x, y, z]                       move along a fixed world direction
    //   "^Part": { "away": "^Other", "by": 0.8 }  move straight away from another part (flat: ignore height)
    const centre = (re) => { const q = info.find((x) => new RegExp(re, "i").test(x.o.name)); return q ? q.c : rc; };
    Object.entries(ch.move || {}).forEach(([re, d]) => info.filter((p) => new RegExp(re, "i").test(p.o.name)).forEach((p) => {
      if (Array.isArray(d)) { p.w = new THREE.Vector3(...d).multiplyScalar(R); return; }
      const v = p.c.clone().sub(centre(d.away)); if (d.flat !== false) v.y = 0;
      p.w = v.normalize().multiplyScalar(R * (d.by || 0.8));
    }));
    // convert to each part's parent space
    info.forEach((p) => {
      const inv = new THREE.Matrix4().copy(p.o.parent.matrixWorld).invert();
      const a = p.c.clone().applyMatrix4(inv), b = p.c.clone().add(p.w).applyMatrix4(inv);
      p.local = b.sub(a);
    });
    // camera: frame the exploded extent from the chapter's view direction
    const ebox = rbox.clone(); info.forEach((p) => { const b = new THREE.Box3().setFromObject(p.o); b.translate(p.w); ebox.union(b); });
    const ec = ebox.getCenter(new THREE.Vector3()), er = ebox.getSize(new THREE.Vector3()).length() / 2;
    const dir = new THREE.Vector3(...(ch.view || [1, 0.6, 1])).normalize();
    // isolate: hide siblings of the root up the tree inside this file
    const hide = [];
    if (ch.isolate) { let o = root; while (o.parent && o !== group) { o.parent.children.forEach((s) => s !== o && hide.push(s)); o = o.parent; } }
    // labels
    const labels = Object.entries(ch.labels || {}).map(([re, text]) => {
      const p = info.find((x) => new RegExp(re, "i").test(x.o.name)); if (!p) return null;
      let best = null, bd = Infinity; const t = new THREE.Vector3();
      p.o.traverse((m) => {
        if (!m.isMesh) return;
        const pos = m.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / 1500));
        for (let k = 0; k < pos.count; k += step) {
          t.fromBufferAttribute(pos, k).applyMatrix4(m.matrixWorld);
          const d = t.distanceToSquared(p.c); if (d < bd) { bd = d; best = t.clone(); }
        }
      });
      const anchor = (best || p.c.clone()).applyMatrix4(new THREE.Matrix4().copy(p.o.matrixWorld).invert());
      return { p, text, anchor };
    }).filter(Boolean);
    if (ch.rotate) { root.quaternion.copy(q0); group.updateMatrixWorld(true); }
    return { ...ch, group, root, info, hide, ec, er, dir, labels, q0, q1 };
  }).filter(Boolean);

  /* ---- labels overlay ---- */
  const labelsEl = stage.querySelector(".cad-labels");
  const labelPool = [];
  const labelEl = (i) => {
    if (!labelPool[i]) {
      const s = document.createElement("span"); s.className = "cad-label";
      s.innerHTML = '<i class="cl-dot"></i><i class="cl-line"></i><b class="cl-tag"></b>';
      labelsEl.append(s); labelPool[i] = s;
    }
    return labelPool[i];
  };

  /* ---- state ---- */
  let W = 1, H = 1, active = -1, explode = 0, free = false, dirty = true;
  const pose = (ch) => {
    const fov = THREE.MathUtils.degToRad(camera.fov), aspect = W / H;
    const fit = ch.er / Math.sin(Math.min(fov, 2 * Math.atan(Math.tan(fov / 2) * aspect)) / 2);
    return { target: ch.ec.clone(), pos: ch.ec.clone().addScaledVector(ch.dir, fit * (ch.zoom || 1)) };
  };
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enabled = false; controls.enableZoom = false; controls.enablePan = false;
  controls.enableDamping = true; controls.dampingFactor = 0.08;
  controls.addEventListener("change", () => (dirty = true));

  function show(i) {
    if (i === active) return;
    // reset the previous chapter's parts
    if (active >= 0) { const a = chapters[active]; a.info.forEach((p) => p.o.position.copy(p.base)); a.hide.forEach((o) => (o.visible = true)); a.root.quaternion.copy(a.q0); }
    for (const k in groups) groups[k].visible = false;
    const ch = chapters[i]; ch.group.visible = true; ch.hide.forEach((o) => (o.visible = false)); ch.root.quaternion.copy(ch.q1);
    grid.visible = ch.file === keys[0];
    active = i;
    labelPool.forEach((l) => l.classList.remove("on"));
  }
  function applyExplode(e) {
    const ch = chapters[active]; explode = e;
    ch.info.forEach((p) => p.o.position.copy(p.base).addScaledVector(p.local, e));
    dirty = true;
  }
  function setCamera(from, to, t) {
    camera.position.lerpVectors(from.pos, to.pos, t);
    controls.target.lerpVectors(from.target, to.target, t);
    camera.lookAt(controls.target); dirty = true;
  }

  /* scroll: x in [0, chapters.length]; inside a chapter: 0–.18 camera move, .18–.6 explode, hold, .86–1 close */
  function setProgress(x) {
    if (free) return;
    x = Math.min(Math.max(x, 0), chapters.length - 1e-4);
    const i = Math.floor(x), p = x - i;
    show(i);
    const to = pose(chapters[i]), from = i > 0 && chapters[i - 1].file === chapters[i].file ? pose(chapters[i - 1]) : to;
    if (chapters[i].spin) {
      const a = p * Math.PI * 2, off = to.pos.clone().sub(to.target).applyAxisAngle(new THREE.Vector3(0, 1, 0), a);
      setCamera(to, { target: to.target, pos: to.target.clone().add(off) }, 1); applyExplode(0); return;
    }
    setCamera(from, to, ease(clamp01(p / 0.18)));
    const last = i === chapters.length - 1;
    const e = ease(clamp01((p - 0.18) / 0.42)) * (last ? 1 : 1 - ease(clamp01((p - 0.86) / 0.14)));
    applyExplode(e);
  }
  function setFree(on, i) {
    free = on; controls.enabled = on;
    renderer.domElement.style.touchAction = on ? "none" : "";
    stage.classList.toggle("is-free", on);
    if (on && i !== undefined) select(i);
  }
  function select(i, e = 1) {
    show(i); const to = pose(chapters[i]); setCamera(to, to, 1); applyExplode(e); controls.update();
  }
  function zoom(f) { const off = camera.position.clone().sub(controls.target).multiplyScalar(f); camera.position.copy(controls.target).add(off); dirty = true; }

  const resize = () => { W = stage.clientWidth; H = stage.clientHeight; renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); dirty = true; };
  new ResizeObserver(resize).observe(stage); resize();
  let visible = true;
  new IntersectionObserver((e) => (visible = e[0].isIntersecting)).observe(stage);

  const v = new THREE.Vector3();
  (function frame() {
    requestAnimationFrame(frame);
    if (!visible) return;
    if (controls.enabled) controls.update();
    if (!dirty) return;
    dirty = false;
    renderer.render(scene, camera);
    const ch = chapters[active]; if (!ch) return;
    const showL = explode > 0.6;
    const pts = ch.labels.map((l, k) => {
      v.copy(l.anchor).applyMatrix4(l.p.o.matrixWorld).project(camera);
      return { k, l, x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H, ok: showL && v.z < 1 };
    });
    // tags go to the side away from the centre; stack them so they never overlap
    const cx = W / 2, gapY = 26;
    for (const side of [-1, 1]) {
      const g = pts.filter((q) => q.ok && (q.x < cx ? -1 : 1) === side).sort((a, b) => a.y - b.y);
      let last = -Infinity;
      g.forEach((q) => { q.ty = Math.max(q.y - 30, last + gapY); last = q.ty; q.side = side; });
    }
    pts.forEach((q) => {
      const el = labelEl(q.k); el.classList.toggle("on", q.ok);
      if (!q.ok) return;
      el.querySelector(".cl-tag").textContent = q.l.text;
      const dx = q.side * 40, dy = q.ty - q.y;
      el.style.transform = `translate(${q.x}px, ${q.y}px)`;
      el.classList.toggle("left", q.side < 0);
      const line = el.querySelector(".cl-line"), len = Math.hypot(dx, dy);
      line.style.width = `${len}px`; line.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
      el.querySelector(".cl-tag").style.transform = `translate(${dx}px, ${dy}px) translate(${q.side < 0 ? "-100%" : "0"}, -50%)`;
    });
    for (let k = ch.labels.length; k < labelPool.length; k++) labelPool[k].classList.remove("on");
  })();

  select(0, 0);
  return { setProgress, setFree, select, setExplode: applyExplode, zoom, count: chapters.length, get active() { return active; } };
}
