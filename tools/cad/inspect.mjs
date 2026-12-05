import { NodeIO } from '@gltf-transform/core';
import { getBounds } from '@gltf-transform/functions';
const io = new NodeIO();
const doc = await io.read(process.argv[2]);
const root = doc.getRoot();
const tris = (n) => { let t = 0; n.traverse((c) => { const m = c.getMesh(); if (m) for (const p of m.listPrimitives()) { const i = p.getIndices(); t += (i ? i.getCount() : p.getAttribute('POSITION').getCount()) / 3; } }); return t; };
const fmt = (b) => { const s = b.max.map((v, i) => (v - b.min[i]).toFixed(3)); const c = b.max.map((v, i) => ((v + b.min[i]) / 2).toFixed(3)); return `size[${s}] c[${c}]`; };
const want = process.argv[3]; const maxd = +process.argv[4] || 3;
function show(n, d) {
  let kids = n.listChildren();
  // skip single-child wrappers without mesh
  while (!n.getMesh() && kids.length === 1 && !kids[0].getMesh() && kids[0].listChildren().length) { n = kids[0]; kids = n.listChildren(); }
  const t = tris(n); if (!t) return;
  console.log('  '.repeat(d) + n.getName().slice(-60) + `  {${kids.length}} tris ${t} ` + fmt(getBounds(n)));
  if (d < maxd) for (const k of kids) show(k, d + 1);
}
const scene = root.listScenes()[0];
const find = (n) => { if (n.getName() === want) return n; for (const k of n.listChildren()) { const r = find(k); if (r) return r; } };
for (const n of scene.listChildren()) { const t = want ? find(n) : n; if (t) { show(t, 0); break; } }
