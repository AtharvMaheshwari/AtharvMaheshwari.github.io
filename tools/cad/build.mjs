/* Build web models of the rover from the SolidWorks GLB export.
   node --max-old-space-size=8000 build.mjs "<source.glb>"
   Writes models/rover/{rover,hub,arm}.glb: electrical parts removed, motors kept as plain grey
   shapes, meshes simplified, materials reduced to a small palette, meshopt-compressed. */
import { NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { weld, simplify, dedup, prune, quantize, meshopt, join, flatten } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
import fs from 'node:fs';

const SRC = process.argv[2];
const OUT = new URL('../../models/rover/', import.meta.url).pathname;
fs.mkdirSync(OUT, { recursive: true });

const base = (n) => n.split('/').pop().replace(/^Mirror/, '');
const REMOVE = /(^|\b)PCB\.step|imu_pcb|limit_?s?witch|limits_witch|SLIP RING/i;          // electronics: dropped
const MOTOR = /^5303-2402-0071\.step$|ig36motor|^TT_motor|^motor-1$|^MG995(\.step)?$|^Brake v1/i; // kept as grey shapes

const PALETTE = {
  aluminium: { c: [0.72, 0.74, 0.77, 1], m: 0.85, r: 0.4 },
  steel:     { c: [0.62, 0.64, 0.67, 1], m: 0.9,  r: 0.3 },
  brass:     { c: [0.78, 0.58, 0.25, 1], m: 0.9,  r: 0.35 },
  black:     { c: [0.035, 0.037, 0.04, 1], m: 0.2, r: 0.55 },
  red:       { c: [0.42, 0.025, 0.02, 1], m: 0.0,  r: 0.5 },
  plastic:   { c: [0.52, 0.54, 0.56, 1], m: 0.0,  r: 0.6 },
  motor:     { c: [0.30, 0.32, 0.34, 1], m: 0.3,  r: 0.7 },
};
function classify(mat) {
  const [r, g, b] = mat.getBaseColorFactor(); const metal = mat.getMetallicFactor();
  const lum = 0.3 * r + 0.59 * g + 0.11 * b, sat = Math.max(r, g, b) - Math.min(r, g, b);
  if (r > 0.4 && g < 0.3 && b < 0.3) return 'red';
  if (lum < 0.12) return 'black';
  if (metal > 0.5) { if (r - b > 0.25) return 'brass'; return /alumin|magnes/i.test(mat.getName()) ? 'aluminium' : 'steel'; }
  if (sat > 0.35 && b < 0.5 && r > 0.6 && g > 0.6) return 'brass';
  return 'plastic';
}

async function build(name, { keep, error }) {
  const io = new NodeIO().registerExtensions([EXTMeshoptCompression, KHRMeshQuantization]).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
  const doc = await io.read(SRC);
  const root = doc.getRoot(), scene = root.listScenes()[0];
  // palette materials
  const pal = Object.fromEntries(Object.entries(PALETTE).map(([k, v]) => [k, doc.createMaterial(k).setBaseColorFactor(v.c).setMetallicFactor(v.m).setRoughnessFactor(v.r)]));
  const find = (n, re) => { if (re.test(n.getName())) return n; for (const k of n.listChildren()) { const r = find(k, re); if (r) return r; } };
  // isolate the wanted subtree (world transform preserved), drop the rest and the camera node
  if (keep) {
    const target = find(scene.listChildren().find((n) => n.getName() === 'ver8.2'), keep);
    const m = target.getWorldMatrix(); target.getParentNode()?.removeChild(target);
    for (const n of scene.listChildren()) n.dispose();
    target.setMatrix(m); scene.addChild(target);
  } else {
    for (const n of scene.listChildren()) if (n.getName() !== 'ver8.2') n.dispose();
    const v = scene.listChildren()[0];
    for (const c of v.listChildren()) if (c.getName() === 'Linear_base_new' && !c.listChildren().some((x) => x.getMesh() || x.listChildren().length)) c.dispose();
  }
  // electronics out, motors grey, materials to palette
  const walk = (n, motor) => {
    const b = base(n.getName());
    if (REMOVE.test(b)) { n.traverse((x) => x.dispose()); return; }
    const isMotor = motor || MOTOR.test(b);
    const mesh = n.getMesh();
    if (mesh) for (const p of mesh.listPrimitives()) p.setMaterial(isMotor ? pal.motor : pal[classify(p.getMaterial() || pal.plastic)]);
    n.setName(b.replace(/-\d+$/, '').replace(/\.(step|stp|ipt)$/i, '').trim());
    if (isMotor) n.setExtras({ ...n.getExtras(), motor: true });
    for (const k of [...n.listChildren()]) walk(k, isMotor);
  };
  for (const n of scene.listChildren()) walk(n, false);
  for (const m of root.listMaterials()) if (!Object.values(pal).includes(m)) m.dispose();
  // motor meshes: much coarser
  await doc.transform(
    dedup(), prune(),
    weld(),
    simplify({ simplifier: MeshoptSimplifier, ratio: 0, error }),
    prune(), dedup(),
    quantize({ quantizePosition: 14, quantizeNormal: 8 }),
    meshopt({ encoder: MeshoptEncoder, level: 'high' }),
  );
  let tris = 0; for (const m of root.listMeshes()) for (const p of m.listPrimitives()) tris += (p.getIndices()?.getCount() || 0) / 3;
  await io.write(OUT + name + '.glb', doc);
  console.log(name, 'tris', Math.round(tris), 'size', (fs.statSync(OUT + name + '.glb').size / 1e6).toFixed(2), 'MB');
}
const only = process.argv[3];
const jobs = { rover: { error: 0.004 }, hub: { keep: /^wheel_hub_assembly2\.0$/, error: 0.0015 }, arm: { keep: /^new_arm_assem_1$/, error: 0.0015 } };
for (const [k, v] of Object.entries(jobs)) if (!only || only === k) await build(k, v);
