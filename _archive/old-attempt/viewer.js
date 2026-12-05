/* =========================================================
   3D viewers (Three.js, loaded lazily from cdnjs)
   - "rover":  procedural rover with a 5-DOF arm (explode / animate)
   - "saddle": live rotating-saddle (Paul-trap analog) simulation
   To show a real CAD model, export GLB and extend createViewer.
   ========================================================= */
(function () {
  let promise;
  window.loadViewer = function () {
    if (window.THREE) return Promise.resolve();
    if (promise) return promise;
    promise = new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";
      s.onload = res; s.onerror = () => { promise = null; rej(); };
      document.head.appendChild(s);
    });
    return promise;
  };

  function css(name) { return getComputedStyle(document.body).getPropertyValue(name).trim(); }

  window.createViewer = function (box, kind, modelUrl) {
    const $$ctrl = () => Array.from(box.querySelectorAll(".v-ctrl button"));
    const T = THREE;
    const canvas = document.createElement("canvas");
    box.insertBefore(canvas, box.firstChild);
    const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(42, 1, .1, 200);

    scene.add(new T.HemisphereLight(0xcfe8ff, 0x1a1f2b, .9));
    const key = new T.DirectionalLight(0xffffff, 1.1); key.position.set(5, 8, 4); scene.add(key);
    const rim = new T.PointLight(0x9d7bff, 1.2, 30); rim.position.set(-6, 3, -5); scene.add(rim);
    const rim2 = new T.PointLight(0x4cc9f0, 1, 30); rim2.position.set(6, 2, -4); scene.add(rim2);

    const mat = (c, m = .5, r = .4) => new T.MeshStandardMaterial({ color: c, metalness: m, roughness: r });
    const grid = new T.GridHelper(24, 48, 0x4cc9f0, 0x334055); grid.material.opacity = .35; grid.material.transparent = true; scene.add(grid);

    /* ---- orbit camera ---- */
    const o = { th: .8, ph: 1.12, r: kind === "rover" ? 7.5 : 11, tr: 0, tth: .8, tph: 1.12, tr0: 0, auto: true, tgt: new T.Vector3(0, kind === "rover" ? .6 : .3, 0) };
    o.tr = o.r; const def = { th: o.th, ph: o.ph, r: o.r };
    let drag = null;
    canvas.addEventListener("pointerdown", e => { drag = { x: e.clientX, y: e.clientY }; o.auto = false; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener("pointermove", e => { if (!drag) return; o.tth -= (e.clientX - drag.x) * .008; o.tph = Math.min(Math.max(o.tph - (e.clientY - drag.y) * .008, .15), 1.5); drag = { x: e.clientX, y: e.clientY }; });
    canvas.addEventListener("pointerup", () => drag = null);
    canvas.addEventListener("wheel", e => { e.preventDefault(); o.tr = Math.min(Math.max(o.tr * (1 + e.deltaY * .001), 3), 22); }, { passive: false });

    function resize() {
      const w = box.clientWidth, h = box.clientHeight;
      renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    const ro = new ResizeObserver(resize); ro.observe(box); resize();

    const ctrl = document.createElement("div"); ctrl.className = "v-ctrl"; box.appendChild(ctrl);
    function button(txt, fn, toggle) {
      const b = document.createElement("button"); b.textContent = txt;
      b.onclick = () => { if (toggle) b.classList.toggle("on"); fn(b.classList.contains("on")); };
      ctrl.appendChild(b); return b;
    }
    button("Reset view", () => { o.tth = def.th; o.tph = def.ph; o.tr = def.r; o.auto = true; });

    let update = () => { };

    /* ================== ROVER ================== */
    if (kind === "rover") {
      const rover = new T.Group(); scene.add(rover);
      const parts = []; // {obj, base, dir}
      const add = (obj, parent, dir) => { parent.add(obj); parts.push({ obj, base: obj.position.clone(), dir: new T.Vector3(...dir) }); return obj; };

      const chassis = add(new T.Mesh(new T.BoxGeometry(2.2, .42, 1.3), mat(0xdfe6ef, .6, .35)), rover, [0, 1.2, 0]); chassis.position.y = .85;
      const deck = add(new T.Mesh(new T.BoxGeometry(1.9, .08, 1.0), mat(0x4cc9f0, .3, .5)), rover, [0, 2, 0]); deck.position.y = 1.1;
      // wheels + suspension arms
      const wheelGeo = new T.CylinderGeometry(.42, .42, .36, 28); wheelGeo.rotateX(Math.PI / 2);
      const treadGeo = new T.TorusGeometry(.42, .06, 8, 28);
      const wheels = [];
      [-.95, 0, .95].forEach(x => [-1, 1].forEach(s => {
        const g = new T.Group(); g.position.set(x, .45, s * .98);
        const w = new T.Mesh(wheelGeo, mat(0x20262f, .2, .7)); g.add(w);
        const t = new T.Mesh(treadGeo, mat(0x4cc9f0, .5, .4)); t.position.z = s * .19; g.add(t);
        const hub = new T.Mesh(new T.CylinderGeometry(.14, .14, .4, 12).rotateX(Math.PI / 2), mat(0xaab4c3, .9, .3)); g.add(hub);
        add(g, rover, [0, 0, s * 1.6]); wheels.push(w);
        const arm = new T.Mesh(new T.BoxGeometry(.1, .08, .62), mat(0x9aa7b8, .8, .3)); arm.position.set(x, .72, s * .68); arm.rotation.x = s * -.35;
        add(arm, rover, [0, .6, s * .8]);
      }));
      // mast + camera
      const mast = add(new T.Mesh(new T.CylinderGeometry(.04, .04, 1.2, 10), mat(0x9aa7b8, .8, .3)), rover, [0, 3, 0]); mast.position.set(-.8, 1.7, 0);
      const cam = add(new T.Mesh(new T.BoxGeometry(.34, .2, .22), mat(0x101418, .7, .3)), rover, [0, 3.6, 0]); cam.position.set(-.8, 2.35, 0);
      const lens = new T.Mesh(new T.CylinderGeometry(.06, .06, .06, 14).rotateZ(Math.PI / 2), mat(0x9d7bff, .2, .1)); lens.position.set(.18, 0, 0); cam.add(lens);
      // arm: base yaw -> shoulder -> elbow -> wrist pitch -> wrist roll -> gripper
      const A = new T.Group(); A.position.set(.75, 1.15, 0); rover.add(A);
      const base = new T.Mesh(new T.CylinderGeometry(.28, .32, .22, 24), mat(0x4cc9f0, .6, .3)); A.add(base);
      const yaw = new T.Group(); yaw.position.y = .11; A.add(yaw);
      const sh = new T.Group(); sh.position.y = .15; yaw.add(sh);
      const joint = (g) => { const m = new T.Mesh(new T.CylinderGeometry(.16, .16, .34, 20).rotateX(Math.PI / 2), mat(0xaab4c3, .9, .25)); g.add(m); };
      joint(sh);
      const l1 = new T.Mesh(new T.BoxGeometry(.18, 1.3, .22), mat(0xdfe6ef, .6, .35)); l1.position.y = .65; sh.add(l1);
      const el = new T.Group(); el.position.y = 1.3; sh.add(el); joint(el);
      const l2 = new T.Mesh(new T.BoxGeometry(.15, 1.1, .2), mat(0xdfe6ef, .6, .35)); l2.position.y = .55; el.add(l2);
      const wr = new T.Group(); wr.position.y = 1.1; el.add(wr); joint(wr);
      const roll = new T.Group(); roll.position.y = .15; wr.add(roll);
      const palm = new T.Mesh(new T.BoxGeometry(.3, .14, .22), mat(0x9d7bff, .5, .3)); roll.add(palm);
      const fingers = [-1, 1].map(s => { const f = new T.Mesh(new T.BoxGeometry(.05, .3, .1), mat(0xdfe6ef, .7, .3)); f.position.set(s * .12, .2, 0); roll.add(f); return f; });
      parts.push({ obj: A, base: A.position.clone(), dir: new T.Vector3(1.2, 2.2, 0) });

      let explode = 0, explodeT = 0, play = true;
      button("Explode", on => explodeT = on ? 1 : 0, true);
      button("Animate arm", on => play = on, true).classList.add("on");
      let t = 0;
      update = (dt) => {
        if (play) t += dt;
        explode += (explodeT - explode) * Math.min(dt * 5, 1);
        parts.forEach(p => p.obj.position.copy(p.base).addScaledVector(p.dir, explode * 1.1));
        rover.rotation.y = 0;
        yaw.rotation.y = Math.sin(t * .6) * .9;
        sh.rotation.z = -.5 + Math.sin(t * .8) * .35;
        el.rotation.z = -1.1 + Math.sin(t * 1.1 + 1) * .5;
        wr.rotation.z = -.5 + Math.sin(t * 1.6) * .4;
        roll.rotation.y = t * 1.2;
        const g = .06 + (Math.sin(t * 2.2) * .5 + .5) * .08;
        fingers[0].position.x = -.1 - g; fingers[1].position.x = .1 + g;
        wheels.forEach(w => w.rotation.z -= dt * (play ? 1.4 : 0));
      };

      /* Real CAD: if a .glb is provided (and loads), it replaces the stylised rover. */
      if (modelUrl) {
        const ldr = document.createElement("script");
        ldr.src = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/examples/js/loaders/GLTFLoader.js";
        ldr.onload = () => new T.GLTFLoader().load(modelUrl, gltf => {
          const m = gltf.scene, bb = new T.Box3().setFromObject(m), size = bb.getSize(new T.Vector3()), ctr = bb.getCenter(new T.Vector3());
          const k = 4.2 / Math.max(size.x, size.y, size.z);
          m.scale.setScalar(k); m.position.sub(ctr.multiplyScalar(k)); m.position.y += size.y * k / 2;
          scene.remove(rover); scene.add(m); update = () => { };
          o.tgt.set(0, size.y * k / 2, 0);
          $$ctrl().forEach(b => { if (/Explode|Animate/.test(b.textContent)) b.remove(); });
          const bd = box.querySelector(".v-badge"); if (bd) bd.textContent = "CAD model";
        }, undefined, () => { /* model missing: keep stylised rover */ });
        document.head.appendChild(ldr);
      }
    }

    /* ================== SADDLE TRAP ================== */
    if (kind === "saddle") {
      const k = .12, g = 9.8;
      const geo = new T.PlaneGeometry(9, 9, 56, 56); geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) { const x = pos.getX(i), z = pos.getZ(i); pos.setY(i, k * (x * x - z * z)); }
      geo.computeVertexNormals();
      const surf = new T.Mesh(geo, new T.MeshStandardMaterial({ color: 0x1d2b4a, metalness: .4, roughness: .45, side: T.DoubleSide, transparent: true, opacity: .88 }));
      const wire = new T.Mesh(geo, new T.MeshBasicMaterial({ color: 0x4cc9f0, wireframe: true, transparent: true, opacity: .35 }));
      const sg = new T.Group(); sg.add(surf, wire); scene.add(sg);
      const ball = new T.Mesh(new T.SphereGeometry(.2, 28, 28), mat(0xff7ab8, .7, .2)); scene.add(ball);
      const trail = []; const tl = new T.Line(new T.BufferGeometry(), new T.LineBasicMaterial({ color: 0xff7ab8, transparent: true, opacity: .6 })); scene.add(tl);

      let om = 4, theta = 0, bx = .6, bz = .3, vx = 0, vz = 0, held = 0, best = 0, state = "trapped", lostFor = 0;
      const sl = document.createElement("div"); sl.className = "v-slider";
      sl.innerHTML = `<span>ω</span><input type="range" min="0.5" max="9" step="0.1" value="${om}"><span class="v-readout" id="vOm">4.0 rad/s</span>`;
      ctrl.appendChild(sl);
      const inp = sl.querySelector("input"), vOm = sl.querySelector("#vOm");
      inp.oninput = () => { om = +inp.value; vOm.textContent = om.toFixed(1) + " rad/s"; };
      const ro2 = document.createElement("div"); ro2.className = "v-slider v-readout"; ro2.innerHTML = `trapped <b id="vT">0.0</b> s`; ctrl.appendChild(ro2);
      const vT = ro2.querySelector("#vT");
      button("Re-drop ball", () => reset());
      function reset() { bx = .6; bz = .3; vx = vz = 0; held = 0; trail.length = 0; ro2.classList.remove("bad"); }

      update = (dt) => {
        const h = 1 / 240, n = Math.max(1, Math.round(dt / h));
        for (let s = 0; s < n; s++) {
          theta += om * h;
          const c = Math.cos(2 * theta), sn = Math.sin(2 * theta);
          const ax = -g * 2 * k * (bx * c + bz * sn) - .02 * vx;
          const az = -g * 2 * k * (bx * sn - bz * c) - .02 * vz;
          vx += ax * h; vz += az * h; bx += vx * h; bz += vz * h;
        }
        held += dt;
        const r = Math.hypot(bx, bz);
        if (r > 4.3) { ro2.classList.add("bad"); lostFor += dt; if (lostFor > 1.4) { reset(); lostFor = 0; } }
        else { lostFor = 0; ro2.classList.remove("bad"); }
        best = Math.max(best, held);
        vT.textContent = held.toFixed(1);
        sg.rotation.y = -theta;
        const hy = k * (bx * bx * Math.cos(2 * theta) + 2 * bx * bz * Math.sin(2 * theta) - bz * bz * Math.cos(2 * theta));
        ball.position.set(bx, hy + .22, bz);
        trail.push(ball.position.clone()); if (trail.length > 160) trail.shift();
        tl.geometry.setFromPoints(trail);
      };
      box.querySelector(".v-badge").textContent = "Live simulation";
    }

    /* ---- loop ---- */
    let raf = 0, last = performance.now(), visible = true;
    const vis = new IntersectionObserver(e => visible = e[0].isIntersecting); vis.observe(box);
    function loop(now) {
      raf = requestAnimationFrame(loop);
      if (!visible) { last = now; return; }
      const dt = Math.min((now - last) / 1000, .05); last = now;
      if (o.auto) o.tth += dt * .15;
      o.th += (o.tth - o.th) * .08; o.ph += (o.tph - o.ph) * .08; o.r += (o.tr - o.r) * .08;
      camera.position.set(
        o.tgt.x + o.r * Math.sin(o.ph) * Math.cos(o.th),
        o.tgt.y + o.r * Math.cos(o.ph),
        o.tgt.z + o.r * Math.sin(o.ph) * Math.sin(o.th));
      camera.lookAt(o.tgt);
      update(dt);
      renderer.render(scene, camera);
    }
    raf = requestAnimationFrame(loop);

    return {
      dispose() {
        cancelAnimationFrame(raf); ro.disconnect(); vis.disconnect(); renderer.dispose();
        scene.traverse(n => { if (n.geometry) n.geometry.dispose(); if (n.material) [].concat(n.material).forEach(m => m.dispose()); });
      }
    };
  };
})();
