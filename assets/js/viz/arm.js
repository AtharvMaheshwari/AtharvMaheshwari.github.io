/* Robotic arm on its project page: the real arm CAD (models/rover/arm.glb) with a chooser,
   an explode slider and drag to rotate. Reuses assets/js/cad.js and models/rover/cad.json. */
(function () {
  window.Viz = window.Viz || {};
  window.Viz.arm = async function (box) {
    const { url, esc } = window.Site;
    const all = await fetch(url("models/rover/cad.json")).then((r) => r.json());
    const cfg = { files: { arm: all.files.arm }, chapters: all.chapters.filter((c) => c.file === "arm") };
    box.innerHTML = `
      <div class="vz-stage arm-stage"><div class="cad-labels" aria-hidden="true"></div><p class="viz-loading mono arm-wait">Loading 3D…</p></div>
      <div class="vz-ctrl">
        <label>View <select aria-label="Part of the arm">${cfg.chapters.map((c, i) => `<option value="${i}">${esc(c.title)}</option>`).join("")}</select></label>
        <label>Explode <input type="range" min="0" max="1" step="0.01" value="0.6" aria-label="Explode"></label>
        <span class="vz-status">Drag to rotate</span>
      </div>
      <p class="arm-cap">${esc(cfg.chapters[0].caption)}</p>`;
    const stage = box.querySelector(".arm-stage"), sel = box.querySelector("select"), inp = box.querySelector("input"), cap = box.querySelector(".arm-cap");
    let viewer = null;
    sel.addEventListener("change", () => { cap.textContent = cfg.chapters[+sel.value].caption; if (viewer) viewer.select(+sel.value, +inp.value); });
    inp.addEventListener("input", () => viewer && viewer.setExplode(+inp.value));
    try {
      const m = await import(url("assets/js/cad.js"));
      viewer = await m.createCAD(stage, cfg, url);
      stage.querySelector(".arm-wait").remove();
      viewer.setFree(true, 0); viewer.setExplode(+inp.value);
    } catch (e) {
      console.error(e);
      stage.querySelector(".arm-wait").textContent = "3D view unavailable on this device.";
    }
  };
})();
