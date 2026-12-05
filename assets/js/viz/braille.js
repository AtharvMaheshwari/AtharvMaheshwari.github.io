/* 8-dot Braille cell display: letters a–z, dot 7 marks a capital.
   Dots 1-2-3-7 run down the left column, 4-5-6-8 down the right. */
(function () {
  window.Viz = window.Viz || {};
  const BR = { a: "1", b: "12", c: "14", d: "145", e: "15", f: "124", g: "1245", h: "125", i: "24", j: "245", k: "13", l: "123", m: "134", n: "1345", o: "135", p: "1234", q: "12345", r: "1235", s: "234", t: "2345", u: "136", v: "1236", w: "2456", x: "1346", y: "13456", z: "1356" };
  const POS = { 1: [0, 0], 2: [0, 1], 3: [0, 2], 7: [0, 3], 4: [1, 0], 5: [1, 1], 6: [1, 2], 8: [1, 3] };
  window.Viz.braille = function (box) {
    const esc = window.Site.esc;
    box.innerHTML = `
      <div class="bz-wrap">
        <div class="bz-cells" aria-hidden="true"></div>
        <p class="bz-dots mono" aria-live="polite"></p>
      </div>
      <div class="vz-ctrl">
        <label>Text <input type="text" maxlength="12" value="Braillify" autocomplete="off" spellcheck="false" aria-label="Text to show in Braille"></label>
      </div>`;
    const inp = box.querySelector("input"), cells = box.querySelector(".bz-cells"), dots = box.querySelector(".bz-dots");
    const render = () => {
      const t = inp.value.slice(0, 12), desc = [];
      cells.innerHTML = [...t].map((ch) => {
        const low = ch.toLowerCase(), on = new Set((BR[low] || "").split("").filter(Boolean));
        if (BR[low] && ch !== low) on.add("7");
        desc.push(on.size ? [...on].sort().join("") : "–");
        return `<span class="bz-cell"><svg viewBox="0 0 40 64">${Object.entries(POS).map(([d, [c, r]]) => `<circle cx="${12 + c * 16}" cy="${10 + r * 15}" r="${on.has(d) ? 5.5 : 2.4}" class="${on.has(d) ? "up" : ""}"/>`).join("")}</svg><span class="mono">${esc(ch === " " ? "␣" : ch)}</span></span>`;
      }).join("");
      dots.textContent = t ? "dots: " + desc.join(" · ") : "";
    };
    inp.addEventListener("input", render); render();
  };
})();
