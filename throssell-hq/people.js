// Eight small faceted figures for the yard (copied from the round 5 test page, ids only). Units: metres, y up (same as model.js).
// makePerson(spec) returns a THREE.Group standing on y = 0, facing +z, with
//   group.userData.tick(t, walking, speed = 1)   speed = ground speed in m/s, so the feet match the ground
//   group.userData.spec, group.userData.topY
// No outside files. Each body part is one merged mesh, so the whole family is cheap to draw.
// Facing +z, a figure's own LEFT is +x and its RIGHT is -x.
import * as THREE from 'three';

const HAIR = { nearBlack: '#261B14', dark: '#231C18', darkBrown: '#2E231C', greyingBrown: '#352920', lightBrown: '#8E6E4C', blond: '#E3C987', black: '#0F0E0E' };

// ROUND 23 (12 Dec 2026, item 71): his picks from opening-rounds/people-r10/round23/picks.png applied: 1C, 3B, 4B, 5A, 6B, 7C, 7bC (row 2, the chin beard, not picked: see CHIN below). Option tables: picks.md there.
const V23 = 'PICKED';
const PK = {      // lengths in metres unless noted; mo* in head units U (p8: U = 113mm); fat = baby size factor; bulk = p7 muscle factor
  A: { moDrop: 0.012, moW: 20, moSlope: 0.009, colY: 0.840, colK: 1.44, teeK: 1.015, slv: 0.02, p1Hem: 0.02, p1Loose: 1.03, gl: 'A', chin: 0.015, bHair: 0.36, fat: 1.08, p5Hem: 0.015, p6Hem: 0.015, p7Hem: -0.02, bulk: 0.95 },
  B: { moDrop: 0.022, moW: 22, moSlope: 0.022, colY: 0.837, colK: 1.55, teeK: 1.03, slv: 0.03, p1Hem: 0.03, p1Loose: 1.06, gl: 'B', chin: 0.03, bHair: 0.42, fat: 1.15, p5Hem: 0.025, p6Hem: 0.025, p7Hem: -0.03, bulk: 0.90 },
  PICKED: { moDrop: 0.032, moW: 24, moSlope: 0.035, colY: 0.837, colK: 1.55, teeK: 1.03, slv: 0.03, p1Hem: 0.03, p1Loose: 1.06, gl: 'B', chin: 0, bHair: 0.36, fat: 1.15, p5Hem: 0.04, p6Hem: 0.04, p7Hem: -0.045, bulk: 0.85 },      // his picks
  C: { moDrop: 0.032, moW: 24, moSlope: 0.035, colY: 0.833, colK: 1.68, teeK: 1.05, slv: 0.045, p1Hem: 0.045, p1Loose: 1.09, gl: 'C', chin: 0.045, bHair: 0.48, fat: 1.22, p5Hem: 0.04, p6Hem: 0.04, p7Hem: -0.045, bulk: 0.85 },
}[V23];
const L1m = (h) => h * 0.245;
const CHIN = 'B';      // round 23b: his pick B
const W25 = 1.26, X25 = 1.03, VT25 = 0.3;      // body 1.26 x the shoulder, shoulder line only 3% past it, p6's V cut to 0.3 under the tee
const V24 = 'B';      // round 25: his pick B (applied), squared up so the tee hides most of the V      // round 24 options (p6 in a white boxy oversized tee): null = not applied; 'A' | 'B' | 'C' = the options on round24/picks-tee.png
const BX = V24 ? { A: { w: 1.08, d: 1.18, sh: 1.5, sl: 0.5, k: 1.4, hem: 0.505 }, B: { w: 1.15, d: 1.3, sh: 1.86, sl: 0.78, k: 1.62, hem: 0.493 }, B25: { w: W25, d: 1.3, x2: X25, hemK: 1.0, sl: 0.78, k: 1.62, hem: 0.493 }, C: { w: 1.24, d: 1.4, sh: 2.2, sl: 0.95, k: 1.85, hem: 0.465 } }[V24 === 'B' ? 'B25' : V24] : null;      // w, d = body width and depth x the chest; sh = shoulder drop (x arm radius); sl = sleeve length (x upper arm); k = sleeve width (x arm); hem = height share      // p6's low chin join: null = none (round 22); 'A' | 'B' | 'C' = the options on round23/picks-chin.png
const CHJ = CHIN ? { A: { y0: -0.94, t: 0.03 }, B: { y0: -0.90, t: 0.038 }, C: { y0: -0.86, t: 0.046 } }[CHIN] : null;      // thigh length, to turn a hem change in metres into the hem number (1 = the knee)

export const FAMILY = [
  { id: 'p1', ft: "6'2", h: 1.880, build: 'skinny', skin: '#E8C3A4', hair: 'sidePart', hairCol: HAIR.greyingBrown, saltPepper: true, vt: 1,      /* round 22 (item 68): darker hair, greying (salt and pepper, most grey at the temples) */
    top: '#8A8B8D', collar: 'crew', crewHigh: true, teeK: PK.teeK, sleeveAdd: PK.slv, looseK: PK.p1Loose, glassesCord: PK.gl, shorts: '#2F3A29', mottle: ['#2F3A29', '#252E21', '#3D4834'],      /* round 22 (item 68): a plain mid-grey crew-neck tee; dark green shorts in low-poly patches of three greens */ hem: 0.62 + PK.p1Hem / L1m(1.880), feet: 'slides', shoeCol: '#1B1B1D', jaw: 0.92, lined: true },
  { id: 'p2', ft: "5'2", h: 1.575, build: 'stocky', skin: '#A47148', hair: 'long', hairCol: HAIR.dark,
    top: '#B5533C', dress: true, shorts: '#2E2E2E', feet: 'sandals', shoeCol: '#3A2A20', jaw: 0.98, fw: 1.05, woman: true, stride: 0.33, headTurn: 0.5 },
  { id: 'p3', ft: "6'1", h: 1.855, build: 'leanAthletic', vt: 1, skin: '#C4946C', hair: 'bigCurls', hairCol: HAIR.dark,
    top: '#17171A', collar: 'polo', smallCollar: true, sleeve: 'long', shorts: '#7A9CC4', hem: 0.8,      /* round 15 (his note): black long-sleeve polo; shorts a little longer and lighter */ feet: 'shoes', shoeCol: '#141416', jaw: 1.0, glasses: true },      // no-show socks: bare ankle into the shoe
  { id: 'p4', ft: "5'8", h: 1.727, build: 'athletic', skin: '#C99C74', hair: 'buzz', hairCol: HAIR.dark, cap: '#27365C',
    top: null, shorts: '#141414', hem: 1.07, wide: true, board: true,      /* round 22 (item 70): shorts built like p8's */ roundSh: true, feet: 'bare', tattoos: true, ratTail: true, beard: 'full', chain: true, earring: true, jaw: 1.02 },
  { id: 'p5', ft: "6'", h: 1.829, build: 'veryMuscular', vt: 1, skin: '#CFA27C', skinGuess: true, hair: 'sweptBack', hairCol: HAIR.nearBlack, beard: 'stubble',
    top: null, shorts: '#3F5A7A', hem: 0.55 + PK.p5Hem / L1m(1.829), feet: 'bare', jaw: 1.1, headTurn: 0 },      // round 11: no idle head turn at rest (round 10: smaller), so the hair behind the jaw shows the same on both sides
  { id: 'p6', ft: "5'7", h: 1.702, build: 'muscular', vt: V24 ? VT25 : 1, skin: '#BE8F68', skinGuess: true, hair: 'buzz', hairCol: HAIR.black,
    top: '#F1F0EC', collar: 'crew', boxy: BX || undefined, shorts: '#5C5C5C', hem: 0.6 + PK.p6Hem / L1m(1.702), feet: 'bare', beard: 'short', chin: PK.chin, jaw: 1.04,
    baby: { h: 0.87, side: -1, cheeks: true, bigEyes: true, fat: PK.fat, hair: 'cap', capA: PK.bHair, hairCol: HAIR.dark, skin: '#CFA380', suit: '#E8C36A', nappy: '#F4F3EF' } },
  { id: 'p7', ft: "5'11", h: 1.803, build: 'muscular', vt: 1, skin: '#D8B08C', skinGuess: true, hair: 'short', sidePart: true, hairCol: HAIR.darkBrown,
    top: null, shorts: '#8A7F6C', hem: 0.95 + PK.p7Hem / L1m(1.803), bulk: PK.bulk, feet: 'bare', jaw: 1.06,
    baby: { h: 0.66, side: 1, headK: 1.32, fat: PK.fat, hair: 'wisp', hairCol: HAIR.blond, skin: '#EBCBB0', suit: '#9EC3D6', nappy: '#9EC3D6' } },
  { id: 'p8', ft: "6'", h: 1.829, build: 'lean', vt: 1, moV: true, skin: '#E0BC9A', skinGuess: true, hair: 'tightCurls', hairCol: HAIR.dark, beard: 'mo', mullet: true,
    top: '#F5F4F0', collar: 'crew', fitted: true, shorts: '#232427', hem: 1.05, wide: true, feet: 'bare', jaw: 0.95 },
];

// all as a share of height: sh = half width of the rib cage, d = half depth of the chest, arm / leg = limb radius
const BUILD = {
  skinny:       { sh: 0.092, d: 0.047, waist: 0.84, wd: 0.82, hip: 0.86, arm: 0.0195, leg: 0.036, neck: 0.46, trap: 0.50, pec: 0.05, delt: 1.0,  out: 0.07 },
  lean:         { sh: 0.100, d: 0.051, waist: 0.80, wd: 0.78, hip: 0.84, arm: 0.0235, leg: 0.040, neck: 0.50, trap: 0.52, pec: 0.10, delt: 1.08, out: 0.09 },
  normal:       { sh: 0.105, d: 0.057, waist: 0.88, wd: 0.90, hip: 0.90, arm: 0.0255, leg: 0.044, neck: 0.52, trap: 0.54, pec: 0.08, delt: 1.05, out: 0.09 },
  stocky:       { sh: 0.113, d: 0.079, waist: 1.08, wd: 1.08, hip: 1.17, arm: 0.0315, leg: 0.056, neck: 0.54, trap: 0.56, pec: 0.16, delt: 1.0,  out: 0.115 },
  leanAthletic: { sh: 0.110, d: 0.056, waist: 0.80, wd: 0.84, hip: 0.86, arm: 0.0272, leg: 0.045, neck: 0.56, trap: 0.55, pec: 0.1, delt: 1.10, out: 0.10 },      // round 15 (p3, his note): a little more muscular than normal, lean and athletic, tapered waist
  athletic:     { sh: 0.112, d: 0.055, waist: 0.79, wd: 0.82, chest: 1.3, hip: 0.84, arm: 0.0285, leg: 0.047, neck: 0.68, trap: 0.57, pec: 0.24, delt: 1.14, out: 0.12 },
  muscular:     { sh: 0.116, d: 0.064, waist: 0.76, wd: 0.80, hip: 0.84, arm: 0.0340, leg: 0.053, neck: 0.60, trap: 0.64, pec: 0.20, delt: 1.22, out: 0.15 },
  veryMuscular: { sh: 0.119, d: 0.062, waist: 0.73, wd: 0.80, hip: 0.82, arm: 0.0330, leg: 0.056, neck: 0.62, trap: 0.64, pec: 0.21, delt: 1.18, out: 0.15 },      // round 22 (item 69, p5): more athletic, less bodybuilder: shoulders, chest and arms about 15-20% less bulk (was sh 0.127, d 0.070, arm 0.0395, delt 1.26, trap 0.70, pec 0.25)
};

const TAU = Math.PI * 2, V3 = THREE.Vector3;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// One material for every flat-coloured part (colour is stored on the corners). Tattooed skin gets its own.
const VC = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true });
const WHITE = new THREE.Color('#ffffff');
// Paint laid flat on the skin's own faces (stubble): same look as VC, drawn just in front of the skin by the depth offset, so nothing is raised (round 8, 11 Dec 2026)
const VC_ON_SKIN = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
// The White look (10 Dec 2026, part 8a): people go grey like the rest of the model. Each colour keeps only its lightness, squeezed into the
// model's own range of light greys (#99 to #f7, as its roofs, frames and walls are), so dark hair still reads darker than skin, with no colour at all.
export const GREY = [0.60, 0.97];
export function greyOf(r, g, b) { return GREY[0] + (GREY[1] - GREY[0]) * (0.299 * r + 0.587 * g + 0.114 * b); }      // sRGB 0-1 in, sRGB 0-1 out

// ---------- geometry helpers ----------
// A tube built from rings. ring = { y, rx, rz, x, z, ty (tilt: front lower/higher), f(a) (extra front bulge) }.
// Angle a: 0 = +x, quarter turn = +z (the front). e < 1 makes the rings squarer. o.a0 turns the seam (where the picture's edges meet).
function loft(rings, n, o) {
  o = o || {}; const e = o.e === undefined ? 1 : o.e, uv = o.uv || [0, 0, 1, 1], a0 = o.a0 || 0, pos = [], uvs = [], idx = [], W = n + 1;
  let y0 = Infinity, y1 = -Infinity; for (const r of rings) { y0 = Math.min(y0, r.y); y1 = Math.max(y1, r.y); }
  const up = rings[rings.length - 1].y > rings[0].y, vOf = (r) => uv[1] + ((r.y - y0) / (y1 - y0 || 1)) * (uv[3] - uv[1]);
  for (const r of rings) for (let i = 0; i <= n; i++) {
    const a = i / n * TAU + a0, c = Math.cos(a), s = Math.sin(a), cx = Math.sign(c) * Math.abs(c) ** e, sz = Math.sign(s) * Math.abs(s) ** e, k = r.f ? r.f(a) : 1;
    pos.push((r.x || 0) + r.rx * cx, r.y + (r.ty || 0) * sz, (r.z || 0) + r.rz * sz * k);
    uvs.push(uv[0] + (1 - i / n) * (uv[2] - uv[0]), vOf(r));
  }
  for (let j = 0; j < rings.length - 1; j++) for (let i = 0; i < n; i++) {
    const a = j * W + i, b = a + 1, c = a + W, d = c + 1;
    if (up) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
  }
  [0, rings.length - 1].forEach((j) => {            // close both ends
    const r = rings[j], ci = pos.length / 3, top = (j === 0) !== up;
    pos.push(r.x || 0, r.y, r.z || 0); uvs.push((uv[0] + uv[2]) / 2, vOf(r));
    for (let i = 0; i < n; i++) { const a = j * W + i; if (top) idx.push(ci, a + 1, a); else idx.push(ci, a, a + 1); }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx);
  return g;
}
function poly(verts, faces) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(verts.flat(), 3)); g.setIndex(faces.flat()); return g; }
function ringAt(rings, y) {                          // the ring shape at any height in between (rings listed bottom to top)
  let i = 0; while (i < rings.length - 2 && y > rings[i + 1].y) i++;
  const a = rings[i], b = rings[i + 1], t = clamp((y - a.y) / (b.y - a.y), 0, 1), fa = a.f ? a.f(Math.PI / 2) : 1, fb = b.f ? b.f(Math.PI / 2) : 1;
  return { y, rx: lerp(a.rx, b.rx, t), rz: lerp(a.rz, b.rz, t), z: lerp(a.z || 0, b.z || 0, t), k: lerp(fa, fb, t) };
}
function cylUV(geo, y0, y1, uv) {                   // wrap a small part in the same picture as the tube under it
  const P = geo.attributes.position, U = geo.attributes.uv;
  for (let i = 0; i < P.count; i++) { let a = Math.atan2(P.getZ(i), P.getX(i)); if (a < 0) a += TAU;
    U.setXY(i, uv[0] + (1 - a / TAU) * (uv[2] - uv[0]), uv[1] + clamp((P.getY(i) - y0) / (y1 - y0), 0, 1) * (uv[3] - uv[1])); }
  return geo;
}
const segMatrix = (a, b) => new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), b.clone().sub(a).normalize()), new V3(1, 1, 1));

// Collects parts and joins them into one mesh per material. paint = a colour string, or a material.
function batcher(parent) {
  const lists = new Map();
  const api = {
    geos() { return [...lists.values()].flat().map((e) => e.g); },      // what has been added so far (used to lay a necklace on the skin)
    addM(geo, paint, m) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone(); if (m) g.applyMatrix4(m);
      const key = typeof paint === 'string' || paint.faceCol ? VC : paint.mat || paint; if (!lists.has(key)) lists.set(key, []);
      let vc = null; if (paint.faceCol) { const P = g.attributes.position, c3 = new V3(), cc = new THREE.Color(); vc = new Float32Array(P.count * 3);      // round 22: one colour per face, chosen from the face's centre (low-poly patches, no picture)
        for (let i = 0; i + 2 < P.count; i += 3) { c3.set(0, 0, 0); for (let k = 0; k < 3; k++) c3.x += P.getX(i + k) / 3, c3.y += P.getY(i + k) / 3, c3.z += P.getZ(i + k) / 3; cc.set(paint.faceCol(c3, i / 3));
          for (let k = 0; k < 3; k++) vc.set([cc.r, cc.g, cc.b], (i + k) * 3); } }
      lists.get(key).push({ g, vc, col: typeof paint === 'string' ? new THREE.Color(paint) : paint.mat ? new THREE.Color(paint.col) : WHITE }); return api;
    },
    add(geo, paint, p, r, s) {
      return api.addM(geo, paint, new THREE.Matrix4().compose(new V3(...(p || [0, 0, 0])), new THREE.Quaternion().setFromEuler(new THREE.Euler(...(r || [0, 0, 0]))), new V3(...(s || [1, 1, 1]))));
    },
    seg(a, b, r, paint, radial) { return api.addM(new THREE.CapsuleGeometry(r, a.distanceTo(b), 2, radial || 6), paint, segMatrix(a, b)); },
    flush() {
      for (const [mat, list] of lists) {
        let n = 0; for (const e of list) n += e.g.attributes.position.count;
        const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), uv = new Float32Array(n * 2); let o = 0;
        for (const e of list) { const P = e.g.attributes.position, U = e.g.attributes.uv; pos.set(P.array, o * 3); if (U) uv.set(U.array, o * 2);
          if (e.vc) col.set(e.vc, o * 3); else for (let i = 0; i < P.count; i++) { col[(o + i) * 3] = e.col.r; col[(o + i) * 3 + 1] = e.col.g; col[(o + i) * 3 + 2] = e.col.b; } o += P.count; e.g.dispose(); }
        const bg = new THREE.BufferGeometry();
        bg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); bg.setAttribute('color', new THREE.BufferAttribute(col, 3)); bg.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
        bg.computeVertexNormals(); parent.add(new THREE.Mesh(bg, mat));
      }
      lists.clear(); return parent;
    },
  };
  return api;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d), ico = (r, det) => new THREE.IcosahedronGeometry(r, det || 0);
// round 22 (item 68): a soft 3D pattern (about k waves a metre), -1..1, the same each time for the same seed
const blot = (p, k, seed) => (Math.sin(p.x * k * 1.7 + seed) * Math.cos(p.y * k * 1.1 - seed * 0.7) + Math.sin(p.z * k * 1.9 + p.x * k * 0.6 + seed * 1.3) * Math.cos(p.y * k * 0.8 + p.z * k * 0.5 + seed * 2.1)) / 2;
// mottled cloth: each face takes one of the given colours by the pattern at its centre, so the colours form a few large patches
const mottled = (cols, seed) => ({ faceCol: (c) => { const v = blot(c, 26, seed); return cols[v < -0.18 ? 1 : v > 0.22 ? 2 : 0]; } });

// ROUND 22 (11 Dec 2026): his picks applied (p4 shorts B, p4 throat tattoo C, p8 moustache B with a clearer mouth; see opening-rounds/people-r10/picks-2026-12-11/picks.md), and p1's new clothes and hair (STANDARD-people.md item 68)
// ---------- tattoos ----------
// One picture, cut into areas, placed from his own front photo (6 Dec 2026). The picture reads like the photo:
// his RIGHT side is on the left of each front area. u runs round the body, v runs up.
// R = his right limb, L = his left limb.
const RECT = { torso: [0, 0.5, 1, 1], upperR: [0, 0.25, 0.25, 0.5], foreR: [0.25, 0.25, 0.5, 0.5], upperL: [0.5, 0.25, 0.75, 0.5], foreL: [0.75, 0.25, 1, 0.5],
  neck: [0, 0, 0.5, 0.25], calfR: [0.5, 0, 0.75, 0.25], calfL: [0.75, 0, 1, 0.25] };
function tattooMaterial(skin) {
  const S = 2, c = document.createElement('canvas'); c.width = c.height = 512 * S; const g = c.getContext('2d'); g.scale(S, S);
  g.fillStyle = skin; g.fillRect(0, 0, 512, 512);
  const INK = 'rgba(20,24,30,.9)', DARK = 'rgba(24,28,34,.84)'; g.strokeStyle = INK; g.fillStyle = INK; g.lineCap = 'round'; g.lineJoin = 'round';
  const r = rng(11);
  const line = (pts, w) => { g.lineWidth = w || 1.5; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); };
  const curve = (x0, y0, cx, cy, x1, y1, w) => { g.lineWidth = w || 1.5; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); };
  const ring = (x, y, rad, w, sy) => { g.lineWidth = w || 1.5; g.beginPath(); g.ellipse(x, y, rad, rad * (sy || 1), 0, 0, TAU); g.stroke(); };
  const dot = (x, y, rad, sy) => { g.beginPath(); g.ellipse(x, y, rad, rad * (sy || 1), 0, 0, TAU); g.fill(); };
  const sun = (x, y, rad, rays, sy) => { sy = sy || 1; ring(x, y, rad * 0.46, rad * 0.16, sy); g.lineWidth = rad * 0.13;
    for (let i = 0; i < rays; i++) { const a = i / rays * TAU; g.beginPath(); g.moveTo(x + Math.cos(a) * rad * 0.68, y + Math.sin(a) * rad * 0.68 * sy); g.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad * sy); g.stroke(); } };
  const script = (x, y, w, lw) => { g.lineWidth = lw || 1.1; g.beginPath(); g.moveTo(x, y); let px = x, k = 0;      // a line of small handwriting
    while (px < x + w) { px += 1.8 + r() * 2.2; if (r() < 0.17) { px += 3; g.moveTo(px, y); } else g.lineTo(px, y + (k++ % 2 ? -1 : 1) * (1.2 + r() * 2)); } g.stroke(); };
  const loops = (x, y, len, amp, lw, step) => { g.lineWidth = lw; g.beginPath(); g.moveTo(x, y); step = step || amp * 0.8;       // joined-up cursive loops
    for (let px = x, k = 0; px < x + len; px += step, k++) { const a = amp * (k % 3 === 0 ? 1 : 0.55); g.bezierCurveTo(px + step * 1.25, y - a, px - step * 0.25, y - a, px + step, y + (k % 2 ? 1.5 : -1)); } g.stroke(); };
  const diamond = (x, y, w, h, lw) => { g.lineWidth = lw || 1.5; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x + w, y); g.lineTo(x, y + h); g.lineTo(x - w, y); g.closePath(); g.stroke(); };
  const blob = (x, y, w, h, cuts) => { g.save(); g.fillStyle = DARK; g.beginPath();                                     // a dark illustrated piece: a solid shape with skin showing through in lines
    for (let i = 0; i < 11; i++) { const a = i / 11 * TAU, rr = 0.8 + r() * 0.36, px = x + Math.cos(a) * w / 2 * rr, py = y + Math.sin(a) * h / 2 * rr; i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); g.fill();
    g.globalAlpha = 0.6; g.strokeStyle = skin; g.lineWidth = 1.3;
    for (let i = 0; i < (cuts === undefined ? 4 : cuts); i++) { const ax = x + (r() - 0.5) * w * 0.6, ay = y + (r() - 0.5) * h * 0.6; g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(ax + (r() - 0.5) * w * 0.5, ay + (r() - 0.5) * h * 0.5, ax + (r() - 0.5) * w * 0.6, ay + (r() - 0.5) * h * 0.6); g.stroke(); }
    g.restore(); };

  // TORSO: x 0-512 (front centre 384, back centre 128; his right side 256, his left side 512), y 0-256 (0 = base of neck, 69 = nipple line, about 172 = waistband)
  const F = 384, K = 0.85;
  g.strokeStyle = 'rgba(92,56,32,.30)';                                                           // muscle, drawn as soft shadow (not ink): under the chest, breastbone, stomach rows
  curve(F - 5, 72, F - 36, 84, F - 70, 64, 3.2); curve(F + 5, 72, F + 36, 84, F + 70, 64, 3.2); line([[F, 30], [F, 68]], 2.4); line([[F, 128], [F, 168]], 2);
  for (const y of [103, 131, 153]) { curve(F - 30, y - 2, F - 16, y + 2, F - 3, y, 2.2); curve(F + 3, y, F + 16, y + 2, F + 30, y - 2, 2.2); }
  curve(F - 36, 86, F - 42, 124, F - 30, 166, 2.2); curve(F + 36, 86, F + 42, 124, F + 30, 166, 2.2);
  g.fillStyle = 'rgba(120,70,52,.55)'; dot(F - 56, 69, 3, K); dot(F + 56, 69, 3, K); dot(F, 150, 2.2, 1.3);   // nipples, navel
  g.strokeStyle = INK; g.fillStyle = INK;
  // PICKS: the word at the top of the chest is gone      // round 18 (his note: a dark box under the beard): the solid throat band is drawn on the neck only (this second copy on the top of the chest stretched into a box)
  script(F - 44, 29, 31); script(F - 42, 34.5, 27);                                               // two small lines of script under his right collarbone
  for (const dx of [-7, 0, 7]) { const x = F - 44 + dx; line([[x, 39], [x, 60]], 1.7); diamond(x, 39, 1.6, 2.4, 1); diamond(x, 60, 1.6, 2.4, 1); diamond(x, 49.5, 1.8, 2.6, 1); }   // three tall thin bars, his right chest
  line([[F - 53, 44.5], [F - 35, 44.5]], 1); line([[F - 53, 54.5], [F - 35, 54.5]], 1);
  loops(F + 25, 49, 20, 6, 1.2, 4.5); loops(F + 30, 56, 13, 4, 1.1, 4); ring(F + 43, 56, 3, 1.1);  // small cursive piece, his left chest
  diamond(F, 91, 18, 19, 3.6); diamond(F, 91, 11.5, 12, 1.1);                                     // diamond frame, braided border, hollow centre
  g.save(); g.fillStyle = skin; for (let i = 0; i < 20; i++) { const t = (i + 0.5) / 5 % 1, q = i / 5 | 0, cs = [[0, -19], [18, 0], [0, 19], [-18, 0], [0, -19]], a = cs[q], b = cs[q + 1]; dot(F + lerp(a[0], b[0], t), 91 + lerp(a[1], b[1], t), 0.75); } g.restore();
  for (const p of [[0, -22.5], [0, 22.5], [-21.5, 0], [21.5, 0]]) diamond(F + p[0], 91 + p[1], 1.8, 2.2, 1.2);
  g.save(); g.font = '900 13px Rockwell, "Rockwell Extra Bold", "Roboto Slab", "Courier New", Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';   // COWBOY in slab capitals
  const tw = g.measureText('COWBOY').width; g.translate(F, 119); g.scale(64 / tw, 1.02); g.fillText('COWBOY', 0, 0); g.restore();
  ring(306, 140, 27, 1.5, 0.82); blob(300, 131, 20, 17, 3); blob(311, 148, 26, 18, 3); dot(294, 167, 2.4); dot(303, 171, 1.8); dot(287, 160, 1.6);   // oval illustrated piece, his right lower ribs
  g.save(); g.fillStyle = DARK; g.fillRect(391, 152, 42, 36); g.globalAlpha = 0.3; g.strokeStyle = skin; for (let i = 0; i < 9; i++) line([[392 + r() * 6, 155 + i * 3.4], [432 - r() * 8, 155 + i * 3.4]], 0.8); g.restore();   // solid dark block under the navel
  g.save(); g.translate(484, 74); g.rotate(2.12); g.lineWidth = 2.3; g.beginPath(); g.moveTo(0, 0); for (let px = 0, k = 0; px < 80; px += 15, k++) { const a = -(k % 2 ? 15 : 24); g.bezierCurveTo(px + 26, a, px - 10, a, px + 15, 0); } g.stroke(); g.restore();                                                                    // large flowing script down his left side
  curve(496, 70, 462, 96, 458, 128, 2.2); curve(458, 128, 444, 150, 440, 168, 2.2); curve(486, 150, 466, 158, 458, 172, 1.8);
  const Bk = 128;                                                                                 // THE BACK (from his back photo, 6 Dec 2026)
  g.strokeStyle = 'rgba(92,56,32,.15)'; line([[Bk, 30], [Bk, 168]], 2.6); curve(Bk - 14, 30, Bk - 44, 50, Bk - 30, 84, 2.6); curve(Bk + 14, 30, Bk + 44, 50, Bk + 30, 84, 2.6);   // spine and shoulder blades, as soft shadow
  curve(Bk - 78, 70, Bk - 50, 110, Bk - 44, 160, 2.2); curve(Bk + 78, 70, Bk + 50, 110, Bk + 44, 160, 2.2); g.strokeStyle = INK;
  g.save(); g.lineCap = 'butt'; g.fillStyle = skin; g.beginPath(); g.ellipse(Bk, 53, 22, 22 * K, 0, 0, TAU); g.fill(); g.fillStyle = INK;          // labyrinth between the shoulder blades: rings with breaks, a flower in the middle
  for (let k = 0; k < 8; k++) { const rad = 4.6 + k * 2.3, gaps = [Math.PI / 2 + (k % 2 ? 0.22 : -0.22) * (6 / (k + 3)), (k % 3) * 2.1 + 0.4, (k % 2) * 3.1 + 3.6 + k * 0.5].sort((a, b) => a - b), gw = 1.6 / rad; g.lineWidth = 1.05;
    for (let q = 0; q < 3; q++) { const a0 = gaps[q] + gw, a1 = (q < 2 ? gaps[q + 1] : gaps[0] + TAU) - gw; g.beginPath(); g.ellipse(Bk, 53, rad, rad * K, 0, a0, a1); g.stroke(); } }
  line([[Bk - 1.6, 53 + 4 * K], [Bk - 1.6, 53 + 21 * K]], 1); line([[Bk + 1.6, 53 + 4 * K], [Bk + 1.6, 53 + 21 * K]], 1); line([[Bk - 20, 53], [Bk - 9, 53]], 1); line([[Bk + 9, 53], [Bk + 20, 53]], 1); line([[Bk, 53 - 20 * K], [Bk, 53 - 11 * K]], 1);
  for (let k = 0; k < 6; k++) dot(Bk + Math.cos(k / 6 * TAU) * 1.9, 53 + Math.sin(k / 6 * TAU) * 1.9 * K, 1.05); g.restore();
  { const N = 12, cy = 111, pts = []; for (let k = 0; k < N; k++) { const a = k / N * TAU + TAU / (N * 2); pts.push([Bk + Math.cos(a) * 58, cy + Math.sin(a) * 15.5, 0.92 + 0.2 * Math.sin(a)]); }       // an oval ring of little people holding hands, mid-back: the far ones first, the near ones bigger and on top
    const hand = (q, sgn) => [q[0] + sgn * 2.5 * q[2], q[1] - 5.6 * q[2]], order = pts.map((q, k) => k).sort((i, j) => pts[i][1] - pts[j][1]);
    for (const k of order) { const q = pts[k], n = pts[(k + 1) % N], x = q[0], y = q[1], z = q[2], kick = (k % 2 ? 1 : -1) * 1.1 * z, dir = n[0] >= x ? 1 : -1, h0 = hand(q, dir), h1 = hand(n, -dir), mx = (h0[0] + h1[0]) / 2, my = (h0[1] + h1[1]) / 2 + 2.4 * z;
      line([h0, [mx, my]], 1.7 * z); line([h1, [mx, my]], 1.7 * z); dot(mx, my, 1.25 * z);                                             // two arms meeting at joined hands
      dot(x + kick * 0.25, y - 9.3 * z, 2.2 * z, K);                                                                                  // head
      g.beginPath(); g.moveTo(x - 2.9 * z, y - 6.6 * z); g.lineTo(x + 2.9 * z, y - 6.6 * z); g.lineTo(x + 2.0 * z, y + 0.6 * z); g.lineTo(x - 2.0 * z, y + 0.6 * z); g.closePath(); g.fill();   // body
      line([[x - 1.1 * z, y], [x - 2.7 * z + kick, y + 6.4 * z]], 1.9 * z); line([[x + 1.1 * z, y], [x + 2.7 * z + kick, y + 6.2 * z]], 1.9 * z); } }                 // legs apart, mid-step

  // ARMS: y 256-384 (256 = top of the shoulder / the elbow, 384 = the elbow / the wrist), each area 128 wide
  const Y = 256; let X = 0;
  // his RIGHT upper arm (front at X+96, outside at X+64)
  curve(X + 84, Y + 30, X + 92, Y + 18, X + 98, Y + 34, 1.4); curve(X + 98, Y + 34, X + 104, Y + 24, X + 108, Y + 38, 1.4); line([[X + 86, Y + 36], [X + 106, Y + 30]], 1);
  blob(X + 84, Y + 76, 58, 54, 6); blob(X + 62, Y + 104, 34, 26, 3); dot(X + 108, Y + 108, 3);
  line([[X + 32, Y + 58], [X + 31, Y + 68]], 1.2); dot(X + 32.5, Y + 55.5, 1.6); line([[X + 27, Y + 62], [X + 37, Y + 61]], 1); line([[X + 31, Y + 68], [X + 27, Y + 76]], 1.1); line([[X + 31, Y + 68], [X + 35, Y + 76]], 1.1); curve(X + 24, Y + 80, X + 32, Y + 84, X + 40, Y + 79, 1);   // small figure, back of his right upper arm
  // his RIGHT forearm: one large dark piece, small marks near the wrist
  X = 128; blob(X + 30, Y + 86, 42, 40, 5); blob(X + 84, Y + 46, 64, 62, 7); blob(X + 70, Y + 82, 30, 20, 2); line([[X + 98, Y + 104], [X + 98, Y + 116]], 1.6); line([[X + 93, Y + 108], [X + 103, Y + 108]], 1.6); line([[X + 74, Y + 110], [X + 84, Y + 110]], 1.4);
  // his LEFT upper arm (front at X+32, outside at X+64, inside at the edges): line work at the shoulder, the owl on the inside, flowers at the elbow
  X = 256;
  for (let i = 0; i < 5; i++) curve(X + 40 + i * 5, Y + 14, X + 66 + i * 3, Y + 30 + i * 4, X + 44 + i * 6, Y + 58, 1.5); ring(X + 56, Y + 34, 7, 1.4); line([[X + 36, Y + 20], [X + 30, Y + 44]], 1.3);
  for (const ox of [X + 14, X + 142]) { g.save(); g.fillStyle = DARK; g.beginPath(); g.ellipse(ox, Y + 78, 15, 23, 0, 0, TAU); g.fill(); g.beginPath(); g.moveTo(ox - 14, Y + 62); g.lineTo(ox - 11, Y + 50); g.lineTo(ox - 3, Y + 58); g.lineTo(ox + 3, Y + 58); g.lineTo(ox + 11, Y + 50); g.lineTo(ox + 14, Y + 62); g.fill();
    g.fillStyle = skin; dot(ox - 6, Y + 68, 4.2); dot(ox + 6, Y + 68, 4.2); g.fillStyle = DARK; dot(ox - 6, Y + 68, 1.8); dot(ox + 6, Y + 68, 1.8); g.globalAlpha = 0.6; g.strokeStyle = skin; for (let k = 0; k < 3; k++) curve(ox - 9, Y + 80 + k * 6, ox, Y + 85 + k * 6, ox + 9, Y + 80 + k * 6, 1.1); g.restore(); if (ox > X + 128) break; }
  blob(X + 34, Y + 112, 40, 26, 4); blob(X + 62, Y + 116, 24, 20, 2); blob(X + 96, Y + 114, 40, 28, 4);
  // his LEFT forearm: flowers carry on from the elbow, the man's portrait in profile, a blade beside it
  X = 384; blob(X + 30, Y + 8, 40, 18, 3);
  { const px = X + 30, py = Y + 30; g.beginPath(); g.moveTo(px - 14, py + 10); g.quadraticCurveTo(px - 12, py - 9, px + 8, py - 5); g.quadraticCurveTo(px + 24, py + 2, px + 18, py + 28); g.lineTo(px + 9, py + 22); g.lineTo(px + 3, py + 9); g.closePath(); g.fill();   // hair
    line([[px - 14, py + 10], [px - 16, py + 20], [px - 21, py + 28], [px - 16, py + 30], [px - 17, py + 36], [px - 13, py + 43], [px - 2, py + 45], [px + 7, py + 36]], 1.5); dot(px - 10, py + 20, 1.3); line([[px + 8, py + 22], [px + 10, py + 30]], 1.3);
    line([[px - 2, py + 45], [px - 2, py + 54]], 1.5); g.beginPath(); g.moveTo(px - 3, py + 54); g.lineTo(px + 15, py + 46); g.lineTo(px + 24, py + 74); g.lineTo(px - 14, py + 74); g.closePath(); g.fill(); g.save(); g.fillStyle = skin; g.globalAlpha = 0.75; g.beginPath(); g.moveTo(px - 2, py + 56); g.lineTo(px + 5, py + 55); g.lineTo(px + 1, py + 72); g.closePath(); g.fill(); g.restore(); }
  g.save(); g.strokeStyle = DARK; g.lineWidth = 11; g.beginPath(); g.moveTo(X + 92, Y + 2); g.bezierCurveTo(X + 130, Y + 14, X + 76, Y + 34, X + 104, Y + 50); g.bezierCurveTo(X + 132, Y + 64, X + 80, Y + 80, X + 100, Y + 98); g.stroke(); g.fillStyle = DARK; g.beginPath(); g.ellipse(X + 100, Y + 14, 15, 13, 0, 0, TAU); g.fill();
  g.globalAlpha = 0.55; g.strokeStyle = skin; g.lineWidth = 1.1; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(X + 90 + (k % 3) * 5, Y + 24 + k * 8); g.lineTo(X + 100 + (k % 3) * 5, Y + 27 + k * 8); g.stroke(); } g.beginPath(); g.ellipse(X + 100, Y + 14, 8, 6.5, 0, 0, TAU); g.stroke(); g.restore();   // the coiled snake, back of his left forearm and elbow
  g.beginPath(); g.moveTo(X + 66, Y + 48); g.lineTo(X + 76, Y + 52); g.lineTo(X + 68, Y + 104); g.closePath(); g.fill(); line([[X + 60, Y + 46], [X + 82, Y + 54]], 1.6);
  // NECK: x 0-256, y 384-512 (front at 192, his left side at the two edges). Solid band across the throat, a small word beside it, the sun-burst on his LEFT side.
  /* PICKS: round 21's throat lines taken out of the picture */      /* round 20 (his note: a dark box under the beard): the throat band is thin line art, two lines with small diamonds, not a solid block */ sun(0, 384 + 52, 14, 12, 1.5); sun(256, 384 + 52, 14, 12, 1.5);
  g.fillStyle = skin; g.fillRect(257, 384, 255, 128); g.fillStyle = INK;                          // wipe the sun's overspill before the shins are drawn
  // SHINS: y 384-512 (384 = knee, 512 = ankle; the long shorts hide the first 16 or so), front at X+96
  X = 256; blob(X + 92, 384 + 32, 40, 24, 3); blob(X + 94, 384 + 80, 46, 48, 6); script(X + 78, 384 + 112, 30, 1.2);            // his RIGHT shin: dark pieces
  X = 384; sun(X + 76, 384 + 26, 11, 12); g.save(); g.translate(X + 100, 384 + 40); g.rotate(Math.PI / 2); loops(0, 0, 46, 9, 1.8, 7); g.restore();   // his LEFT shin: starburst by the knee, a tall script piece
  line([[X + 96, 384 + 92], [X + 104, 384 + 100]], 1.6); line([[X + 104, 384 + 92], [X + 96, 384 + 100]], 1.6);

  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.MeshStandardMaterial({ map: t, roughness: 1, flatShading: true });
  const w = document.createElement('canvas'); w.width = w.height = c.width; const wg = w.getContext('2d'); wg.drawImage(c, 0, 0);       // the same picture in greys, for the White look
  const im = wg.getImageData(0, 0, w.width, w.height), px = im.data; for (let i = 0; i < px.length; i += 4) { const v = Math.round(255 * greyOf(px[i] / 255, px[i + 1] / 255, px[i + 2] / 255)); px[i] = px[i + 1] = px[i + 2] = v; } wg.putImageData(im, 0, 0);
  const wt = new THREE.CanvasTexture(w); wt.colorSpace = THREE.SRGBColorSpace; wt.anisotropy = 4;
  m.userData.white = new THREE.MeshStandardMaterial({ map: wt, roughness: 1, flatShading: true }); m.userData.white.userData.grey = true;
  return m;
}

// PICKS 11 Dec 2026: the throat tattoo laid flat on the skin's own faces (a decal drawn just in front of the skin by the depth offset, the same way as the stubble)
function throatDecal(spec, bb, parent, H, U, neckR, kind) {
  if (kind === 'none') return;
  const zc = -U * 0.07, tris = [];
  for (const gg of bb.geos()) { const P = gg.attributes.position.array; for (let i = 0; i < P.length; i += 9) {
    const t = new THREE.Triangle(new V3(P[i], P[i + 1], P[i + 2]), new V3(P[i + 3], P[i + 4], P[i + 5]), new V3(P[i + 6], P[i + 7], P[i + 8])), vs = [t.a, t.b, t.c];
    if (vs.every((q) => q.y > H * 0.80 && q.y < H * 0.88) && vs.some((q) => Math.hypot(q.x, q.z - zc) < neckR * 1.5) && Math.abs(t.getNormal(new V3()).y) < 0.97) tris.push(t); } }
  const tmp = new V3(), nrm = new V3();
  const yF = H * (kind === 'line' ? 0.8365 : 0.8358), yB = H * 0.852, yAt = (th) => lerp(yF, yB, ((1 - Math.cos(th)) / 2) ** 2);      // level across the throat, rising smoothly round the back of the neck (clear of the traps)
  const ray = new THREE.Ray(), hit = new V3();
  const press = (th, y) => { const dir = new V3(-Math.sin(th), 0, -Math.cos(th)); ray.set(new V3(Math.sin(th) * neckR * 3, y, zc + Math.cos(th) * neckR * 3), dir); let best = Infinity, bp = null, bt = null;      // the first face a ray from outside meets: the skin you actually see
    for (const t of tris) { if (ray.intersectTriangle(t.a, t.b, t.c, false, hit)) { const dd = hit.distanceToSquared(ray.origin); if (dd < best) { best = dd; bp = hit.clone(); bt = t; } } }
    bt.getNormal(nrm); if (nrm.dot(dir) > 0) nrm.negate(); return bp.addScaledVector(nrm, H * 0.0003); };
  let th0, th1, hh, nT, mat;
  if (kind === 'line') { th0 = -Math.PI; th1 = Math.PI; hh = H * 0.0022; nT = 240;      // a thin single line (about 4mm) all the way round
    mat = new THREE.MeshStandardMaterial({ color: '#2C2B2D', roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); }
  else { th0 = -70 * Math.PI / 180; th1 = 62 * Math.PI / 180; hh = H * 0.0087; nT = 90;      // the original: a solid band across the throat (about 15mm tall), a small word beside it on his left
    const c = document.createElement('canvas'); c.width = 1056; c.height = 120; const g = c.getContext('2d'), px = (deg) => (deg + 70) / 132 * c.width;
    g.fillStyle = 'rgba(20,24,30,.9)'; g.fillRect(px(-56), 0, px(14) - px(-56), c.height);
    g.strokeStyle = 'rgba(20,24,30,.9)'; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round'; const r = rng(11); g.beginPath(); let x = px(20), k = 0; const y = c.height / 2; g.moveTo(x, y);
    while (x < px(51)) { x += (1.8 + r() * 2.2) * 7.5; if (r() < 0.17) { x += 22; g.moveTo(x, y); } else g.lineTo(x, y + (k++ % 2 ? -1 : 1) * (1.2 + r() * 2) * 7.5); } g.stroke();
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    mat = new THREE.MeshStandardMaterial({ map: tx, transparent: true, alphaTest: 0.35, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    const w = document.createElement('canvas'); w.width = c.width; w.height = c.height; const wg = w.getContext('2d'); wg.drawImage(c, 0, 0);      // round 22: the same band in greys, for the White look (as the tattoo picture)
    const im = wg.getImageData(0, 0, w.width, w.height), pd = im.data; for (let i = 0; i < pd.length; i += 4) { const v = Math.round(255 * greyOf(pd[i] / 255, pd[i + 1] / 255, pd[i + 2] / 255)); pd[i] = pd[i + 1] = pd[i + 2] = v; } wg.putImageData(im, 0, 0);
    const wt = new THREE.CanvasTexture(w); wt.colorSpace = THREE.SRGBColorSpace; mat.userData.white = new THREE.MeshStandardMaterial({ map: wt, transparent: true, alphaTest: 0.35, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: THREE.DoubleSide }); mat.userData.white.userData.grey = true; }
  const nY = kind === 'line' ? 2 : 7, pos = [], uv = [], idx = [];
  for (let i = 0; i <= nT; i++) { const th = lerp(th0, th1, i / nT), yc = yAt(th);
    for (let j = 0; j < nY; j++) { const p = press(th, yc - hh / 2 + hh * j / (nY - 1)); pos.push(p.x, p.y, p.z); uv.push(i / nT, j / (nY - 1)); } }
  for (let i = 0; i < nT; i++) for (let j = 0; j < nY - 1; j++) { const a = i * nY + j, b = a + nY; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat); m.material.side = THREE.DoubleSide; parent.add(m);
}

// ---------- head ----------
// Skull rings, chin to crown, in head units (U). [y, half width, half depth, forward shift]
const HEAD = [[-1.05, 0.34, 0.30, 0.50], [-0.86, 0.60, 0.52, 0.32], [-0.55, 0.74, 0.74, 0.14], [-0.15, 0.82, 0.88, 0.04], [0.25, 0.84, 0.96, 0], [0.65, 0.82, 0.97, -0.02], [1.0, 0.66, 0.82, -0.05], [1.2, 0.36, 0.46, -0.08], [1.27, 0.10, 0.14, -0.08]];
const HE = 0.9;
function prof(y, jaw, fw) {
  let i = 0; while (i < HEAD.length - 2 && y > HEAD[i + 1][0]) i++;
  const a = HEAD[i], b = HEAD[i + 1], t = clamp((y - a[0]) / (b[0] - a[0]), 0, 1), jf = (r) => (r[0] <= -0.5 ? jaw : 1) * fw;
  return { rx: lerp(a[1] * jf(a), b[1] * jf(b), t), rz: lerp(a[2], b[2], t), z: lerp(a[3], b[3], t) };
}

function makeHead(spec, U, bt) {
  const jaw = spec.jaw || 1, fw = spec.fw || 1, skin = spec.skin, hc = spec.hairCol, s3 = [U, U, U];
  const P = (y) => prof(y, jaw, fw), A = (geo, paint, p, r, s) => bt.add(geo, paint, (p || [0, 0, 0]).map((v) => v * U), r, s || s3);
  A(loft(HEAD.map((h) => ({ y: h[0], rx: h[1] * (h[0] <= -0.5 ? jaw : 1) * fw, rz: h[2], z: h[3] })), 12, { e: HE }), skin);

  // face: brows, eyes set under them, nose wedge, mouth line, ears
  const browCol = spec.hair === 'sidePart' ? shade(hc, 0.75) : shade(hc, 1.0), lip = spec.woman ? mix(skin, '#8E3B3B', 0.5) : shade(skin, 0.66);
  for (const sx of [-1, 1]) {
    A(box(0.40, 0.085, 0.12), browCol, [sx * 0.36 * fw, spec.glasses ? 0.425 : 0.36, 0.865], [0.1, sx * 0.34, -sx * 0.07]);      // round 9: with glasses the brows sit a little higher, a small gap above the frames
    A(box(0.19, 0.10, 0.08), '#1E1714', [sx * 0.36 * fw, 0.19, 0.86], [0, sx * 0.34, 0]);
    A(box(0.26, 0.05, 0.06), shade(skin, 0.8), [sx * 0.36 * fw, 0.085, 0.845], [0, sx * 0.34, 0]);                  // lower lid shadow
    A(ico(1, 0), skin, [sx * (0.83 * fw + 0.03), 0.02, -0.06], [0, sx * 0.4, 0], [U * 0.09, U * 0.23, U * 0.15]);
  }
  A(poly([[0, 0.30, 0.95], [-0.17, -0.30, 0.90], [0.17, -0.30, 0.90], [0, -0.22, 1.22]], [[0, 1, 3], [0, 3, 2], [1, 2, 3]]), shade(skin, 0.97));
  if (!spec.beard) A(box(spec.woman ? 0.36 : 0.40, spec.woman ? 0.075 : 0.05, 0.06), lip, [0, -0.60, 0.865]);
  if (spec.beard === 'mo') { A(box(0.42, 0.075, 0.06), mix(skin, '#4E1E1B', 0.82), [0, -0.60, 0.868]); A(box(0.30, 0.06, 0.05), mix(skin, '#9A3F38', 0.62), [0, -0.655, 0.855]); }      // round 22 (his note on pick B: a more visible mouth): a darker, redder mouth line and a lower lip under it, with skin between it and the moustache
  if (spec.lined) for (const sx of [-1, 1]) A(box(0.04, 0.3, 0.05), shade(skin, 0.86), [sx * 0.3, -0.45, 0.87], [0, sx * 0.3, sx * 0.3]);   // cheek lines
  if (spec.earring) for (const sx of [-1, 1]) A(new THREE.TorusGeometry(0.1, 0.03, 4, 8), sx > 0 ? '#E6E8EA' : '#B9BDC3', [sx * (0.83 * fw + 0.055), -0.27, -0.06], [0, Math.PI / 2, 0]);   // a small hoop through each ear lobe (top of the hoop in the lobe, 11 Dec 2026) (silver on his left, dark on his right)

  if (spec.glasses) {                   // thin black frames (11 Dec 2026, round 7): a rim round each lens, a bridge over the nose, and an arm back to each ear
    const fc = '#0E0E10', rw = 0.035, lw = 0.5, lh = 0.33, ly = 0.135, lz = 0.93, turn = 0.44, TB = 0.068, SB = 0.056, WD = 0.045,      /* round 18 (his note: thicker frames, bigger fronts): Wayfarer-sized lenses, wider than the eye, about two-thirds as tall as wide; top edge still clear of the brows */ TW = lw / 2 + 0.015, BW = lw / 2 - 0.018, yT0 = lh / 2 + rw / 2 + 0.012 - TB / 2, yB0 = -lh / 2 - 0.02 + SB / 2;      // round 15: top bar, side/bottom bar thickness, frame depth, half-widths at top and bottom      // round 9: a touch lower, so the frame tops sit clear of the brows      // round 8: about 1cm closer to the face and wrapped round it, so each lens sits over its eye from three-quarter
    for (const sx of [-1, 1]) { const cx = sx * 0.37 * fw, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, sx * turn, 0)), at = (x, y) => new V3(x, y, 0).applyQuaternion(q).add(new V3(cx, ly, lz));
      const bar = (x, y, w, h, rz) => bt.addM(box(w, h, WD), fc, new THREE.Matrix4().compose(at(x, y).multiplyScalar(U), q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, rz || 0))), new V3(U, U, U)));
      const yT = yT0, yB = yB0, sideL = Math.hypot(TW - BW, yT - yB), sa = Math.atan2(yT - yB, TW - BW);      // round 15 (his note: closer to Wayfarers): a bold frame, wider at the top than the bottom, with a thick top bar; top edge where it was
      bar(0, yT, 2 * TW + SB, TB); bar(0, yB, 2 * BW + SB, SB); for (const k of [-1, 1]) bar(k * (TW + BW) / 2, (yT + yB) / 2, SB, sideL + SB, k * (sa - Math.PI / 2));      // the rim: thick top bar, bottom bar, two slanted sides
      const hinge = at(sx * TW, lh / 2 - rw), mid = new V3(sx * 0.82 * fw, ly + 0.1, 0.42), ear = new V3(sx * 0.86 * fw, ly + 0.06, -0.02);
      for (const [p0, p1] of [[hinge, mid], [mid, ear]]) bt.seg(p0.clone().multiplyScalar(U), p1.clone().multiplyScalar(U), U * rw * 0.62, fc, 4); }      // each arm in two pieces, so it follows the side of the head
    { const by = lh / 2 - 0.05, q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.44, 0)), e = new V3(-lerp(BW, TW, (by - yB0) / (yT0 - yB0)), by, 0).applyQuaternion(q).add(new V3(0.37 * fw, ly, lz));      // round 9: the bridge runs in the lenses' own plane from the inner rim of one lens to the other (no gaps, nothing floating in front)
      A(box(2 * e.x + SB, SB, WD), fc, [0, e.y, e.z]); } }      // the bridge
  // hair: a thin shell that follows the skull. hl = the hairline height by direction, th = thickness.
  // Unless o.plain is set the hair starts paper thin at the hairline and thickens upward (no rim), and o.fade colours the lowest band lighter.
  const shell = (o) => {
    const n = o.n || 24, rows = 6, pos = [], lo = [], hi = [];        // rows sit on the skull's own rings, so the scalp never pokes through
    for (let i = 0; i <= n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a), cx = Math.sign(c) * Math.abs(c) ** HE, sz = Math.sign(s) * Math.abs(s) ** HE, hl = o.hl(s, c);
      const ys = [hl, hl + 0.06, Math.max(-0.15, hl + 0.09), Math.max(0.25, hl + 0.12), Math.max(0.65, hl + 0.15), Math.max(1.0, hl + 0.18), 1.2];
      for (let j = 0; j <= rows; j++) { const y = Math.min(ys[j], 1.2), ramp = o.plain ? 1 : clamp((y - hl) / (o.taper || 0.3), 0.14, 1), t = j === 0 ? (o.plain ? 0.012 : 0.004) : o.th(s, c, y, i % n, j) * ramp, p = P(y);
        pos.push((p.rx + t) * cx, y + t * clamp((y - 0.5) / 0.7, 0, 1), p.z + (p.rz + t) * sz); } }
    const R = rows + 1; for (let i = 0; i < n; i++) for (let j = 0; j < rows; j++) { const a = i * R + j, b = a + R, c = a + 1, d = b + 1; (o.fade && j < 2 ? lo : hi).push(a, c, b, b, c, d); }
    const ci = pos.length / 3; pos.push(0, 1.27 + o.th(0, 0, 1.27, -1, rows + 1), -0.08); for (let i = 0; i < n; i++) hi.push(ci, (i + 1) * R + rows, i * R + rows);
    A(poly(pos, hi), o.col || hc); if (lo.length) A(poly(pos, lo), o.fade);
  };
  const HL = (front, side, back) => (s) => (s > 0 ? lerp(side, front, Math.pow(s, 0.8)) : lerp(side, back, Math.pow(-s, 0.7))); // (long hair, left as it was)
  // A natural hairline, by angle from the front: forehead, a touch higher at the temple corners, up and over the ear (nothing in front of or under it), then down behind the ear to the nape.
  const HLN = (f, e, b, corner) => (s) => { const ph = Math.acos(clamp(s, -1, 1)) * 180 / Math.PI, T = [[0, f], [36, f + (corner === undefined ? 0.05 : corner)], [58, lerp(e, f, 0.62)], [76, e + 0.1], [92, e], [108, e - 0.16], [128, lerp(e, b, 0.62)], [152, b + 0.05], [180, b]];
    let i = 0; while (i < T.length - 2 && ph > T[i + 1][0]) i++; return lerp(T[i][1], T[i + 1][1], clamp((ph - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1)); };
  const r = rng(spec.h * 1000 | 0), sm2 = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const curls = (count, size, out, lo, det) => { for (let i = 0; i < count; i++) { const a = r() * TAU, s = Math.sin(a), y = lerp(lo(s), 1.3, Math.pow(r(), 0.8)), p = P(Math.min(y, 1.2)), rad = size * (0.8 + r() * 0.5);
    A(ico(1, det || 0), i % 3 ? hc : shade(hc, 1.5), [(p.rx + out) * Math.cos(a), y + (y > 0.9 ? out : 0), p.z + (p.rz + out) * s], [r() * 3, r() * 3, r() * 3], [U * rad, U * rad, U * rad]); } };

  if (spec.hair === 'buzz') shell({ col: mix(hc, skin, spec.cap ? 0.3 : 0.03), fade: mix(hc, skin, spec.cap ? 0.55 : 0.3), hl: HLN(0.80, 0.36, -0.42), th: () => 0.035 });
  if (spec.hair === 'sidePart') {       // short crop, combed over from a parting on his right
    // round 22 (item 68): salt and pepper. Each face of the hair is dark brown or grey; grey faces are about 3 in 10 on top and most of them at the temples and above the ears.
    const sp = (base) => (spec.saltPepper ? { faceCol: (c, i) => { const x = Math.abs(c.x) / U, y = c.y / U, z = c.z / U, temple = clamp((x - 0.42) / 0.3, 0, 1) * clamp((0.95 - y) / 0.55, 0, 1) * (z > -0.35 ? 1 : 0.6),
      h = ((Math.sin(i * 12.9898 + (c.x + c.z) * 311.7) * 43758.5453) % 1 + 1) % 1, pg = 0.2 + 0.6 * temple;
      return h < pg ? mix(base, '#B4AFA8', h < pg * 0.5 ? 0.78 : 0.55) : h > 0.86 ? shade(base, 1.25) : base; } } : base);
    shell({ col: sp(hc), fade: sp(mix(hc, skin, spec.saltPepper ? 0.18 : 0.35)), hl: HLN(0.90, 0.38, -0.42, 0.08), th: (s, c, y) => 0.07 + (y > 0.7 ? 0.09 * clamp(c * 0.8 + 0.55, 0, 1) : 0) });
    A(box(0.05, 0.05, 0.6), shade(skin, 0.9), [-0.46, 1.17, 0.3], [0.3, 0, 0.5]);
    A(box(0.62, 0.16, 0.26), hc, [0.16, 0.93, 0.82], [0.25, -0.12, 0.16]);
  }
  if (spec.hair === 'short') {          // short textured crop, pushed up at the front, tapered sides
    const sp7 = !!spec.sidePart;      // round 22 (item 69): a slight side part on his right, the top combed over toward his left
    shell({ fade: mix(hc, skin, 0.38), hl: HLN(0.78, 0.36, -0.44), th: (s, c, y, i) => (y > 0.6 ? 0.10 + (i % 4 < 2 ? 0.05 : 0) : 0.05) + (s > 0.5 && y > 0.75 ? 0.10 : 0) + (sp7 && y > 0.7 ? 0.035 * clamp(c * 0.9 + 0.45, 0, 1) - (c < -0.45 && c > -0.75 ? 0.04 : 0) : 0) });
    if (sp7) { const tris = []; for (const gg of bt.geos()) { const Pp = gg.attributes.position.array; for (let i = 0; i < Pp.length; i += 9) if (Pp[i + 1] > U * 0.7) tris.push([new V3(Pp[i], Pp[i + 1], Pp[i + 2]), new V3(Pp[i + 3], Pp[i + 4], Pp[i + 5]), new V3(Pp[i + 6], Pp[i + 7], Pp[i + 8])]); }
      const ray = new THREE.Ray(), hit = new V3(), up = new V3(0, 1, 0), pc = mix(hc, skin, 0.55);      // the parting: a thin line of scalp laid on the hair's own top surface (found by dropping a ray onto it), from the front hairline back to the crown
      for (let z = 0.66; z > -0.2; z -= 0.07) { ray.set(new V3(-0.36 * U, U * 3, z * U), new V3(0, -1, 0)); let best = null, nb = null;
        for (const [a1, b1, c1] of tris) if (ray.intersectTriangle(a1, b1, c1, false, hit) && (!best || hit.y > best.y)) { best = hit.clone(); nb = new THREE.Triangle(a1, b1, c1).getNormal(new V3()); }
        if (!best) continue; if (nb.y < 0) nb.negate(); const q = new THREE.Quaternion().setFromUnitVectors(up, nb);
        bt.addM(box(U * 0.045, U * 0.012, U * 0.085), pc, new THREE.Matrix4().compose(best.addScaledVector(nb, U * 0.004), q, new V3(1, 1, 1))); } }
    for (const x of [-0.3, 0, 0.3]) A(ico(1, 0), hc, [x, 1.16, 0.62], [x, 0.4, 0.3], [U * 0.26, U * 0.2, U * 0.24]);
  }
  if (spec.hair === 'sweptBack') {      // swept back off the forehead, fuller on top, tidy at the sides with the ears clear, loose waves at the back ending just past the nape (his reference photo, 10 Dec 2026)
    // hairline by angle from the front (degrees): forehead, temple corner, then straight down in front of the ear into a full sideburn that meets the beard, up over the ear, then down behind the ear to the jaw and round to the nape. No lighter fade band: all one near-black.
    const HLS = (sv) => { const ph = Math.acos(clamp(sv, -1, 1)) * 180 / Math.PI, T = [[0, 0.86], [40, 0.94], [58, 0.74], [65, 0.36], [69, 0.16], [81, 0.16], [85, 0.3], [100, 0.3], [110, 0.02], [130, -0.32], [180, -0.42]];      // round 5: a squared sideburn (straight front and back edges, flat bottom) ending a little higher
      let i = 0; while (i < T.length - 2 && ph > T[i + 1][0]) i++; return lerp(T[i][1], T[i + 1][1], clamp((ph - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1)); };
    shell({ n: 72, hl: HLS, taper: 0.12, th: (s, c, y) => (y > 0.55 ? 0.05 + 0.05 * clamp(s + 0.3, 0, 1) * (1 - sm2(clamp((s - 0.45) / 0.4, 0, 1))) : 0.04) });      // round 5: thinner under the front locks, so the waves (not the shell) make the hairline
    const HC = new V3(0, 0.15, -0.03);
    const inSkull = (q) => { if (q.y >= 1.27 || q.y <= -1.05) return false; const p = P(q.y); return Math.abs(q.x / p.rx) ** (2 / HE) + Math.abs((q.z - p.z) / p.rz) ** (2 / HE) <= 1; };
    const skullR = (d) => { let lo = 0, hi = 2; for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; if (inSkull(HC.clone().addScaledVector(d, m))) lo = m; else hi = m; } return lo; };
    const ringR = (y, ph) => { const p = P(y), sx = Math.abs(Math.sin(ph)), cz = Math.abs(Math.cos(ph)); return { r: 1 / (Math.pow(sx / p.rx, 2 / HE) + Math.pow(cz / p.rz, 2 / HE)) ** (HE / 2), z: p.z }; };
    // a lock of hair: a flat ribbon along points q (its underside), each { p, o (outward), w (half width), t (half thickness) }; five sides, both ends closed
    const lock = (q, col) => { const n = 5, pos = [], idx = [], N = q.length;
      for (let i = 0; i < N; i++) { const T = q[Math.min(N - 1, i + 1)].p.clone().sub(q[Math.max(0, i - 1)].p).normalize(), O = q[i].o.clone(); O.addScaledVector(T, -O.dot(T)).normalize(); const Bn = new V3().crossVectors(T, O).normalize(), c = q[i].p.clone().addScaledVector(O, q[i].t);
        for (let k = 0; k < n; k++) { const an = k / n * TAU; pos.push(c.clone().addScaledVector(Bn, Math.cos(an) * q[i].w).addScaledVector(O, Math.sin(an) * q[i].t).toArray()); } }
      for (let i = 0; i < N - 1; i++) for (let k = 0; k < n; k++) { const a = i * n + k, b = i * n + (k + 1) % n; idx.push([a, a + n, b], [b, a + n, b + n]); }
      const s0 = pos.length; pos.push(q[0].p.clone().addScaledVector(q[0].o, q[0].t).toArray()); pos.push(q[N - 1].p.clone().addScaledVector(q[N - 1].o, q[N - 1].t).toArray());
      for (let k = 0; k < n; k++) { idx.push([s0, k, (k + 1) % n]); idx.push([s0 + 1, (N - 1) * n + (k + 1) % n, (N - 1) * n + k]); }
      A(poly(pos, idx), col); };
    const sm = (x) => x * x * (3 - 2 * x), greyF = mix(hc, '#9a958f', 0.38); void greyF;
    // over the top: locks rise from the hairline in a curve, highest just above the front (about 4-5cm), then fall back over the crown.
    // Each lock is thick at the front (it fills down to the scalp, so the lift has body); the outer ones dip in two or three waves.
    // round 9: the back mass's outer face (the same sum as the mass below, above the nape), so the top locks can run on down and lie on it (no curved ledge where they meet)
    const massOut = (y, ph) => { const E = y > 0.45 ? 1.55 + 0.15 * sm(clamp((1.0 - y) / 0.35, 0, 1)) : lerp(1.7, 1.32, sm(clamp((0.45 - y) / 0.7, 0, 1))), ue = ph / 1.55, edge = sm(clamp((1 - Math.abs(ph) / E) / 0.5, 0, 1)), R = ringR(y, ph);
      const off = 0.075 + (0.05 * (y < 0.1 ? 1 : Math.exp(-(((y - 0.1) / 0.55) ** 2))) + 0.05 * sm(clamp((0.35 - y) / 0.6, 0, 1)) * Math.cos(ue * 1.3) + (0.026 * Math.sin(y * 5 + ue * 2.2) + 0.006 * Math.cos(ue * Math.PI * 3 + y * 2)) * sm(clamp((0.7 - y) / 0.4, 0, 1))) * (0.12 + 0.88 * edge);
      return { r: R.r + Math.max(0.01, off * sm(clamp((1.12 - y) / 0.4, 0, 1))), z: R.z }; };
    const top = (u, w0, col, lift = 1, grey = false) => { const g0 = 40 + 44 * u * u, g1 = 157 + 9 * Math.sin(u * 7.3 + 0.4), M = 17, q = [], wave = true;      // round 5: every lock waves from the hairline back      // round 9: on down over the back mass, lying on it, and thinning to a point
      for (let i = 0; i < M; i++) { const s = i / (M - 1), gm = (g0 + (g1 - g0) * s) * Math.PI / 180, uu = u * (1 + 0.07 * s) + 0.03 * Math.sin(s * 6 + u * 9), w = Math.sqrt(Math.max(0, 1 - uu * uu)), d = new V3(uu, Math.sin(gm) * w, Math.cos(gm) * w).normalize();
        let L = s < 0.1 ? 0.03 + 0.29 * sm(s / 0.1) : 0.06 + 0.26 * Math.exp(-(((s - 0.1) / 0.3) ** 2));      // round 5: the lift starts right at the hairline (no flat band in front of the waves)
        L *= lift * (1 - 0.45 * u * u) * (wave ? 1 - 0.34 * Math.max(0, Math.sin(s * Math.PI * 5 + u * 4 + 0.9)) : 1) * (1 - 0.85 * sm(clamp((s - 0.68) / 0.32, 0, 1)));      // round 7: the ends sink into the back mass (no second tier)
        const pp = HC.clone().addScaledVector(d, skullR(d) + (grey ? 0.076 + L * 0.95 : 0.02 + L * 0.45)), tn = sm(clamp((s - 0.72) / 0.28, 0, 1));
        if (gm > Math.PI / 2 && pp.y < 1.12) { const m = massOut(pp.y, Math.atan2(pp.x, -(pp.z - P(pp.y).z))), hz = pp.z - m.z, hr = Math.hypot(pp.x, hz), need = m.r - (2 * (0.03 + L * 0.25) * (1 - 0.3 * tn) + 0.006) * tn;      // round 10: towards its end the lock sinks right under the mass (no hanging tabs)      // behind the crown the lock never dips under the back mass: it lies on it
          if (hr < need) { pp.x *= need / hr; pp.z = m.z + hz * need / hr; } }
        q.push({ p: pp, o: d, w: w0 * (0.55 + 0.45 * sm(Math.min(1, s / 0.12))) * (1 - 0.25 * tn), t: grey ? 0.007 : (0.03 + L * 0.25) * (i === 0 ? 0.35 : 1) * (1 - 0.3 * tn) }); }      // round 7: the first point of each lock sits low, so the hairline is no heavy lip
      lock(q, col); return q; };
    // round 5: the solid body under the front locks is gone (it read as a flat fringe block before the waves); the locks themselves carry the lift
    const tops = [-0.74, -0.46, -0.16, 0.12, 0.41, 0.71].map((u) => top(u, 0.33, hc));      // round 6: wider, so the front locks overlap into one flowing wave      // round 5: one shade (no lighter centre lock)
    const greyT = mix(hc, '#a8a39c', 0.5), flatOn = (q, k, w, h) => { const e = q[k], T = q[k + 1].p.clone().sub(q[k - 1].p).normalize(), n = e.o.clone().addScaledVector(T, -e.o.dot(T)).normalize(), Bn = new V3().crossVectors(T, n).normalize();
      const m = new THREE.Matrix4().makeBasis(Bn, T, n).setPosition(e.p.clone().addScaledVector(n, 2 * e.t + 0.0012)); bt.addM(box(w * 0.75, h, 0.0015), greyT, new THREE.Matrix4().makeScale(U, U, U).multiply(m)); };
    // round 6: three small flat grey touches that show: one on a front lock, one on each side above the temple (each a thin flat patch lying along its lock)
    void flatOn;      // round 8: the grey touches are dropped (the critic still read them as raised bars)
    // round 4: the three grey stripes over the top are gone (critic + his photo: no raised grey lines)   // round 2: thin, lying flat on top of three of the locks      // two or three grey strands lying over the top, in the gaps between the locks
    // the sides: short and tidy, swept back from behind the temple corner; the lower lock passes over the top third of the ear and runs into the back clumps
    for (const sx of [-1, 1]) { let upper = null, lower = null;
      { const M = 9, q = []; for (let i = 0; i < M; i++) { const s = i / (M - 1), th = 1.0 + 1.35 * s, y = 0.95 - 0.29 * sm(Math.max(0, (s - 0.35) / 0.65)) + 0.03 * Math.sin(s * Math.PI * 5), R = ringR(y, th), d0 = new V3(sx * Math.sin(th), 0, Math.cos(th)), off = 0.035 + 0.025 * s - 0.025 * Math.max(0, Math.sin(s * Math.PI * 5 + 1)) + 0.07 * sm(clamp((th - 1.5) / 0.4, 0, 1));
        const tk = sm(clamp((s - 0.55) / 0.45, 0, 1));      // round 9: the end tucks in under the back mass (no tab sticking out at the side-back)
        q.push({ p: new V3(0, y, R.z).addScaledVector(d0, R.r + off * (1 - 0.75 * tk)), o: d0.clone().add(new V3(0, 0.35, 0)).normalize(), w: 0.12 * (0.5 + 0.5 * sm(Math.min(1, s / 0.25))) * (1 - 0.45 * tk), t: 0.035 * (1 - 0.5 * tk) }); } lock(q, hc); upper = q; }
      { const M = 10, q = []; for (let i = 0; i < M; i++) { const s = i / (M - 1), th = 1.15 + 1.12 * s, y = 0.62 - 0.24 * sm(Math.min(1, s / 0.45)) - 0.08 * sm(Math.max(0, (s - 0.6) / 0.4)), R = ringR(y, th), d0 = new V3(sx * Math.sin(th), 0, Math.cos(th));
        const ear = sm(clamp((th - 1.3) / 0.2, 0, 1)), off = 0.025 + 0.03 * ear + 0.03 * s + 0.07 * sm(clamp((th - 1.7) / 0.4, 0, 1));      // round 6: stays lifted where it passes over the back mass (no faces cutting through each other)      // round 2: passes above the ear, close to the head (ears clear)
        const tk = sm(clamp((s - 0.55) / 0.45, 0, 1));      // round 9: the end tucks in under the back mass
        q.push({ p: new V3(0, y, R.z).addScaledVector(d0, R.r + off * (1 - 0.75 * tk)), o: d0.clone().add(new V3(0, 0.25, 0)).normalize(), w: 0.14 * (0.5 + 0.5 * sm(Math.min(1, s / 0.25))) * (1 - 0.45 * tk), t: 0.04 * (1 - 0.5 * tk) }); } lock(q, hc); lower = q; }
      void upper; void lower;      // round 6: a flat grey touch per side, along the side lock above the ear
    }
    // the back (11 Dec 2026, part 9a): an inner row fills the back of the head; over it five separate locks, broad where they leave the crown, narrowing as they pass the nape,
    // each ending at its own length with the end flicked up and out (as his reference photo), so the edge is never one level cut
    const clump = (ph, yb, inner, flick) => { const a = Math.min(1, Math.abs(ph) / 1.2), ys = 0.62 - 0.3 * a * a, M = inner ? 7 : 9, q = [], ye = inner ? -0.78 : yb;
      for (let i = 0; i < M; i++) { const s = i / (M - 1), y = ys + (ye - ys) * s, wob = 0.05 * Math.sin(s * 4 + ph * 3), d0 = new V3(Math.sin(ph + wob), 0, -Math.cos(ph + wob)), R = ringR(Math.max(y, -0.2), ph), tin = clamp((-0.2 - y) / 0.6, 0, 1);
        const off = 0.03 + 0.075 * Math.exp(-(((y - 0.05) / 0.45) ** 2)) - (inner ? 0.025 : 0.045 * Math.sin(s * Math.PI * 2.5 + ph * 2.6)), wl = inner ? 0.21 * (i === M - 1 ? 0.6 : 1) : lerp(0.22, 0.17, sm(clamp((0.1 - y) / 0.8, 0, 1))) * (i === M - 1 ? 0.8 : 1);
        q.push({ p: new V3(0, y, R.z).addScaledVector(d0, R.r * (1 - 0.06 * tin) + off), o: d0, w: wl * (i === 0 ? 0.75 : 1), t: 0.035 }); }
      if (!inner) { const B = q[M - 1], side = new V3(Math.sign(ph) * Math.cos(ph), 0, Math.sign(ph) * Math.sin(ph)).multiplyScalar(Math.abs(ph) > 0.2 ? 0.03 : 0);      // the flick: out from the neck and up, then a thin tip
        const up = new V3(0, 1, 0), turn = (b) => B.o.clone().multiplyScalar(Math.cos(b)).addScaledVector(up, Math.sin(b));      // as the end turns out, its face turns up with it
        const f1 = B.p.clone().addScaledVector(B.o, 0.06 * flick).add(new V3(0, -0.06, 0)).add(side), f2 = B.p.clone().addScaledVector(B.o, 0.17 * flick).add(new V3(0, -0.03, 0)).add(side.multiplyScalar(2.5));
        q.push({ p: f1, o: turn(0.5), w: B.w * 0.55, t: 0.02 }); void f2; }      // round 2: a soft tapered end, no square tab
      lock(q, !inner && Math.abs(ph) < 0.3 ? shade(hc, 1.15) : hc); };
    // 11 Dec 2026, part 10a (his note: to the collar, no long dangly cords or layers): seven broad locks that overlap into one wavy mass, all ending near the collar
    // within a few cm of each other, with only a small turn out at the ends; the inner row reaches almost as far, so no gaps show between them
    void clump;      // round 4: the separate locks are replaced by the one mass below
    // round 4 (11 Dec 2026, critic on round 3 + his photo): the back is ONE wavy mass from under the crown locks to the collar. Its outer face carries low diagonal
    // ridges (waves), the bottom edge is uneven by a few cm and turns out a little, and below the ears it narrows onto the back of the neck, so nothing hangs beside the face.
    { const NC = 24, NR = 22, out = [], inn = [], idx = [];      // round 6: finer, so the flat faces of the curved mass read as one shade (no triangle texture)
      for (let i = 0; i <= NC; i++) { const u = -1 + 2 * i / NC;
        for (let j = 0; j <= NR; j++) { const s = j / NR, Ef = (y) => (y > 0.45 ? 1.55 + 0.15 * sm(clamp((1.0 - y) / 0.35, 0, 1)) : lerp(1.7, 1.32, sm(clamp((0.45 - y) / 0.7, 0, 1))))      /* round 10: above the ear the mass reaches a little further forward, under the side locks (no dark gap under the crest) */, sc = (x) => { const t = Math.min(Math.abs(x), 1.4); return Math.sign(x) * (t < 0.6 ? t : t - (t - 0.6) ** 2 / 1.6); }, yEf = (v) => -0.97 + 0.05 * v * v + 0.06 * Math.sin(v * Math.PI * 2.5 + 0.7) + 0.03 * Math.cos(v * Math.PI * 4.7);
          // round 6: every column keeps its own angle round the head and is only stopped at the mass's side edge (never squeezed in), so the faces are flat and read as one
          // shade; the edge narrows from above the ears to behind them, and on to the back of the neck. Ends uneven in soft waves.
          const y0 = lerp(1.12, -1.0, s), ph0 = Ef(y0) * sc(u * 1.55 / Ef(y0)), yE = ((v) => lerp(yEf(v), (yEf(v) + yEf(-v)) / 2, sm(clamp((Math.abs(v) - 0.2) / 0.3, 0, 1))))(Math.sign(u) * Math.min(Math.abs(u), 0.9)) + 0.05 * sm(clamp((Math.abs(u) - 0.7) / 0.3, 0, 1)),      /* round 11: the outermost columns keep the wave height of their neighbour, so the bottom corners are square (no thin spike at the side), and the wave evens out towards the two sides, so both ends by the jaw stop at the same height */      /* round 8: the two bottom corners turn up behind the ears, so nothing shows past the jaw from the front */ y = Math.max(y0, yE), E = Ef(y), ph = E * sc(u * 1.55 / E), ue = ph / 1.55;
          const yy = (y - 0.25 + Math.sqrt((y + 0.25) ** 2 + 0.04)) / 2;      // a soft floor at y -0.25: the head's own shape above it, hanging straight below it
          const R = ringR(yy, ph), d0 = new V3(Math.sin(ph), 0, -Math.cos(ph)), nk = sm(clamp((-0.15 - y) / 0.5, 0, 1)), r0 = R.r, rZ = lerp(R.r, 0.66, nk), edge = sm(clamp((1 - Math.abs(ph) / E) / 0.5, 0, 1));
          const nb = sm(clamp((-0.4 - y) / 0.4, 0, 1)), off = 0.075 * (1 - nb) + 0.012 * nb * (0.5 + 0.5 * edge) +      // clear of the short hair under it wherever that reaches
            (0.05 * (y < 0.1 ? 1 : Math.exp(-(((y - 0.1) / 0.55) ** 2))) + 0.05 * sm(clamp((0.35 - y) / 0.6, 0, 1)) * Math.cos(ue * 1.3) + (0.026 * Math.sin(y * 5 + ue * 2.2) + 0.006 * Math.cos(ue * Math.PI * 3 + y * 2)) * sm(clamp((0.7 - y) / 0.4, 0, 1)) + 0.04 * sm(clamp((0.25 - (y - yE)) / 0.25, 0, 1))) * (0.12 + 0.88 * edge);      // round 6: on the neck it lies close, thinning to its side edges
          const c = new V3(0, y, lerp(R.z, -0.1, nk)), at2 = (k) => { const xm = lerp(2, 0.6, sm(clamp((-0.35 - y) / 0.35, 0, 1))), xx = d0.x * (r0 + k + 0.065 * nb),      /* round 10: the bottom third keeps its full width (the thinner neck layer no longer narrows it) */ zz = c.z + d0.z * (rZ + k), fr = sm(clamp((zz + 0.25) / 0.15, 0, 1)); return c.clone().add(new V3(Math.sign(xx) * lerp(Math.abs(xx), Math.min(Math.abs(xx), xm + k * 0.2), fr), 0, d0.z * (rZ + k))); };      /* round 8: below the jaw line the sides stay inside the jaw's width, so nothing shows past the jaw from the front */      // round 7: the head's full width down to the collar; only its depth closes in onto the back of the neck
          out.push(at2(Math.max(0.01, off * sm(clamp((1.12 - y) / 0.4, 0, 1)))).toArray()); inn.push(at2(0.004).toArray()); } }      // round 8: the mass starts high over the crown, paper thin, so its top edge is no ledge and the top locks' ends lie under it
      const R1 = NR + 1, Nv = (NC + 1) * R1;
      const two = (t) => idx.push(t, [t[0], t[2], t[1]]);      // edges are drawn from both sides
      for (let i = 0; i < NC; i++) for (let j = 0; j < NR; j++) { const a = i * R1 + j, b = a + R1, c = a + 1, d = b + 1; idx.push([a, b, c], [b, d, c], [Nv + a, Nv + c, Nv + b], [Nv + b, Nv + c, Nv + d]); }      // outer faces out, inner faces in
      for (let i = 0; i < NC; i++) { const a = i * R1 + NR, b = a + R1; two([a, b, Nv + a]); two([Nv + a, b, Nv + b]); }      // the bottom edge, closed
      for (const i of [0, NC]) for (let j = 0; j < NR; j++) { const a = i * R1 + j, c = a + 1; two([a, Nv + a, c]); two([c, Nv + a, Nv + c]); }      // the side edges, closed
      A(poly([...out, ...inn], idx), shade(hc, 1.4)); }      // round 6: sides end above and behind the ears (no strips by the jaw), soft wavy bottom edge, calmer surface and nearer the top's shade (no second tone)
  }
  if (spec.hair === 'long') {           // centre parting, hair down her back past the shoulders
    shell({ plain: true, hl: HL(0.74, -0.10, -0.6), th: (s, c, y, i, j) => 0.11 - (y > 0.6 && Math.abs(c) < 0.2 ? 0.07 : 0) - (i < 0 ? 0.07 : 0) });
    A(box(0.035, 0.03, 0.74), mix(hc, skin, 0.5), [0, 1.035, 0.74], [0.69, 0, 0]);                                                        // the parting
    for (const sx of [-1, 1]) { const end = sx > 0 ? -3.15 : -2.75;                                                                       // loose lengths falling forward over each shoulder onto the chest
      A(loft([{ y: 0.62, rx: 0.13, rz: 0.34, x: sx * 0.8, z: 0.24 }, { y: -0.3, rx: 0.16, rz: 0.33, x: sx * 0.9, z: 0.14 }, { y: -1.1, rx: 0.19, rz: 0.28, x: sx * 0.95, z: 0.22 }, { y: -1.72, rx: 0.23, rz: 0.2, x: sx * 1.02, z: 0.84 }, { y: -2.45, rx: 0.19, rz: 0.13, x: sx * 0.96, z: 1.27 }, { y: end, rx: 0.06, rz: 0.05, x: sx * (0.86 + (sx > 0 ? 0 : 0.1)), z: 1.3 }].reverse(), 6), hc);
      A(loft([{ y: -0.9, rx: 0.1, rz: 0.12, x: sx * 1.12, z: 0.3 }, { y: -1.66, rx: 0.12, rz: 0.12, x: sx * 1.3, z: 0.7 }, { y: end + 0.75, rx: 0.05, rz: 0.05, x: sx * 1.26, z: 1.16 }].reverse(), 5), shade(hc, 1.3)); }
    for (const sx of [-1, 1]) A(loft([{ y: 0.55, rx: 0.16, rz: 0.5, x: sx * 0.84, z: 0.1 }, { y: -0.4, rx: 0.2, rz: 0.52, x: sx * 0.92, z: -0.12 }, { y: -1.3, rx: 0.2, rz: 0.4, x: sx * 0.9, z: -0.42 }, { y: -2.1, rx: 0.12, rz: 0.22, x: sx * 0.84, z: -0.8 }], 6), hc);
    A(loft([{ y: 0.3, rx: 0.84, rz: 0.4, z: -0.66 }, { y: -0.5, rx: 0.98, rz: 0.42, z: -0.62 }, { y: -1.5, rx: 1.06, rz: 0.30, z: -0.86 }, { y: -2.6, rx: 1.08, rz: 0.24, z: -1.22 }, { y: -3.5, rx: 0.98, rz: 0.2, z: -1.3 }, { y: -3.9, rx: 0.6, rz: 0.1, z: -1.3 }], 8, { e: 0.85 }), hc);
  }
  if (spec.hair === 'bigCurls') {       // a big loose mop on top, clear of the ears
    shell({ fade: mix(hc, skin, 0.3), hl: HLN(0.70, 0.38, -0.46), th: () => 0.10 });
    curls(44, 0.33, 0.2, (s) => (s > 0.3 ? (spec.glasses ? 0.95 : 0.66) : s > -0.35 ? 0.66 : 0.1));      // round 8: with glasses the front curls sit a little higher, clear of the frame
    if (spec.glasses) for (let i = 0; i < 17; i++) { const a = (0.05 + 0.9 * i / 16) * Math.PI + (r() - 0.5) * 0.12, s = Math.sin(a), y = Math.max(0.6, Math.min(lerp(0.74, 0.86, r()), HLN(0.70, 0.38, -0.46)(s) + 0.16)), p = P(y), rad = 0.17 + 0.06 * r();      // round 9: a row of smaller curls along the front hairline, so no plain dark band shows under the raised curls (they stay well above the frames)
      A(ico(1, 0), i % 3 ? hc : shade(hc, 1.5), [(p.rx + 0.07) * Math.cos(a), y, p.z + (p.rz + 0.07) * s], [r() * 3, r() * 3, r() * 3], [U * rad, U * rad, U * rad]); }
  }
  if (spec.hair === 'tightCurls') {     // short tapered sides, a neat cap of tight curls on top
    shell({ fade: mix(hc, skin, 0.3), hl: spec.mullet ? ((h0) => (sv) => h0(sv) - 0.14 * clamp((-sv - 0.55) / 0.3, 0, 1) * (1 + 0.18 * Math.sin(sv * 41))) (HLN(0.78, 0.36, -0.5)) : HLN(0.78, 0.36, -0.5), th: (s, c, y) => (y > 0.5 ? 0.10 : 0.06) });
    curls(66, 0.245, 0.14, (s) => (s > 0.35 ? 0.6 : s > -0.3 ? 0.34 : spec.mullet && s < -0.75 ? -0.5 : -0.3));      // round 17 (critic): the mild mullet is the hair mass run a little lower down the nape, its curls carried down to an uneven edge
  }
  if (spec.cap) {                       // navy cap worn forward, curved peak
    const cc = spec.cap, cr = (y, t, ty) => { const p = P(Math.min(y, 1.2)); return { y, ty, rx: p.rx + t, rz: p.rz + t, z: p.z }; };
    A(loft([cr(0.44, 0.07, 0.17), cr(0.70, 0.10, 0.10), cr(1.0, 0.13, 0.04), { y: 1.30, rx: 0.52, rz: 0.62, z: -0.06 }, { y: 1.40, rx: 0.16, rz: 0.2, z: -0.06 }], 12, { e: HE }), cc);
    A(loft([cr(0.44, 0.085, 0.17), cr(0.50, 0.085, 0.17)], 12, { e: HE }), shade(cc, 0.8));                                                // the band at the bottom edge
    A(ico(0.07, 0), shade(cc, 0.8), [0, 1.42, -0.06]);
    A(ico(1, 1), shade(cc, 0.7), [0, 0.52, -1.03], null, [U * 0.3, U * 0.2, U * 0.06]); A(box(0.66, 0.085, 0.05), shade(cc, 0.62), [0, 0.37, -1.07]); A(box(0.09, 0.11, 0.06), '#15161A', [0.14, 0.37, -1.08]);   // the opening at the back, and the adjuster strap
    // the peak (round 6, critic on round 5 + his photo): a real brim with thickness (about 7mm), a rounded front edge, curving down to the front and more at the
    // sides, so from the front it shows as a clear visor. Top and underside are two grids; the outer edge is a rounded rim between them.
    { const NI = 24, NJ = 6, TH = 0.075, top = [], bot = [], rim = [], tri = [], rimTri = [];
      const P0 = (u, v) => { const an = Math.PI / 2 - u * 1.15, c = Math.cos(an), sn = Math.sin(an), sz = Math.abs(sn) ** HE, y0 = 0.47 + 0.17 * sz, pr = P(y0);      // the root runs along the cap's own lower edge, so it neither floats nor sinks into the head
        const x0 = (pr.rx + 0.075) * Math.sign(c) * Math.abs(c) ** HE, z0 = pr.z + (pr.rz + 0.075) * sz, len = 0.64 * Math.pow(Math.max(0, 1 - u * u), 0.7) + 0.02;      // round 7 (his note: far too long): about 60% of round 6
        const dx = u * 0.42, dz = 1, dl = Math.hypot(dx, dz), L = v * len;
        return new V3(x0 + dx / dl * L, y0 - 0.10 * L - 0.45 * L * L - 0.95 * u * u * L, z0 + dz / dl * L); };      // round 7: clearly curved, down to the front and much more at the sides, like a bent peak
      for (let i = 0; i <= NI; i++) { const u = i / NI * 2 - 1; for (let j = 0; j <= NJ; j++) { const v = j / NJ, p = P0(u, v), t = TH * (0.75 + 0.25 * (1 - u ** 8)); top.push(p.toArray()); bot.push([p.x, p.y - t, p.z]); } }      // round 7: one even thickness (no thin knife edge at the front)
      const W = NJ + 1, nb = (NI + 1) * W, id = (i, j) => i * W + j;
      for (let i = 0; i < NI; i++) for (let j = 0; j < NJ; j++) { const a = id(i, j), b = id(i + 1, j), c = id(i, j + 1), d = id(i + 1, j + 1);
        tri.push([a, c, b], [b, c, d]); rimTri.push([nb + a, nb + b, nb + c], [nb + b, nb + d, nb + c]); }
      // the rounded rim round the free edge (front and both ends): a middle row pushed out, so the edge reads round, not cut
      const edge = []; for (let i = 0; i <= NI; i++) edge.push([i, NJ]);
      const out = (i, j) => { const u = i / NI * 2 - 1, a = P0(u, 1), b = P0(u, 0.94); return a.sub(b).setY(0).normalize(); };
      const mid0 = nb * 2; const midP = []; edge.forEach(([i, j]) => { const k = id(i, j), t = TH * 0.75, p = new V3(...top[k]).add(new V3(0, -t / 2, 0)).addScaledVector(out(i, j), t * 0.55); midP.push(p.toArray()); });
      for (let e = 0; e < edge.length - 1; e++) { const k0 = id(edge[e][0], NJ), k1 = id(edge[e + 1][0], NJ), m0 = mid0 + e, m1 = mid0 + e + 1;
        rimTri.push([k0, m0, k1], [k1, m0, m1], [m0, nb + k0, m1], [m1, nb + k0, nb + k1]); }
      for (const i of [0, NI]) for (let j = 0; j < NJ; j++) { const a = id(i, j), c = id(i, j + 1), f = i === 0 ? 1 : 0;      // the two narrow ends, closed
        if (f) rimTri.push([a, nb + a, c], [c, nb + a, nb + c]); else rimTri.push([a, c, nb + a], [c, nb + c, nb + a]); }
      const all = [...top, ...bot, ...midP];
      A(poly(all, tri), shade(cc, 0.95)); A(poly(all, rimTri), shade(cc, 0.72)); }      // top in the cap's colour; underside and rim a shade darker, as cloth in shadow
  }
  // the head's own flat faces, for anything laid on the skin (beards, stubble): facet(y, a) = a point on them (the same two triangles per quad as the loft), onFace(y, a, k) = out along the face's normal by k
  const NS = 12;
  const facet = (y, a) => { let j = 0; while (j < HEAD.length - 2 && y > HEAD[j + 1][0]) j++; const t = clamp((y - HEAD[j][0]) / (HEAD[j + 1][0] - HEAD[j][0]), 0, 1);      // a point on the head's own flat faces (the same two triangles per quad as the loft)
    const aa = ((a % TAU) + TAU) % TAU, q = aa / TAU * NS, i = Math.min(NS - 1, Math.floor(q)), f = q - i;
    const vx = (jj, ii) => { const h = HEAD[jj], an = ii / NS * TAU, c = Math.cos(an), s = Math.sin(an); return new V3(h[1] * (h[0] <= -0.5 ? jaw : 1) * fw * Math.sign(c) * Math.abs(c) ** HE, h[0], h[3] + h[2] * Math.sign(s) * Math.abs(s) ** HE); };
    const A = vx(j, i), B = vx(j, i + 1), C = vx(j + 1, i), D = vx(j + 1, i + 1);
    return f + t <= 1 ? A.clone().addScaledVector(B.clone().sub(A), f).addScaledVector(C.clone().sub(A), t) : D.clone().addScaledVector(C.clone().sub(D), 1 - f).addScaledVector(B.clone().sub(D), 1 - t); };
  const onFace = (y, a, k) => { const c = facet(y, a), tu = facet(y, a + 0.02).sub(facet(y, a - 0.02)), tv = facet(y + 0.02, a).sub(facet(y - 0.02, a)), n = new V3().crossVectors(tv, tu).normalize(); return c.addScaledVector(n, k).toArray(); };   // then out along the face's normal by k
  if (spec.beard === 'full') {          // one blended piece laid on the face (11 Dec 2026, part 10a, his notes): sideburn, cheeks, jaw, chin and moustache are one surface, flat black.
    // Faded: paper thin at its top edge and up the sideburn (as thin as the buzzed hair under the cap, so the two meet with no step), thicker going down the cheek,
    // heaviest at the jaw and chin, then about 4cm below the chin. Side on, the front runs gently forward from the mouth to a slightly jutting chin, then back under to the throat.
    const bc = shade(HAIR.nearBlack, 0.85), lipC = mix(skin, '#A4564C', 0.55);
    const tab = (T, x) => { let i = 0; while (i < T.length - 2 && x > T[i + 1][0]) i++; return lerp(T[i][1], T[i + 1][1], clamp((x - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1)); };
    // its top edge by angle from straight ahead (degrees; the front of the ear is at about 84): moustache under the nose, the cheek line rising from the mouth corner
    // to the sideburn, the sideburn straight up in front of the ear to under the cap, then down under the ear lobe and along the jaw
    const TOP = [[0, -0.36], [12, -0.37], [20, -0.46], [26, -0.50], [34, -0.47], [46, -0.38], [58, -0.27], [68, -0.14], [73, 0.0], [76, 0.44], [83, 0.44], [86, -0.30], [92, -0.46], [97, -0.62]];      // round 2: the cheek line runs from the cheekbone to the mouth corner
    const yTop = (ph) => tab(TOP, ph), yLow = -0.95;
    const kOf = (y, ph) => { const d = Math.max(0, yTop(ph) - y), low = sm2((-0.45 - y) / 0.5), side = 1 - 0.4 * sm2((ph - 50) / 40), back = 1 - sm2((ph - 76) / 12);
      const mo = ph < 30 ? 0.13 * Math.exp(-(((y + 0.52) / 0.11) ** 2)) * (1 - sm2((ph - 18) / 12)) : 0;      // the moustache's lower edge hangs a little over the lip
      return 0.006 + (0.01 + (0.012 + 0.12 * low * side) * sm2(d / 0.32) + mo) * back; };
    // round 3b (11 Dec 2026, his note: the beard grows FORWARD as one solid mass). From the lower lip down it is a set of rings traced from his side photo
    // (scaled so eye to under-nose and nose tip match the head): each row = [y, front z, width factor]. Side on, the front runs from the lower lip forward and down
    // to just past the nose tip (z 1.22), then a broad blunt bottom runs back to the throat. Above y0 the thin faded layer on the cheek and the sideburn stays as before.
    // round 4 (11 Dec 2026): ONE piece. Each column of the beard runs from its top edge down the face, then on round the mass and back under to the throat.
    // Below the lower lip every point is the face layer or the mass, whichever sits further out, with a soft blend between them, so there is no shelf, dip or band.
    // PROF = the mass, top to back: [y, front z, half width]. Side on, its front runs in one curve from under the lower lip forward and down to just past the nose tip
    // (z 1.22), then round a curved bottom and back up to the throat (traced from his side photo). Front on, it narrows below the jaw into a U.
    const y0 = -0.70, PROF = [[-0.72, 0.945, 0.67], [-0.77, 0.99, 0.665], [-0.83, 1.045, 0.66], [-0.9, 1.1, 0.65], [-0.97, 1.15, 0.635], [-1.04, 1.19, 0.605], [-1.11, 1.22, 0.56], [-1.17, 1.235, 0.51], [-1.23, 1.21, 0.44], [-1.28, 1.15, 0.36], [-1.32, 1.07, 0.28], [-1.345, 0.97, 0.21], [-1.355, 0.86, 0.18], [-1.345, 0.74, 0.22], [-1.31, 0.64, 0.3], [-1.26, 0.56, 0.38], [-1.19, 0.49, 0.46], [-1.09, 0.44, 0.52]];      // [y, front z, half width]: front on, a U that is widest at the jaw
    const BACK = [[0, -0.9], [0.44, -1.09], [0.49, -1.19], [0.56, -1.26], [0.64, -1.31], [0.74, -1.345], [0.86, -1.355], [2, -1.355]];      // the underside rises towards the throat, so side on it curves back up (no flat bottom)
    const PHS = [0, 6, 12, 18, 24, 30, 37, 44, 51, 58, 64, 69, 73, 76, 79, 82, 85, 87];
    const cols = [...PHS.slice(1).reverse().map((v) => -v), ...PHS], NR = 6, pos = [], idx = [], zc = 0.2, W0 = jaw / 1.02, EX = 8 / 3;
    for (const ph of cols) { const ap = Math.abs(ph), a = Math.PI / 2 - ph * Math.PI / 180, yt = Math.max(yTop(ap), y0 + 0.02), col = [], ca = Math.cos(a), sa = Math.sin(a), dx = ca, dz = sa;
      for (let j = 0; j <= NR; j++) { const y = lerp(y0, yt, (j / NR) ** 1.15); col.push(onFace(y, a, kOf(y, ap))); }
      const lift = 0.85 * sm2((ap - 15) / 65), ring = PROF.map(([y0r, zf, wf], i) => { const y = y0r + Math.max(0, -0.95 - y0r) * lift, W = W0 * wf, D = zf - zc, rm = 1 / (Math.abs(dx / W) ** EX + Math.abs(dz / D) ** EX) ** (1 / EX), pm = new V3(dx * rm, y, zc + dz * rm); pm.y = Math.max(pm.y, tab(BACK, pm.z));
        if (y < -1.0 || i > 10) return pm.toArray();
        const pf = new V3(...onFace(y, a, kOf(y, ap))), rf = (pf.x) * dx + (pf.z - zc) * dz, t = sm2((rm - rf) / 0.1 + 0.5);
        return pf.lerp(pm, t).toArray(); });
      pos.push(...ring.reverse(), ...col); }      // the first rows follow the face layer at the lower lip, so the mass grows straight out of it (no shelf)
    const R = NR + 1 + PROF.length; for (let i = 0; i < cols.length - 1; i++) for (let j = 0; j < R - 1; j++) { const a = i * R + j, b = a + R, c = a + 1, d = b + 1; idx.push([a, b, c], [c, b, d]); }
    A(poly(pos, idx), bc);
    { const yl = -0.66; A(box(0.24, 0.075, 0.05), lipC, [0, yl, 0.985]); A(box(0.26, 0.02, 0.05), shade(skin, 0.42), [0, yl + 0.04, 0.975]); }      // the lower lip shows above where the beard grows forward (as his photo)
  }
  if (spec.beard === 'short') {         // a short dark beard, a few millimetres thick, covering the jaw, chin and upper lip
    const bc = mix(hc, skin, 0.3), e = 0.015, f = 0.62, ch = spec.chin || 0;      // round 23 (item 71): ch = beard over the chin and under it, joining the two sides      // round 22 (item 69, his note: too thick and heavy): a trimmed beard: lighter, and about 60% of the old bulk in front of the face (f), closer to the skin (e)
    A(loft([{ y: -1.04, rx: 0.34 * jaw + e, rz: 0.22, z: 0.50 + 0.10 * f + e }, { y: -0.86, rx: 0.60 * jaw + e, rz: 0.42, z: 0.32 + 0.12 * f + e }, { y: -0.55, rx: 0.74 * jaw + e, rz: 0.62, z: 0.14 + 0.14 * f + e }, { y: -0.30, ty: -0.22, rx: 0.79 * jaw + e, rz: 0.68, z: 0.10 + 0.14 * f + e }], 12, { e: HE }), bc);
    if (ch) { const ring = (y, t) => { const p = P(y), dz = 0.12; return { y, rx: p.rx + e + t * 0.4, rz: p.rz - dz + t, z: p.z + dz }; };      // a shell round the chin: just past the skin at the front by t, thinner at the sides
      A(loft([ring(-1.075, ch * 0.6), ring(-1.0, ch), ring(-0.86, ch), ring(-0.72, ch * 0.8), ring(-0.66, ch * 0.3)], 12, { e: HE }), bc); }
    if (CHJ && spec.beard === 'short') { const ring = (y, t) => { const p = P(y), dz = 0.12; return { y, rx: p.rx + e + t * 0.4, rz: p.rz - dz + t, z: p.z + dz }; };      // round 23b (his note: just connect at the chin, low, not up toward the lower lip): a thin join under and at the point of the chin only
      A(loft([ring(-1.075, CHJ.t * 0.6), ring(-1.02, CHJ.t), ring(CHJ.y0 + 0.02, CHJ.t * 0.8), ring(CHJ.y0, 0.0)], 12, { e: HE }), bc); }
    A(box(0.50, 0.09, 0.06), bc, [0, -0.45, 0.885]); for (const sx of [-1, 1]) A(box(0.08, 0.18, 0.06), bc, [sx * 0.28, -0.55, 0.88], [0, sx * 0.3, sx * 0.25]);
    A(box(0.36, 0.085, 0.06), mix(skin, '#8E4B40', 0.35), [0, -0.60, 0.93]); A(box(0.3, 0.024, 0.065), shade(skin, 0.5), [0, -0.59, 0.931]);
  }
  if (spec.beard === 'stubble' || spec.beard === 'mo') { const mo = spec.beard === 'mo';      // round 15: 'mo' = a moustache only, painted on the skin's own faces the same way as the stubble
    // short stubble (reference photo, 10 Dec 2026): near-black, one even shade. One joined patch laid on the face itself: its top edge runs up into the
    // sideburn (under the hair, so no skin gap), down the cheek in one line to the mouth corner, across the top lip as a thin moustache; behind the sideburn it drops down the back of the jaw.
    // round 7 (11 Dec 2026, his note on round 6: stubble only, never a beard): round 5's patch, thinned to a skin-tight shell (about a quarter of round 5's lift), its lower edge on
    // the jaw line: the chin at the front, rising to the angle of the jaw under the ear, so nothing hangs below the jaw.
    const jawC = { mat: VC_ON_SKIN, col: mo ? hc : mix(skin, hc, 0.48) }      /* round 20 (critic: it read as lips): his hair colour, its top edge up against the base of the nose */, e0 = 0;      // round 8 (critic: the shell read as a black beard block): no raised shell at all; the head's own jaw, chin and lip faces
    // are tinted a mid-tone about halfway from skin to hair, drawn on the skin's own planes with a depth offset (the usual game way of doing stubble)
    const tab5 = (T, x) => { let i = 0; while (i < T.length - 2 && x > T[i + 1][0]) i++; return lerp(T[i][1], T[i + 1][1], clamp((x - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1)); };
    const yTop = mo ? (ph) => (ph < 17 ? -0.29 : -0.345)      /* round 19 (his note: short, medium density, ends level): a short even band, level all the way to the mouth corners */ :      /* round 18 (his note: it read as a mouth): the moustache fills the top lip from just under the nose, thick in the middle, tapering to the corners, with a strip of skin left above the mouth line */ (ph) => { if (ph < 18) return -0.47; if (ph < 26) return lerp(-0.47, -0.53, (ph - 18) / 8); if (ph < 30) return lerp(-0.53, -0.50, (ph - 26) / 4);      // ph = degrees from straight ahead
      if (ph <= 66) return lerp(-0.50, 0.13, (ph - 30) / 36); if (ph <= 82) return 0.13;      // up the cheek in one line and on up the sideburn (round 8: the lower sideburn is stubble, so hair, sideburn and stubble join by colour), tucked under the hair's lower edge
      return tab5([[82, 0.13], [86, -0.2], [91, -0.52], [96, -0.74], [99, -0.8]], ph); };      // the back edge: down the back of the jaw from the sideburn (nothing wraps behind the ear)
    const yBot = mo ? (ph) => (ph < 17 ? -0.405 + 0.03 * sm2(ph / 17) : -0.345)      /* round 21 (his note: a real moustache, not a line): its lower edge fullest in the middle, ending level at the mouth corners */      /* round 19: past the corner both edges meet at mid-height, so the ends close level (no downward tails) */ : (ph) => lerp(-1.05, -0.8, sm2((ph - 25) / 75));            // the lower edge follows the jaw line, from the chin up to the angle of the jaw
    // Built from the head's own flat faces: each face is cut to the stubble's outline (in angle and height) and lifted off the skin along its own normal, so the
    // shell is parallel to the skin everywhere and never cuts into it, however thin.
    const slab = (yTop, yBot, step, paint) => {
    const pos = [], nrm = [], tri = [], dA = TAU / NS, out0 = (P) => P.clone().sub(new V3(0, P.y, 0.1));
    const clip = (pg, a, b, c) => { const out = []; for (let k = 0; k < pg.length; k++) { const P1 = pg[k], P2 = pg[(k + 1) % pg.length], s1 = a * P1[0] + b * P1[1] + c, s2 = a * P2[0] + b * P2[1] + c;
      if (s1 >= 0) out.push(P1); if ((s1 >= 0) !== (s2 >= 0)) { const t = s1 / (s1 - s2); out.push([P1[0] + (P2[0] - P1[0]) * t, P1[1] + (P2[1] - P1[1]) * t]); } } return out; };
    const cut = (pg, P1, P2, inside) => { const a = -(P2[1] - P1[1]), b = P2[0] - P1[0], c = -(a * P1[0] + b * P1[1]), sg = a * inside[0] + b * inside[1] + c >= 0 ? 1 : -1; return clip(pg, a * sg, b * sg, c * sg); };
    const V = (jj, ii) => { const h = HEAD[jj], an = ii * dA, c = Math.cos(an), sn = Math.sin(an); return new V3(h[1] * (h[0] <= -0.5 ? jaw : 1) * fw * Math.sign(c) * Math.abs(c) ** HE, h[0], h[3] + h[2] * Math.sign(sn) * Math.abs(sn) ** HE); };
    for (let ph0 = -115; ph0 < 115; ph0 += step) { const ph1 = ph0 + step, yt0 = yTop(Math.abs(ph0)), yt1 = yTop(Math.abs(ph1)), yb0 = yBot(Math.abs(ph0)), yb1 = yBot(Math.abs(ph1));
      if (yt0 <= yb0 + 1e-4 && yt1 <= yb1 + 1e-4) continue;
      let a0 = Math.PI / 2 - ph1 * Math.PI / 180, a1 = Math.PI / 2 - ph0 * Math.PI / 180; if (a1 <= 1e-9) { a0 += TAU; a1 += TAU; }      // the head's angle runs the other way to ph
      const trap = [[a1, yb0], [a0, yb1], [a0, Math.max(yt1, yb1)], [a1, Math.max(yt0, yb0)]], mid = [(a0 + a1) / 2, (yb0 + yb1 + Math.max(yt0, yb0) + Math.max(yt1, yb1)) / 4];
      for (let i = Math.floor(a0 / dA + 1e-9); i * dA < a1 - 1e-9; i++) for (let j = 0; j < HEAD.length - 1; j++) {
        const qa0 = i * dA, qy0 = HEAD[j][0], qy1 = HEAD[j + 1][0];
        if (qy1 <= Math.min(yb0, yb1) || qy0 >= Math.max(yt0, yt1)) continue;
        const A0 = V(j, i), B0 = V(j, i + 1), C0 = V(j + 1, i), D0 = V(j + 1, i + 1);
        for (const half of [0, 1]) {      // the two triangles of the head's quad (split on f + t = 1, as the loft)
          const T3 = half ? [[qa0 + dA, qy0], [qa0 + dA, qy1], [qa0, qy1]] : [[qa0, qy0], [qa0 + dA, qy0], [qa0, qy1]];
          let pg = T3.slice(); for (let k = 0; k < 4 && pg.length; k++) pg = cut(pg, trap[k], trap[(k + 1) % 4], mid);
          if (pg.length < 3) continue;
          const C3 = half ? [B0, D0, C0] : [A0, B0, C0], n = new V3().crossVectors(C3[1].clone().sub(C3[0]), C3[2].clone().sub(C3[0])).normalize();
          if (n.dot(out0(C3[0])) < 0) n.negate();
          const base = pos.length;
          pg.forEach(([aa, yy]) => { const f = clamp((aa - qa0) / dA, 0, 1), t = clamp((yy - qy0) / (qy1 - qy0), 0, 1);      // the point on this one triangle
            const pt = half ? D0.clone().addScaledVector(C0.clone().sub(D0), 1 - f).addScaledVector(B0.clone().sub(D0), 1 - t) : A0.clone().addScaledVector(B0.clone().sub(A0), f).addScaledVector(C0.clone().sub(A0), t);
            pos.push(pt.toArray()); nrm.push(n); });
          for (let k = 1; k < pg.length - 1; k++) { const t3 = [base, base + k, base + k + 1], P0 = new V3(...pos[t3[0]]), nn = new V3().crossVectors(new V3(...pos[t3[1]]).sub(P0), new V3(...pos[t3[2]]).sub(P0));
            if (nn.dot(n) < 0) t3.reverse(); tri.push(t3); }      // every piece faces out
        } } }
    if (e0 > 0) { const key = (q) => q.map((v) => Math.round(v * 2e4)).join(), sum = new Map();      // where pieces meet on a fold, both lift along the mean of their normals, so no hairline of skin shows between them
      pos.forEach((q, k) => { const kk = key(q); if (!sum.has(kk)) sum.set(kk, []); const L = sum.get(kk); if (!L.some((m) => m.dot(nrm[k]) > 0.9999)) L.push(nrm[k]); });
      pos.forEach((q, k) => { const L = sum.get(key(q)), m = L.reduce((acc, v) => acc.add(v), new V3()).normalize(); pos[k] = new V3(...q).addScaledVector(m, e0).toArray(); }); }
    A(poly(pos, tri), paint); };
    if (!mo) slab(yTop, yBot, 5, jawC);
    else { const dr = spec.moV ? PK.moDrop : 0, MO = { top: -0.345 - dr, bot: -0.47 - dr, W: spec.moV ? PK.moW : 18, tip: 0.024 }, mid = (MO.top + MO.bot) / 2, core = '#2B211B';      // round 23 (item 71): a touch lower (dr), wider (W), ends sloping down a little (sl)
      const sl = (ph) => (spec.moV ? -PK.moSlope * sm2((ph - (MO.W - 9)) / 9) : 0);      // round 22 (his pick B, medium): under the nose with a skin gap, level blunt ends, dark brown-black, a lighter broken top edge
      const end = (ph, y) => (ph <= MO.W ? y : mid), zig = (ph) => Math.abs((ph / 2.5) % 2 - 1);      // ends close square inside half a degree (no points); zig = a 0..1 saw for the broken top edge
      slab((ph) => end(ph, MO.top - MO.tip + sl(ph)), (ph) => end(ph, MO.bot - 0.012 * (1 - sm2(ph / MO.W)) + 0.02 * sm2((ph - MO.W + 2) / 2) + sl(ph)), 0.5, { mat: VC_ON_SKIN, col: core });
      slab((ph) => (ph <= MO.W ? MO.top - MO.tip * 0.75 * zig(ph) + sl(ph) : mid), (ph) => (ph <= MO.W ? MO.top - MO.tip + sl(ph) : mid), 0.5, { mat: VC_ON_SKIN, col: mix(core, skin, 0.38) }); }
    { const h = HEAD[0], pv = [], pf = []; for (let i = 0; i < NS; i++) { const an = i / NS * TAU, c = Math.cos(an), sn = Math.sin(an); pv.push([h[1] * jaw * fw * Math.sign(c) * Math.abs(c) ** HE, h[0] - e0, h[3] + h[2] * Math.sign(sn) * Math.abs(sn) ** HE]); }
      pv.push([0, h[0] - e0, h[3]]); for (let i = 0; i < NS; i++) pf.push([NS, (i + 1) % NS, i]); if (!mo) A(poly(pv, pf), jawC); }      // the small flat under the chin: the head's own cap, skin-tight, same shade
    if (!mo) { A(box(0.30, 0.085, 0.06), mix(skin, '#8E4B40', 0.35), [0, -0.60, 0.88]); A(box(0.26, 0.024, 0.05), shade(skin, 0.5), [0, -0.59, 0.889]); }      // the lip sits clear in front of the stubble (no specks)
  }
  if (spec.ratTail) {                   // ONE curly rat's tail (11 Dec 2026, part 10a, his note): it starts at the nape behind the ears, under the buzzed back of the head, and hangs down the
    // neck to the upper back. Built from two runs of small rough curls twisting round each other, so the edges are bumpy and it reads as one textured tail, never a block or a row of locks.
    const tc = shade(HAIR.nearBlack, 0.9), tl = shade(HAIR.nearBlack, 1.4), path = [[-0.05, -0.93], [-0.35, -0.82], [-0.7, -0.74], [-1.05, -0.73], [-1.4, -0.79], [-1.75, -0.86], [-2.05, -0.92], [-2.3, -0.96]];
    const at = (s) => { const f = s * (path.length - 1), i = Math.min(path.length - 2, Math.floor(f)), t = f - i; return [lerp(path[i][0], path[i + 1][0], t), lerp(path[i][1], path[i + 1][1], t)]; };
    const N = 24; let tw = 0; for (let i = 0; i < N; i++) { const s = i / (N - 1), [y, z] = at(s), w = lerp(0.15, 0.07, s) * (i === 0 ? 0.8 : 1); tw += 1.1 + r() * 1.6;      // an uneven twist, so the curls never line up like a plait
      for (const side of [0, 2.3 + r() * 1.5]) { const sz = 0.75 + r() * 0.45, x = Math.cos(tw + side) * w * 0.55 + 0.025 * Math.sin(s * 7), dz = Math.sin(tw + side) * w * 0.4;
        A(ico(1, 0), r() < 0.2 ? tl : tc, [x, y + (r() - 0.5) * 0.04, z - dz], [r() * 3, r() * 3, r() * 3], [U * w * sz, U * w * sz * 0.85, U * w * sz * 0.8]); } }
  }
}

// ---------- feet ----------
function footGeo(H, fw, k) {       // heel at the back, toes forward (+z), sole flat on y = 0
  const R = [[-0.045, 0.016, 0.012], [-0.032, 0.024, 0.026], [-0.004, 0.026, 0.029], [0.04, 0.031, 0.017], [0.085, 0.034, 0.011], [0.106, 0.026, 0.007]];
  const g = loft(R.map((q) => ({ y: q[0] * H * k, rx: q[1] * H * fw * k, rz: q[2] * H * k, z: -q[2] * H * k })), 8, { e: 0.8 }); g.rotateX(Math.PI / 2); return g;
}
function addFoot(bt, spec, H, fw, skinPaint, lr) {
  const kind = spec.feet || 'bare', sc = spec.shoeCol || '#333333';
  if (kind === 'shoes') {                                                                             // low black shoes: a dark sole, a closed upper with a heel cup, laces barely lighter
    bt.add(footGeo(H, fw, 1.075), mix(sc, '#ffffff', 0.03), null, null, [1, 0.17, 1]); bt.add(footGeo(H, fw, 1.06), sc, [0, H * 0.008, 0], null, [1, 0.8, 1]);      // upper squashed so the collar sits low round the ankle; the sole follows the shoe's outline, about 5mm proud of it
    bt.add(box(H * 0.046 * fw, H * 0.026, H * 0.024), sc, [0, H * 0.021, -H * 0.026]);
    bt.add(box(H * 0.022 * fw, H * 0.004, H * 0.04), mix(sc, '#ffffff', 0.035), [0, H * 0.044, H * 0.04], [0.45, 0, 0]);
    if (spec.socks) { const r0 = lr * 0.46 + H * 0.003;                                                // short ankle socks, showing a few centimetres above the shoe
      bt.add(loft([{ y: H * 0.05, rx: r0, rz: r0 * 1.06 }, { y: H * 0.08, rx: r0 * 1.02, rz: r0 * 1.08 }, { y: H * 0.088, rx: r0 * 1.0, rz: r0 * 1.05 }], 8), spec.socks); } }
  else if (kind === 'slides') { const lift = H * 0.011;                                               // pool slides: a thick sole and one broad band over the foot
    bt.add(footGeo(H, fw, 1), skinPaint, [0, lift, 0]); bt.add(box(H * 0.068 * fw, H * 0.011, H * 0.166), sc, [0, H * 0.0055, H * 0.031]);
    bt.add(box(H * 0.076 * fw, H * 0.034, H * 0.052), sc, [0, lift + H * 0.016, H * 0.056], [0.1, 0, 0]); }
  else { const lift = kind === 'bare' ? 0 : H * 0.008; bt.add(footGeo(H, fw, 1), skinPaint, [0, lift, 0]);
    if (kind !== 'bare') { bt.add(box(H * 0.06 * fw, H * 0.008, H * 0.156), sc, [0, H * 0.004, H * 0.031]); bt.add(box(H * 0.068 * fw, H * 0.007, H * 0.014), sc, [0, lift + H * 0.031, H * 0.052], [0.3, 0, 0]); }
    if (kind === 'sandals') bt.add(box(H * 0.062 * fw, H * 0.007, H * 0.012), sc, [0, lift + H * 0.05, -H * 0.012]); }
}

// ---------- baby ----------
function makeBaby(b, side) {
  const g = new THREE.Group(), h = b.h, sk = b.skin, bt = batcher(g), v = (x, y, z) => new V3(x * h, y * h, z * h), F = b.fat || 1;      // round 23 (item 71): F = chubbier body and limbs
  bt.add(loft([{ y: 0, rx: 0.055, rz: 0.05 }, { y: 0.035, rx: 0.102, rz: 0.097 }, { y: 0.10, rx: 0.104, rz: 0.098 }, { y: 0.19, rx: 0.094, rz: 0.086 }, { y: 0.255, rx: 0.08, rz: 0.07 }, { y: 0.295, rx: 0.045, rz: 0.045 }].map((q) => ({ y: q.y * h, rx: q.rx * h * F, rz: q.rz * h * F })), 8), b.suit);
  bt.add(loft([{ y: -0.004, rx: 0.06, rz: 0.055 }, { y: 0.035, rx: 0.108, rz: 0.103 }, { y: 0.085, rx: 0.109, rz: 0.103 }, { y: 0.095, rx: 0.1, rz: 0.094 }].map((q) => ({ y: q.y * h, rx: q.rx * h * F, rz: q.rz * h * F })), 8), b.nappy);
  for (const sx of [-1, 1]) {
    const out = sx === side, hip = v(sx * 0.055, 0.055, 0.04);                                                                          // out = the baby's limb on the outside (away from the parent's body)
    const knee = hip.clone().add((out ? new V3(sx * 0.3, -0.38, 0.87) : new V3(sx * 0.8, -0.35, 0.48)).normalize().multiplyScalar(0.15 * h)), foot = knee.clone().add((out ? new V3(sx * 0.02, -0.97, 0.22) : new V3(sx * 0.1, -0.97, 0.12)).normalize().multiplyScalar(0.14 * h));
    bt.seg(hip, knee, 0.05 * h * F, sk); bt.seg(knee, foot, 0.04 * h * F, sk); bt.add(ico(0.04 * h * F, 0), sk, [foot.x, foot.y - 0.03 * h, foot.z + 0.022 * h], null, [0.9, 0.8, 1.5]);
    const shd = v(sx * 0.088, 0.245, 0.005), el = shd.clone().add((out ? new V3(-sx * 0.2, -0.2, 0.95) : new V3(sx * 0.25, 0.35, 0.9)).normalize().multiplyScalar(0.10 * h)), hand = el.clone().add((out ? new V3(-sx * 0.6, 0.3, 0.75) : new V3(sx * 0.1, 0.5, 0.85)).normalize().multiplyScalar(0.10 * h));   // outside arm: hand on the parent's chest; the other up on the shoulder
    bt.seg(shd, el, 0.036 * h * F, b.suit); bt.seg(el, hand, 0.03 * h * F, sk); bt.add(ico(0.033 * h * F, 0), sk, [hand.x, hand.y, hand.z]);
  }
  bt.flush();
  const head = new THREE.Group(), R = 0.105 * h * (b.headK || 1); head.position.y = 0.295 * h + R * 0.9; g.add(head); const hb = batcher(head);      // round 22 (item 69): headK = a bigger baby head
  hb.add(ico(R, 1), sk, null, null, [1, 1.0, 1.04]); hb.add(ico(R * 0.62, 0), sk, [0, -R * 0.42, R * 0.3], null, [1.25, 0.8, 1]);                  // round head, chubby cheeks
  for (const sx of [-1, 1]) { if (b.bigEyes) { hb.add(box(R * 0.34, R * 0.36, R * 0.1), '#1E1714', [sx * R * 0.37, R * 0.04, R * 0.93], [0, sx * 0.36, 0]); hb.add(box(R * 0.09, R * 0.09, R * 0.04), '#F4F1EC', [sx * R * 0.33 + R * 0.06, R * 0.12, R * 0.99], [0, sx * 0.36, 0]); }      // round 22 (item 69): big dark eyes, each with a small light catch
    else hb.add(box(R * 0.2, R * 0.2, R * 0.1), '#1E1714', [sx * R * 0.36, R * 0.0, R * 0.95], [0, sx * 0.35, 0]); hb.add(ico(R * 0.2, 0), sk, [sx * R * 0.98, -R * 0.05, 0], null, [0.6, 1, 0.8]);
    if (b.cheeks) hb.add(ico(R * 0.5, 1), mix(sk, '#E39A8A', 0.18), [sx * R * 0.56, -R * 0.42, R * 0.5], null, [1, 0.92, 0.9]); }      // round 22 (item 69): really big round cheeks, a touch rosy
  hb.add(ico(R * 0.13, 0), shade(sk, 0.95), [0, -R * 0.22, R * 1.03]); hb.add(box(R * 0.24, R * 0.05, R * 0.05), shade(sk, 0.7), [0, -R * 0.5, R * 0.93]);
  if (b.hair === 'cap') { const cg = new THREE.SphereGeometry(R * 1.07, 12, 5, 0, TAU, 0, Math.PI * b.capA); hb.add(cg, b.hairCol, [0, R * 0.01, -R * 0.03], [-0.3, 0, 0]); hb.add(ico(R * 0.16, 0), b.hairCol, [0, R * 0.99, R * 0.3], null, [1, 0.6, 1.2]); }      // round 23 (item 71): short baby hair, a close cap (capA = how far down it comes)
  else if (b.hair === 'mop') { const cg = new THREE.SphereGeometry(R * 1.09, 8, 4, 0, TAU, 0, Math.PI * 0.52); hb.add(cg, b.hairCol, [0, R * 0.02, -R * 0.04], [-0.32, 0, 0]); hb.add(ico(R * 0.3, 0), b.hairCol, [R * 0.2, R * 0.8, R * 0.62]); hb.add(ico(R * 0.26, 0), b.hairCol, [-R * 0.3, R * 0.86, R * 0.5]); }
  else { const cg = new THREE.SphereGeometry(R * 1.045, 8, 3, 0, TAU, 0, Math.PI * 0.42); hb.add(cg, b.hairCol, [0, R * 0.01, -R * 0.03], [-0.3, 0, 0]); hb.add(ico(R * 0.2, 0), b.hairCol, [0, R * 0.98, R * 0.36], null, [1, 0.7, 1.3]); }
  hb.flush(); g.userData.head = head; return g;
}

// ---------- a person ----------
export function makePerson(spec) {
  const H = spec.h, B = spec.bulk ? (() => { const k = spec.bulk, b = Object.assign({}, BUILD[spec.build]); b.arm *= k; b.d *= lerp(1, k, 0.6); b.sh *= lerp(1, k, 0.4); b.delt = 1 + (b.delt - 1) * k; b.trap *= lerp(1, k, 0.5); b.pec *= k; b.leg *= lerp(1, k, 0.5); return b; })() : BUILD[spec.build], U = H * 0.062,      /* round 23 (item 71): bulk = less muscle (arms, chest depth, delts, traps, pecs; shoulders and legs a little) */ g = new THREE.Group(); g.name = spec.id;
  const skin = spec.skin, ink = spec.tattoos ? tattooMaterial(skin) : null, bare = ink || skin, topCol = spec.top, shirt = !!topCol, shortsCol = spec.shorts, shortsP = (seed) => (spec.mottle ? mottled(spec.mottle, seed) : shortsCol);      // round 22: mottled shorts when the spec lists the greens
  const sh = H * B.sh, d = H * B.d, hipW = sh * B.hip, neckR = U * B.neck, hipY = H * 0.51;
  const pec = shirt ? B.pec * 0.5 : B.pec, cleft = shirt ? 0 : 0.5;
  const pecF = (k) => (a) => { const s = Math.sin(a); if (s <= 0) return 1; const q = (a - Math.PI / 2) / 0.3; return 1 + pec * k * Math.pow(s, 1.3) * (1 - cleft * Math.exp(-q * q)); };

  const root = new THREE.Group(); g.add(root);
  const body = new THREE.Group(); body.position.y = hipY; root.add(body);                 // upper body, turns about the hips
  const ub = new THREE.Group(); ub.position.y = -hipY; body.add(ub); const bb = batcher(ub), rb = batcher(root);

  // torso: hips, waist, ribs, chest shelf, shoulders, base of neck
  let T = [{ y: 0.455, rx: hipW * 0.55, rz: d * 0.6 }, { y: 0.485, rx: hipW * 0.98, rz: d * 0.86 }, { y: 0.53, rx: hipW, rz: d * 0.9 }, { y: 0.60, rx: sh * B.waist, rz: d * B.wd },
    { y: 0.665, rx: sh * lerp(B.waist, 1, 0.6), rz: d * 0.93 }, { y: 0.728, rx: sh * 0.97, rz: d * 0.96 }, { y: 0.738, rx: sh * 0.985, rz: d, f: pecF(1) }, { y: 0.775, rx: sh, rz: d * 0.97, f: pecF(0.72) },
    { y: 0.808, rx: sh * 0.97, rz: d * 0.8, f: pecF(0.2) }, { y: 0.827, rx: sh * B.trap, rz: Math.max(d * 0.56, neckR * 1.3) }, { y: 0.842, rx: neckR * 1.12, rz: neckR * 1.05, z: -U * 0.08 }];
  if (spec.dress) T = [{ y: 0.31, rx: hipW * 1.36, rz: d * 1.42 }, { y: 0.42, rx: hipW * 1.2, rz: d * 1.16 }, { y: 0.53, rx: hipW * 1.05, rz: d * 0.96 }].concat(T.slice(3));
  if (spec.fitted) T.forEach((r) => { if (r.y === 0.665) r.rz = d * 0.95; if (r.y === 0.728) { r.rz = d * 0.99; r.f = pecF(0.8); } if (r.y === 0.842) { r.rx = neckR; r.rz = neckR * 0.98; } });      // round 9: under the fitted tee the top of the torso closes onto the neck (hidden), so the neckline can sit higher and closer      // round 6: under a fitted tee the chest eases out over the ribs (no step that reads as a stripe)
  if (B.chest) T.forEach((r) => { if (r.y >= 0.66 && r.y < 0.82) r.rz *= lerp(1, B.chest, r.y < 0.70 ? 0.5 : r.y > 0.80 ? 0.25 : 1); if (r.y === 0.808) r.rz = d; if (!spec.top && r.y === 0.728) r.rx = sh * 1.07; if (!spec.top && r.y === 0.738) r.rx = sh * 1.06; if (!spec.top && r.y === 0.665) r.rx = sh * 0.99;      /* round 20 (critic: the V hid behind the arms): the lats stand out just under the armpits, and the taper starts there */ if (r.y === 0.827) { r.rz = lerp(d * 0.95, neckR * 1.05, 0.5); r.z = -U * 0.04; } });      // round 18 (his note: the collarbones stuck out): the ring where the chest meets the neck no longer juts past the chest below it, so the chest slopes straight up into the neck      // a deeper chest for builds that set it (p4, round 3); hips and shorts untouched
  if (spec.smallCollar) T.forEach((r) => { if (r.y === 0.60) r.rx = sh * 0.94; if (r.y === 0.665) r.rx = sh * 0.955; if (r.y === 0.728) r.rx = sh * 0.98; });      // round 18 (his note: the shirt read as hourglass hips): straight sides from the chest down, the V only from the shoulders
  if (spec.teeK) T.forEach((r) => { if (r.y >= 0.60 && r.y <= 0.808) { r.rx *= spec.teeK; r.rz *= spec.teeK; } });      // round 23 (item 71): a slightly looser tee (the body under it is hidden)
  const vt = spec.vt || 0;      // round 22 (item 69): a visible V for every man but p4: the waist and hips drawn in, the lats a touch wider, each in his own build
  const loose = shirt && !spec.fitted;      // under a loose shirt the hem has to cover the shorts, so the V comes mostly from wider lats and chest, tapering straight down to the hem (no hourglass)
  if (vt) T.forEach((r) => { if (r.y === 0.60) r.rx *= 1 - (loose ? 0.04 : 0.13) * vt; if (r.y === 0.665) r.rx *= 1 - (loose ? 0.03 : 0.07) * vt; if (r.y === 0.53 || r.y === 0.485) r.rx *= 1 - (loose ? 0.07 : 0.05) * vt; if (r.y === 0.728 || r.y === 0.738) r.rx *= 1 + (loose ? 0.06 : 0.035) * vt; if (loose && r.y === 0.775) r.rx *= 1 + 0.03 * vt; });
  T.forEach((r) => { r.y *= H; });
  const at = (yH, k) => { const r = ringAt(T, yH * H); return { y: r.y, rx: r.rx * k, rz: r.rz * r.k * k, z: r.z }; };
  const frontZ = (yH, x) => { const r = ringAt(T, yH * H); return r.z + r.rz * r.k * Math.sqrt(Math.max(0, 1 - (x / r.rx) * (x / r.rx))); };
  const TL = spec.dress ? T : T.map((r) => (r.y < 0.535 * H ? Object.assign({}, r, spec.wide && !shirt && r.y < 0.5 * H ? { rx: r.rx * 0.08, rz: r.rz * 0.08 } : { rx: r.rx * (spec.wide && !shirt ? 0.78 : 0.9), rz: r.rz * (spec.wide && !shirt ? 0.8 : 0.9) }) : spec.wide && !shirt && r.y < 0.62 * H ? Object.assign({}, r, { rx: r.rx * 0.91 }) : spec.wide && !shirt && r.y < 0.7 * H ? Object.assign({}, r, { rx: r.rx * 0.92 }) : r));      // round 19 (his note: a straight box from the front): a clear V, the ribs and waist narrowing smoothly to about 80% of the chest at the band      // round 17 (critic: the band was the same width): the waist ring and the band built on it are 5% narrower; the hips under the shorts sit further in, so no skin shows below the band at the back when he walks      // round 16 (his note: the waist a tiny bit narrower): under wide shorts with no top the hips are about 4% narrower from the front, and the band (built from them) narrows with them      // round 11: under wide shorts with no top, the torso below the hips closes up small inside the shorts (no skin in the crotch)
  const atL = (yH, k) => { const r = ringAt(TL, yH * H); return { y: r.y, rx: r.rx * k, rz: r.rz * r.k * k, z: r.z }; };      // round 9: a ring on the torso as actually built (not the ring list before the hips are pulled in)
  bb.add(loft(TL, 12, { uv: RECT.torso, e: 0.92 }), shirt ? topCol : bare);      // round 5: the hips under the shorts sit a little inside them, so the idle sway never pushes skin or shirt through the shorts

  if (spec.dress) { bb.add(loft([at(0.806, 1.05), at(0.827, 1.07), at(0.842, 1.05)], 12, { e: 0.92 }), skin);                         // wide neckline
    bb.add(loft([at(0.585, 1.03), at(0.60, 1.04), at(0.615, 1.03)], 12, { e: 0.92 }), shade(topCol, 0.78)); }                           // belt line
  else {
    if (spec.wide) { const lw = H * B.leg, R = (y, rx, rz) => ({ y: y * H, rx, rz, z: lw * 0.04 });                                         // wide soft shorts: one smooth seat, no step at the hip, elastic band sitting low
      if (shirt) rb.add(loft([R(0.425, hipW * 0.3, lw * 1.12), R(0.445, hipW * 0.5 + lw * 0.6, lw * 1.24), R(0.47, hipW * 0.5 + lw * 1.22, lw * 1.3), R(0.5, hipW * 0.5 + lw * 1.23, lw * 1.28), R(0.528, hipW * 0.5 + lw * 1.2, Math.max(lw * 1.2, d * 0.98)), at(0.549, 1.1)], 12, { e: 0.95 }), shortsCol);
      else if (spec.board) { const bw = atL(0.546, 1.012), k = bw.rx / (hipW * 0.5 + lw * 1.2);      // round 22 (item 70): p8's seat, its widths scaled so its top is exactly his band (flush), with p8's small V at the crotch
        bb.add(loft([R(0.425, hipW * 0.3 * k, lw * 1.12), R(0.445, (hipW * 0.5 + lw * 0.6) * k, lw * 1.24), R(0.47, (hipW * 0.5 + lw * 1.22) * k, lw * 1.3), R(0.5, (hipW * 0.5 + lw * 1.23) * k, lw * 1.28), Object.assign(R(0.528, bw.rx, Math.max(lw * 1.2, bw.rz)), { z: lerp(lw * 0.04, bw.z, 0.5) }), bw], 12, { e: 0.95 }), shortsCol); }
      else { const bw = atL(0.546, 1.012), X47 = Math.max(bw.rx * 1.04, hipW * 0.5 + lw * 1.16), Z47 = lw * 1.36;      // round 9: band and seat sized from the torso as built, so the band lies flush on the skin and the seat starts at exactly the band's size      // round 7 (his note: round 6 broke the waist): the seat rises straight up into the band at the band's own width, so the shorts hang straight from the waist (no flare, no notch at the hips)
        bb.add(loft([R(0.46, bw.rx * 0.8, lw * 0.8), R(0.48, bw.rx * 0.9, lw * 0.95), ...[0.5, 0.528].map((y) => { const t = (0.546 - y) / 0.076; return { y: y * H, rx: bw.rx, rz: lerp(bw.rz, lw * 1.0, t), z: bw.z }; }), bw], 12, { e: 0.92 }), shortsCol); void X47; }      // round 10: the seat hangs straight down at the band's own width (no A-line), its bottom square across the crotch (no ridge or notch)
      (shirt ? rb : bb).add(loft(shirt ? [at(0.544, 1.1), at(0.547, 1.11), at(0.553, 1.11), at(0.556, 1.07), at(0.559, 1.0)] : [atL(0.546, 1.012), atL(0.551, 1.014), atL(0.5735, 1.014), atL(0.576, 1.0)], 12, { e: 0.92 }), mix(shortsCol, '#ffffff', 0.055)); }      // round 8: shirtless, the seat and band move with the torso in the idle sway, so the band always sits exactly on the waist (level, no overhang, no skin through)      // round 7: the band sits flush on the waist, its top edge rolling in onto the skin      // round 6: the band no wider than the body at that height (no step at the sides)      // round 5: the band's top edge rolls in onto the skin (no ledge where the shorts meet the waist)
    const bg = spec.baggy ? 1.13 : 1; if (!spec.wide) rb.add(loft([at(0.455, 1.1 * bg), at(0.485, 1.08 * bg), at(0.53, 1.08 * bg), at(shirt ? 0.55 : spec.baggy ? 0.568 : 0.582, 1.07 - (shirt ? 0.02 * vt : 0))].map((r) => Object.assign(r, { rx: r.rx * (spec.looseK ? 1 + (spec.looseK - 1) * 0.5 : 1) })), 12, { e: 0.92 }), shortsP(0.4));      // round 22: under a V-cut shirt the shorts' top tucks in a little more
    if (!shirt && !spec.wide) { const w0 = spec.baggy ? 0.552 : 0.570; rb.add(loft([at(w0, 1.09), at(w0 + 0.018, 1.09)], 12, { e: 0.92 }), shade(shortsCol, spec.baggy ? 2.3 : 0.72)); }                    // waistband
    if (shirt && spec.fitted) { bb.add(loft([at(0.553, 1.1), at(0.567, 1.09), at(0.585, 1.05), at(0.61, 1.02)], 12, { e: 0.92 }), topCol);      // round 6: a fitted tee, close to the body, its hem the same width as the shorts' waistband under it (no overhang)
      bb.add(loft([at(0.5525, 1.104), at(0.5585, 1.101)], 12, { e: 0.92 }), shade(topCol, 0.86)); }
    else if (shirt && !spec.boxy) { const sHem = spec.shirtHem || 0.522; const vH = 0.09 * vt, lk = (spec.teeK || 1) * (spec.looseK ? 1 + (spec.looseK - 1) * 0.6 : 1), hr = (y, k) => Object.assign(at(Math.max(y, 0.5), k * lk), { y: y * H, rx: at(Math.max(y, 0.5), k - vH).rx * lk },      /* round 23: lk = the looser tee's hem, wide enough for the looser shorts */ spec.smallCollar ? { rx: sh * (0.965 - 0.08 * vt + (k - 1.2) * 0.1) } : {}); bb.add(loft([hr(sHem, spec.shirtHem ? 1.28 : 1.22), hr(sHem + 0.04, 1.2), spec.smallCollar ? Object.assign(at(0.625, 1.03), { rx: vt ? at(0.625, 1.01).rx : sh * 0.965 }) : at(0.625, 1.03)], 12, { e: 0.92 }), topCol);      // round 22 (item 69): with the V the loose hem sits closer (vH)      // round 18: with smallCollar the hem hangs straight (no flare), no wider than the chest   // loose shirt hem
      bb.add(loft([hr(sHem - 0.002, spec.shirtHem ? 1.288 : 1.228), hr(sHem + 0.006, spec.shirtHem ? 1.284 : 1.226)], 12, { e: 0.92 }), shade(topCol, 0.86)); }
  }
  const arR = H * B.arm, stK = H * 0.0032;
  if (shirt) {                                                                                                                       // the cloth runs from the neck over the top of the arm in one line (no ball at the shoulder)
    const Y = (y, rx, k) => { const r = at(y, 1); return { y: y * H, rx, rz: r.rz * k, z: r.z }; };
    if (spec.boxy) { const bx = typeof spec.boxy === 'object' ? spec.boxy : { w: 1.15, d: 1.3, sh: 1.86, hem: 0.493 }, W = sh * bx.w, D = d * bx.d, X2 = bx.x2 ? W * bx.x2 : sh + arR * bx.sh, Q = (y, rx, rz) => ({ y: y * H, rx, rz });              // wide square body, dropped shoulders, hem at the hip
      bb.add(loft([Q(bx.hem, W * (bx.hemK || 1.03), D * 1.04), Q(0.62, W, D), Q(0.76, W, D), Q(0.781, X2, D * 0.96), Q(0.792, X2 * 0.98, D * 0.93), Q(0.804, X2 * 0.86, D * 0.86), Q(0.815, X2 * 0.66, D * 0.76), Q(0.823, X2 * 0.46, D * 0.66), at(0.829, 1.03)], 12, { e: 0.8 }), topCol);
      bb.add(loft([Q(bx.hem - 0.002, W * ((bx.hemK || 1.03) + 0.006), D * 1.046), Q(bx.hem + 0.006, W * ((bx.hemK || 1.03) + 0.004), D * 1.044)], 12, { e: 0.8 }), shade(topCol, 0.9)); }
    else { const X = sh + arR * 1.2 + stK * 1.3, lowCol = topCol, upCol = spec.dress ? skin : topCol;
      bb.add(loft([...(spec.smallCollar ? [at(0.63, 1.006), Object.assign(at(0.68, 1.014), { f: pecF(0.3) }), Object.assign(at(0.72, 1.022), { f: pecF(0.85) }), Object.assign(at(0.75, 1.03), { f: pecF(1) })]      /* round 17 (critic: a dark line across the chest): the shirt's yoke used to end in a hard edge at 0.772; it now starts low on the ribs and widens gently, so no edge catches the light */ : []), Object.assign(Y(0.772, X, spec.smallCollar ? 1.0 : 0.9), spec.smallCollar ? { f: pecF(0.75) } : {}), Y(0.788, X, spec.smallCollar ? 0.97 : 0.9), Y(0.799, X * 0.95, 0.93), Y(0.808, X * 0.84, 0.96)], 12, { e: 0.92 }), lowCol);
      const ycF = 0.827 + 0.015 * clamp((sh * B.trap - neckR * 1.6) / (sh * B.trap - neckR * 1.12), 0, 1) + 0.008;      // the fitted tee's raised neckline (same height as the rib band below)
      const NB = (y, kx, kz) => ({ y: y * H, rx: neckR * kx, rz: neckR * kz, z: -U * 0.07 });      // round 9: a ring round the base of the neck (the fitted tee's neckline)
      bb.add(loft(spec.fitted ? [Y(0.808, X * 0.84, 0.96), Y(0.818, X * 0.64, 0.98), at(0.827, 1.035), at(0.8335, 1.04), NB(0.8357, 1.3, 1.24), NB(0.8395, 1.236, 1.181), NB(0.8455, 1.222, 1.167)] :      /* round 11: the shoulder meets the neckline a touch lower and wider (a softer crease) */ [Y(0.808, X * 0.84, 0.96), Y(0.818, X * 0.64, 0.98), at(0.827, 1.025)], 12, { e: 0.92 }), upCol); void ycF; }      // round 9: the fitted tee rises over the traps straight into its rib band (no flat ring)      // round 8: the fitted tee rises on up the traps to meet its rib band (no flat washer, no gap)
  }
  if (!shirt) {                                                                                                                      // shirt off: abs, navel, collar bones
    if (!ink) for (const row of [0.703, 0.670, 0.637]) for (const sx of [-1, 1]) { const x = sx * sh * 0.2, bx = box(sh * 0.31, H * 0.027, H * 0.014); bx.rotateY(sx * 0.16); bx.translate(x, row * H, frontZ(row, x) - H * 0.0035);
      bb.add(cylUV(bx, T[0].y, T[T.length - 1].y, RECT.torso), bare); }                                                              // (the tattooed torso has its abs drawn as shadow in the picture, so the ink is not broken up)
    // (collar bone bars removed 11 Dec 2026, part 9a: close up they read as a shelf across the chest; the chest now runs straight into the neck)
    if (B.trap > 0.6) for (const sx of [-1, 1]) { const tr = poly([[sx * neckR * 0.8, H * 0.85, -U * 0.2], [sx * sh * 0.86, H * 0.812, -d * 0.15], [sx * neckR * 0.8, H * 0.82, d * 0.3], [sx * neckR * 0.8, H * 0.81, -d * 0.6]], sx > 0 ? [[0, 2, 1], [0, 1, 3], [0, 3, 2], [1, 2, 3]] : [[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]]);
      tr.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(8), 2)); bb.add(cylUV(tr, T[0].y, T[T.length - 1].y, RECT.torso), bare); }           // traps
  }
  if (spec.collar === 'crew') { const rc = neckR * 1.6, t = clamp((sh * B.trap - rc) / (sh * B.trap - neckR * 1.12), 0, 1), yc = 0.827 + 0.015 * t + (spec.fitted ? 0.008 : 0), cw = spec.fitted ? 0.97 : 1;      // round 7: the fitted tee's neckline sits a little higher and closer, further up the traps       // a normal crew neck: a low rib band, the base of the neck showing inside it
    if (spec.fitted) { const NB = (y, kx, kz, z) => ({ y: y * H, rx: neckR * kx, rz: neckR * kz, z: -U * (z || 0.07) });      // round 9 (his note: a little higher and tighter): a narrow rib band hugging the base of the neck, about 1cm higher than round 8
      bb.add(loft([NB(0.8455, 1.222, 1.167), NB(0.8405, 1.1, 1.05), NB(0.8445, 1.06, 1.035, 0.075), NB(0.856, 1.04, 1.03, 0.08)], 12, { e: 0.92 }), skin); }      // round 11: from the top of the neckline the skin slopes down and in, below the rim, then rises as the neck (no flat bright ring on top of the collar)      // round 10: the rib band is the tee itself (same white, no top lip): the tee runs up the shoulder slope into a short upright neckline, then the skin turns in to the neck
    else if (spec.crewHigh) { const NB = (y, kx, kz, z) => ({ y: y * H, rx: neckR * kx, rz: neckR * kz, z: -U * (z || 0.07) });      // round 22 (item 68): a plain crew neck that sits close round the base of the neck (on a slim build the low band left a wide ring of bare skin)
      const cy = (spec.teeK ? PK.colY : 0.842) - 0.842, ck = spec.teeK ? PK.colK / 1.36 : 1;      /* round 23 (item 71): a lower, looser neckline (cy lower, ck wider) */
      bb.add(loft([at(yc - 0.004, 1.03), at(yc + 0.0005, 1.05), NB(0.842 + cy, 1.36 * ck, 1.3 * ck), NB(0.8445 + cy, 1.3 * ck, 1.24 * ck)], 12, { e: 0.92 }), topCol);      // the tee rises over the traps to the neck
      bb.add(loft([NB(0.8412 + cy, 1.38 * ck, 1.32 * ck), NB(0.8432 + cy, 1.39 * ck, 1.33 * ck), NB(0.8478 + cy, 1.31 * ck, 1.25 * ck), NB(0.849 + cy, 1.24 * ck, 1.18 * ck)], 12, { e: 0.92 }), shade(topCol, 0.86));      // a narrow rib band, a shade darker than the tee
      bb.add(loft([NB(0.849 + cy, 1.24 * ck, 1.18 * ck), NB(0.8465 + cy, 1.12 * ck, 1.07 * ck), NB(0.856, 1.04, 1.03, 0.08)], 12, { e: 0.92 }), skin); }      // inside the band the skin turns in to the neck
    else { bb.add(loft([at(yc + 0.0005, 1.07 * cw), at(yc + 0.008, 1.08 * cw), { y: H * 0.856, rx: neckR * 1.06, rz: neckR * 1.05, z: -U * 0.08 }], 12, { e: 0.92 }), skin);
    bb.add(loft([at(yc - 0.005, 1.03 * cw), at(yc - 0.002, 1.13 * cw), at(yc + 0.003, 1.13 * cw), at(yc + 0.0045, 1.06 * cw)], 12, { e: 0.92 }), shade(topCol, spec.boxy ? 0.9 : 1.35)); } }
  if (spec.glassesCord) {      // round 23 (item 71): reading glasses hanging on his chest from a strap round the back of the neck. Style A: small black frames folded, thin black cord; B: tortoise frames open, brown leather strap; C: thin gold frames open, tan beaded cord, a little lower
    const st = spec.glassesCord, yG = st === 'C' ? 0.725 : 0.742, off = H * 0.004, gz = (x, y) => frontZ(y, x) + off;
    const fc = st === 'A' ? '#111113' : st === 'B' ? '#4A2E1C' : '#B8933E', cc = st === 'A' ? '#141416' : st === 'B' ? '#5A3A24' : '#C9B28C', cr = st === 'A' ? 0.0011 : st === 'B' ? 0.0019 : 0.0016, lensC = '#C9D3D8';
    const fw = st === 'A' ? 0.0045 : st === 'B' ? 0.006 : 0.0028, tilt = new THREE.Euler(-0.18, 0, 0), y0 = yG * H, z0 = gz(0, yG);
    const put = (geo, col, x, y, dz, rz) => bb.add(geo, col, [x, y, z0 + (dz || 0)], [tilt.x, 0, rz || 0]);
    const rim = (cx, w, h, dz) => { put(box(w, fw, fw), fc, cx, y0 + h / 2, dz); put(box(w, fw, fw), fc, cx, y0 - h / 2, dz); put(box(fw, h, fw), fc, cx - w / 2, y0, dz); put(box(fw, h, fw), fc, cx + w / 2, y0, dz); put(box(w - fw, h - fw, 0.001), lensC, cx, y0, dz - 0.0008); };
    let ex;      // ex = half the width, where the strap meets the frames
    if (st === 'A') { rim(-0.008, 0.05, 0.032, 0.004); rim(0.008, 0.05, 0.032, 0); put(box(0.066, fw, fw), fc, 0, y0 + 0.012, 0.007); ex = 0.034; }      // folded: one lens over the other, the folded arms across the top
    else { const w = st === 'B' ? 0.052 : 0.048, h = st === 'B' ? 0.036 : 0.032; rim(-w / 2 - 0.009, w, h); rim(w / 2 + 0.009, w, h); put(box(0.018, fw, fw), fc, 0, y0 + h * 0.25); ex = w + 0.009; }      // open: two lenses and a bridge
    const pts = (sx) => [new V3(sx * ex, y0 + 0.006, z0), new V3(sx * (ex + 0.012), H * 0.78, gz(sx * (ex + 0.012), 0.78) + 0.001), new V3(sx * neckR * 1.55, H * 0.818, gz(sx * neckR * 1.55, 0.818) - 0.004), ...[75, 100, 125, 150, 180].map((deg) => { const t = deg * Math.PI / 180; return new V3(sx * neckR * 1.14 * Math.sin(t), H * (0.853 + 0.004 * deg / 180), -U * 0.075 + neckR * 1.14 * Math.cos(t)); })]      /* round the back of the neck, just off the skin, above the collar */;
    for (const sx of [-1, 1]) { const q = pts(sx); for (let i = 0; i < q.length - 1; i++) bb.seg(q[i], q[i + 1], cr, cc, 5); }
    if (st === 'C') for (let i = 0; i < 9; i++) { const t = i / 8, x = lerp(ex + 0.004, ex + 0.012, t); for (const sx of [-1, 1]) bb.add(ico(0.0024, 0), '#E2D3B5', [sx * x, lerp(y0 + 0.006, H * 0.78, t), gz(sx * x, lerp(yG, 0.78, t)) + 0.0015]); }      // a few beads near the frames
  }
  if (spec.collar === 'polo' && spec.smallCollar) { const c0 = { y: H * 0.834, rx: neckR * 1.42, rz: neckR * 1.36, z: -U * 0.05 }, c1 = { y: H * 0.85, rx: neckR * 1.16, rz: neckR * 1.12, z: -U * 0.08 };      // round 15 (p3, his note): a small polo collar lying round the base of the neck, a short placket and two buttons, all on the shirt's own surface
    bb.add(loft([Object.assign({}, c0, { rx: c0.rx * 0.97, rz: c0.rz * 0.97, y: c0.y - H * 0.004 }), c0, c1, Object.assign({}, c1, { rx: c1.rx * 0.96, rz: c1.rz * 0.96, y: c1.y - H * 0.002 })], 12, { e: 0.92 }), shade(topCol, 1.25));
    const PZ = (y, x) => Math.max(frontZ(y, x), y < 0.81 ? frontZ(0.80, x) : 0);      // round 17: laid on the shirt's front, flat
    bb.add(box(H * 0.018, H * 0.05, H * 0.0016), '#4A4A51', [0, H * 0.805, PZ(0.805, 0) + H * 0.0012], [-0.12, 0, 0]);      // round 17 (critic: did not read): a clearly lighter grey placket, flat on the chest
    for (const k of [0, 1, 2]) bb.add(box(H * 0.005, H * 0.005, H * 0.0016), '#8A8A90', [0, H * (0.823 - k * 0.017), PZ(0.823 - k * 0.017, 0) + H * 0.0024], [-0.12, 0, 0]);
    for (const sx of [-1, 1]) bb.add(box(H * 0.034, H * 0.022, H * 0.0018), shade(topCol, 1.7), [sx * H * 0.02, H * 0.826, PZ(0.826, H * 0.02) + H * 0.0016], [-0.3, sx * 0.12, sx * 0.62]); }      // round 17: two bigger collar wings lying flat on the chest and shoulders      // round 16 (critic: no polo points): two small collar wings folded down onto the chest
  else if (spec.collar === 'polo') { bb.add(loft([{ y: H * 0.83, rx: neckR * 1.7, rz: neckR * 1.5, z: -U * 0.02 }, { y: H * 0.862, rx: neckR * 1.2, rz: neckR * 1.15, z: -U * 0.1 }], 10), shade(topCol, 0.86));
    bb.add(box(H * 0.012, H * 0.07, H * 0.006), shade(topCol, 0.8), [0, H * 0.79, frontZ(0.79, 0) + H * 0.001]);
    for (const k of [0, 1]) bb.add(box(H * 0.006, H * 0.006, H * 0.004), '#F4F1EA', [0, H * (0.805 - k * 0.03), frontZ(0.80 - k * 0.03, 0) + H * 0.004]); }
  if (B.chest && !shirt) bb.add(loft([{ y: H * 0.81, rx: neckR * 1.8, rz: d * 0.92, z: 0 }, { y: H * 0.832, rx: neckR * 1.3, rz: neckR * 1.22, z: -U * 0.045 }, { y: H * 0.851, rx: neckR * 1.0, rz: neckR * 0.99, z: -U * 0.078 }], 12, { e: 0.92 }), shade(skin, 1.12));
  /* PICKS: round 21's raised throat bars taken out */
  bb.add(loft([{ y: H * 0.822, rx: neckR * 1.1, rz: neckR * 1.08, z: -U * 0.06 }, { y: H * 0.8435, rx: neckR * 1.05, rz: neckR * 1.04, z: -U * 0.07 }, { y: H * 0.86, rx: neckR, rz: neckR, z: -U * 0.08 }, { y: H * 0.896, rx: neckR * 0.96, rz: neckR * 0.98, z: -U * 0.1 }], 10, { uv: RECT.neck, a0: spec.fitted ? 0.0785 : 0 })      /* round 9: for the fitted tee the neck's facets turn 4.5 degrees, so none of its faces is edge-on to a side camera (that showed as a dotted seam down the side) */, bare);
  if (spec.tattoos) throatDecal(spec, bb, ub, H, U, neckR, 'orig');      // round 22: his pick C (the original band and word, flat on the skin)
  if (spec.chain) {                    // a thin chain lying on the skin in one closed soft U (11 Dec 2026, part 9a): a guide loop round the base of the neck, high at the back, low at
    // the front, is pressed onto the nearest point of the body actually built (neck, traps, chest), smoothed and pressed again, so it never sinks in, floats or climbs the neck
    const silver = '#DCDFE2', cr = H * 0.00095, gap = cr + H * 0.0006, zc = -U * 0.07, yB = H * 0.840, yF = H * 0.806, N = 48;
    const tris = []; for (const g of bb.geos()) { const P = g.attributes.position.array; for (let i = 0; i < P.length; i += 9) { const t = new THREE.Triangle(new V3(P[i], P[i + 1], P[i + 2]), new V3(P[i + 3], P[i + 4], P[i + 5]), new V3(P[i + 6], P[i + 7], P[i + 8])); const inNeck = [t.a, t.b, t.c].every((v) => v.y < H * 0.844 && Math.hypot(v.x, v.z - zc) < neckR * 1.2); if (Math.abs(t.getNormal(new V3()).y) < 0.999 && !inNeck) tris.push(t); } }      // (flat end caps and the foot of the neck, both inside the body, left out)
    const tmp = new V3(), nrm = new V3();
    const press = (q) => { let best = Infinity, bp = new V3(), bt = null; for (const t of tris) { t.closestPointToPoint(q, tmp); const dd = tmp.distanceToSquared(q); if (dd < best) { best = dd; bp.copy(tmp); bt = t; } }
      bt.getNormal(nrm); return { p: bp.clone().addScaledVector(nrm, gap), n: nrm.clone() }; };
    const fz = frontZ(0.806, 0) - zc;
    let pts = []; for (let i = 0; i < N; i++) { const th = i / N * TAU, w = Math.pow((1 + Math.cos(th)) / 2, 1.6), r = lerp(neckR * 1.18, fz, w * w), y = lerp(yB, yF, w);
      pts.push(new V3(Math.sin(th) * r, y, zc + Math.cos(th) * r)); }
    for (let pass = 0; pass < 10; pass++) { pts = pts.map((q) => press(q).p); if (pass < 9) pts = pts.map((q, i) => q.clone().multiplyScalar(0.5).addScaledVector(pts[(i + 1) % N], 0.25).addScaledVector(pts[(i + N - 1) % N], 0.25)); }
    for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N]; bb.addM(new THREE.CylinderGeometry(cr, cr, a.distanceTo(b) + cr, 4), silver, segMatrix(a, b)); }
    const pd = press(pts[0].clone().add(new V3(0, -H * 0.0075, 0))), tilt = Math.atan2(-pd.n.y, pd.n.z);      // the pendant, hanging from the bottom of the U, flat on the top of the breastbone
    bb.add(box(H * 0.008, H * 0.012, H * 0.0025), '#EEF0F2', pd.p.clone().addScaledVector(pd.n, H * 0.0006).toArray(), [tilt, 0, 0]); }

  // head
  const head = new THREE.Group(); head.position.set(0, H - 1.27 * U, 0); ub.add(head); const hb = batcher(head); makeHead(spec, U, hb); hb.flush();
  bb.flush(); rb.flush();

  // arms: shoulder -> elbow -> hand. Sleeves are a thin layer that follows the arm and ends mid-bicep with a hem (spec.sleeve 'long' = to the wrist).
  const arms = [], La = H * 0.165, Lf = H * 0.14, ar = H * B.arm, dl = shirt ? 1 + (B.delt - 1) * 0.5 : B.delt, longS = shirt && spec.sleeve === 'long', sleeve = shirt && !longS ? (spec.dress ? 0.3 : 0.47 + (spec.sleeveAdd || 0) / La) : 0, st = H * 0.0032 * (spec.teeK ? 1 + (spec.teeK - 1) * 8 : 1);      // round 23 (item 71): sleeveAdd = longer sleeves (m); a looser tee stands a little further off the arm
  for (const sx of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(sx * (sh * (1 + (loose ? 0.05 : 0.025) * vt) + ar * 0.22), H * 0.787, 0);      /* round 22 (item 69): with the wider lats the arms sit a touch further out */ ub.add(p); const ab = batcher(p), a0 = sx > 0 ? Math.PI : 0, pad = longS ? st : 0, rs = spec.roundSh, aTop = shirt ? Math.min(ar * 1.1 * dl, H * (spec.boxy ? 0.007 : spec.dress ? 0.021 : 0.012)) : ar * 1.1 * dl * (rs ? 0.8 : 1);
    const U_ = (rs ? [{ y: aTop, rx: ar * 0.14, rz: ar * 0.16, x: -sx * ar * 0.5 }, { y: aTop * 0.9, rx: ar * 0.5 * dl, rz: ar * 0.56 * dl, x: -sx * ar * 0.4 }, { y: aTop * 0.66, rx: ar * 0.8 * dl, rz: ar * 0.87 * dl, x: -sx * ar * 0.22 }, { y: aTop * 0.28, rx: ar * 0.99 * dl, rz: ar * 1.06 * dl, x: -sx * ar * 0.07 }]
      : [{ y: aTop, rx: ar * 0.36, rz: ar * 0.4 }, { y: aTop * 0.56, rx: ar * (shirt ? 0.78 : 0.84 * dl), rz: ar * (shirt ? 0.86 : 0.9 * dl) }]).concat([{ y: -ar * 0.5, rx: ar * (shirt ? 0.97 : 1.08 * dl), rz: ar * (shirt ? 1.04 : 1.14 * dl) }, { y: -La * 0.36, rx: ar * 0.9, rz: ar * 0.98 }, { y: -La * 0.55, rx: ar * 0.97, rz: ar * 1.06, z: ar * 0.1 }, { y: -La * 0.85, rx: ar * 0.78, rz: ar * 0.82 }, { y: -La, rx: ar * 0.7, rz: ar * 0.72 }]);
    ab.add(loft(U_.map((q) => ({ y: q.y, rx: q.rx + pad, rz: q.rz + pad, z: q.z, x: q.x })), 8, { uv: sx < 0 ? RECT.upperR : RECT.upperL, a0 }), longS ? topCol : bare);
    if (sleeve && spec.boxy) { const k = spec.boxy.k || 1.62, e0 = -La * (spec.boxy.sl || 0.9);                                                                        // boxy tee: a wide straight sleeve to about the elbow
      ab.add(loft([{ y: e0, rx: ar * k * 1.04, rz: ar * k }, { y: -La * 0.45, rx: ar * k * 1.02, rz: ar * k }, { y: H * 0.004, rx: ar * k, rz: ar * k * 0.98 }], 8), topCol);
      ab.add(loft([{ y: e0 - H * 0.0015, rx: ar * k * 1.04 + H * 0.001, rz: ar * k + H * 0.001 }, { y: e0 + H * 0.007, rx: ar * k * 1.04 + H * 0.001, rz: ar * k + H * 0.001 }], 8), shade(topCol, 0.9)); }
    else if (sleeve) { const UR = U_.slice().reverse(), hemY = -La * sleeve, ys = [aTop + ar * 0.05, aTop * 0.56, -ar * 0.5, -La * 0.36, hemY].filter((y) => y >= hemY), q = ys.map((y) => { const r = ringAt(UR, y); return { y, rx: r.rx + st, rz: r.rz + st, z: r.z }; }).reverse();
      ab.add(loft(q, 8), topCol); ab.add(loft([{ y: hemY - H * 0.0015, rx: q[0].rx + H * 0.0012, rz: q[0].rz + H * 0.0012, z: q[0].z }, { y: hemY + H * 0.007, rx: q[0].rx + H * 0.0012, rz: q[0].rz + H * 0.0012, z: q[0].z }], 8), shade(topCol, 0.82)); }
    ab.flush();
    const el = new THREE.Group(); el.position.y = -La; el.rotation.order = 'YXZ'; p.add(el); const fb = batcher(el);
    const Fo = [{ y: H * 0.008, rx: ar * 0.72, rz: ar * 0.74 }, { y: -Lf * 0.25, rx: ar * 0.8, rz: ar * 0.84 }, { y: -Lf * 0.7, rx: ar * 0.56, rz: ar * 0.6 }, { y: -Lf, rx: ar * 0.42, rz: ar * 0.5 }];
    fb.add(loft(Fo.map((q) => ({ y: q.y, rx: q.rx + pad, rz: q.rz + pad })), 8, { uv: sx < 0 ? RECT.foreR : RECT.foreL, a0 }), longS ? topCol : bare);
    if (longS) fb.add(loft([{ y: -Lf * 0.90, rx: ar * 0.47 + pad * 1.5, rz: ar * 0.54 + pad * 1.5 }, { y: -Lf - H * 0.004, rx: ar * 0.42 + pad * 1.5, rz: ar * 0.5 + pad * 1.5 }], 8), shade(topCol, 1.5));   // cuff
    const hw = H * 0.0225, ht = H * 0.0095;                                                                                          // mitten hand, thumb forward
    fb.add(loft([{ y: -Lf + H * 0.004, rx: ht * 0.9, rz: hw * 0.62 }, { y: -Lf - H * 0.03, rx: ht * 1.1, rz: hw }, { y: -Lf - H * 0.07, rx: ht * 0.9, rz: hw * 0.92, x: -sx * ht * 0.4 }, { y: -Lf - H * 0.094, rx: ht * 0.55, rz: hw * 0.55, x: -sx * ht * 0.9 }], 6, { e: 0.8 }), skin);
    fb.add(box(ht * 1.3, H * 0.034, hw * 0.5), skin, [-sx * ht * 0.2, -Lf - H * 0.036, hw * 1.05], [0.5, 0, 0]);
    if (ink && sx > 0) fb.add(box(ht * 0.3, H * 0.013, H * 0.012), '#23262B', [sx * ht * 0.98, -Lf - H * 0.034, 0]);                 // small mark on the back of his left hand
    fb.flush();
    p.rotation.z = sx * B.out; el.rotation.x = -0.2; p.userData.elbow = el; p.userData.baseY = p.position.y; arms.push(p);
  }

  // legs: hip -> knee -> ankle. Shorts: hem = how far down the thigh they end (1 = the knee); baggy = cut wide.
  const legs = [], L1 = H * 0.245, L2 = H * 0.225, lr = H * B.leg, fw = lr / (H * 0.044) * 0.5 + 0.5, hem = spec.hem || 0.6, bag = spec.baggy ? 1.17 : 1;
  for (const sx of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(sx * hipW * 0.5, hipY, 0); root.add(p); const tb = batcher(p);
    const wsIn = spec.wide && !shirt ? -sx * lr * 0.3 : 0;      // round 17: under the narrower band the top of the thigh moves in with the shorts (no skin at the hip)
    const Th = [{ y: H * 0.03, rx: lr * (spec.wide && !shirt ? 0.6 : 0.9), rz: lr * (spec.wide && !shirt ? 0.7 : 0.95), x: wsIn },      // round 8: under wide shorts the top of the thigh stays inside the seat (no skin through the shorts)
      { y: -H * 0.05, rx: lr * (spec.wide && !shirt ? 0.7 : 1), rz: lr * 1.06, z: lr * 0.04, x: wsIn * 0.6 }, { y: -L1 * 0.55, rx: lr * (spec.wide && !shirt ? 0.58 : 0.86), rz: lr * (spec.wide && !shirt ? 0.78 : 0.94), z: lr * (spec.wide && !shirt ? 0.03 : 0.08), x: spec.wide && !shirt ? -sx * lr * 0.12 : 0 }      /* round 20: under the tapered shorts the hidden thigh is slimmer, so nothing shows through when he walks */, { y: -L1 * 0.86, rx: lr * (spec.wide && !shirt ? 0.54 : 0.62), rz: lr * (spec.wide && !shirt ? 0.6 : 0.66) }, { y: -L1 * 0.95, rx: lr * 0.6, rz: lr * 0.66, z: lr * 0.05 }, { y: -L1 - H * 0.012, rx: lr * 0.52, rz: lr * 0.56 }];
    tb.add(loft(Th, 8), skin);
    if (spec.wide && spec.board) { const hy = -L1 * hem, kB = ringAt(TL, 0.546 * H).rx * 1.012 / (hipW * 0.5 + lr * 1.2);      // round 22 (item 70, his note: shorts like p8's): p8's own legs (same rings, same walk), their widths scaled so the top meets his band
      const q = [[H * 0.012, 0.9, 1.0, -0.06], [-H * 0.035, 1.12, 1.28, 0.0], [-H * 0.07, 1.22, 1.31, 0.04],      /* the top tucks inside the seat (no corner under the band) */ [hy * 0.5, 1.3, 1.37, 0.2], [hy + H * 0.012, 1.36, 1.47, 0.4], [hy, 1.37, 1.49, 0.43]]
        .map((r) => ({ y: r[0], rx: lr * r[1] * kB, rz: lr * r[2], x: sx * lr * r[3] * kB, z: lr * 0.05 })).reverse();
      tb.add(loft(q, 10, { e: 1 }), shortsCol); }
    else if (spec.wide) { const hy = -L1 * hem, nf = shirt ? 1 : 0.93, bwX = ringAt(TL, 0.546 * H).rx * 1.012 * 0.995, kx = bwX / 2, q = [...(shirt ? [[H * 0.02, 1.0, 1.05, 0]] : [[H * 0.04, 0, 0.7, 0], [H * 0.015, 0, 0.95, 0], [-H * 0.012, 0, 1.12, 0.02]]), [-H * 0.035, 1.22 * nf, shirt ? 1.28 : 1.16, 0.02],      /* round 9: shirtless, the top of each leg starts lower, inside the seat, so nothing bulges just under the band */ [-H * 0.07, 1.26 * nf, 1.31, 0.05],      /* round 8: shirtless, the top of each leg stays inside the seat (no notch at the hips) */
         [hy * (shirt ? 0.5 : 0.25), 1.3, 1.37, 0.2], [hy + H * 0.012, 1.36, 1.47, 0.4], [hy, 1.37, 1.49, 0.43]]      // wider than the thigh, opening out a little to a hem just past the knee
        .map((r) => { const sm3 = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, h0 = hy * 0.25, lo = clamp((r[0] - h0) / (hy - h0), 0, 1),      /* round 18 (his note: the taper started too low): it now starts about a third of the way down */      /* round 15 (his note: the hem the same outline as p8's from the front): from mid-thigh down each leg opens out a little at the side and parts from the other in a narrow V, as p8's do */
            inn = r[0] > h0 ? lerp(-H * 0.018, 0, sm3(r[0] / h0)) : H * 0.0065 * lo,      /* round 14: from the band to mid-thigh the inner edges overlap (no darker seat, no slit at the crotch) */
            fl = clamp((r[0] + H * 0.035) / (hy + H * 0.035), 0, 1), oX = bwX * (r[0] > H * 0.03 ? 0.8 : 1.0) + bwX * 0.50 * fl;      /* round 22 (his pick B): the hem 50% wider than the band, the flare starting just under the hip */      /* round 21 (his correction, items 64): from the band's own width the legs flare OUT toward the hem, like board shorts */      /* round 20: a touch fuller below the band, since the waist above it is narrower */      /* round 19 (his note): from the front and back each leg narrows toward the hem, from about a third of the way down, like the side view */      /* round 15 (his notes: skinny from the front; then the waist a tiny bit narrower): below the band each leg fills out to the hips, then hangs straight; round 16: the top ring sits well inside the band, so the corner never pokes out at the hip when he walks */
          return { y: r[0], rx: shirt ? lr * r[1] : (oX - inn) / 2, rz: lr * r[2] * (shirt ? 1 : 1 + 0.19 * fl), x: shirt ? sx * lr * r[3] : sx * ((oX + inn) / 2 - hipW * 0.5), z: lr * 0.05 }; }).reverse();      // round 10: shirtless, each leg is a straight tube whose outer edge is in line with the band (the shorts hang straight from the waist)      // round 11: the tubes now start right under the band and are squarer (e 0.6), so the seat sits inside them and the front, back and sides are one flat panel
      tb.add(loft(q, 10, { e: shirt ? 1 : 0.6 }), shortsCol); }
    else if (!spec.dress) { const ThA = Th.slice().reverse(), ks = [1.13, 1.13, 1.2, 1.3].map((k) => k * (1 - (shirt && !spec.fitted ? 0.075 * (spec.vt || 0) : 0)) * (spec.looseK || 1)),      /* round 23 (item 71): looseK = looser shorts */      /* round 22 (item 69): under a loose shirt with a V, the shorts' legs a little slimmer so the shirt can taper */ q = [0.03 * H, -0.05 * H, -L1 * hem * 0.55, -L1 * hem].map((y, i) => { const r = ringAt(ThA, y); return { y, rx: Math.max(r.rx, lr * 0.8) * ks[i] * bag, rz: Math.max(r.rz, lr * 0.8) * ks[i] * bag, z: r.z }; }); q.reverse();
      if (spec.mottle) { const d = []; for (let i = 0; i < q.length - 1; i++) for (let k = 0; k < 3; k++) { const a = q[i], b = q[i + 1], t = k / 3; d.push({ y: lerp(a.y, b.y, t), rx: lerp(a.rx, b.rx, t), rz: lerp(a.rz, b.rz, t), z: lerp(a.z || 0, b.z || 0, t) }); } d.push(q[q.length - 1]);      // round 22: more rings and sides on the mottled shorts, so the patches have room (the same outline)
        tb.add(loft(d, 12), shortsP(sx > 0 ? 2.3 : 5.1)); } else
      tb.add(loft(q, 8), shortsCol); }
    tb.flush();
    const kn = new THREE.Group(); kn.position.y = -L1; p.add(kn); const sb = batcher(kn);
    sb.add(loft([{ y: H * 0.012, rx: lr * 0.56, rz: lr * 0.6, z: lr * 0.04 }, { y: -L2 * 0.28, rx: lr * 0.6, rz: lr * 0.66, z: -lr * 0.12 }, { y: -L2 * 0.5, rx: lr * 0.52, rz: lr * 0.56, z: -lr * 0.1 }, { y: -L2 * 0.8, rx: lr * 0.36, rz: lr * 0.38 }, { y: -L2 - H * 0.006, rx: lr * 0.32, rz: lr * 0.34 }], 8, { uv: sx < 0 ? RECT.calfR : RECT.calfL }), bare); sb.flush();
    const an = new THREE.Group(); an.position.y = -L2; kn.add(an); const ftb = batcher(an), fg = new THREE.Group(); fg.position.y = -H * 0.04; an.add(fg);
    const fbt = batcher(fg); addFoot(fbt, spec, H, fw, skin, lr); fbt.flush(); ftb.flush(); fg.rotation.y = sx * 0.12;
    p.userData.knee = kn; p.userData.ankle = an; legs.push(p);
  }

  // baby on the hip: sits on the forearm of the arm on that side, which wraps under the bottom and round the far thigh
  let baby = null, holdArm = -1, babyY = 0;
  if (spec.baby) { const sd = spec.baby.side, bh = spec.baby.h; holdArm = sd < 0 ? 0 : 1; baby = makeBaby(spec.baby, sd); babyY = H * 0.787 - La * 0.97 + ar * 0.5;
    baby.position.set(sd * (sh * 0.75 + bh * 0.07), babyY, d * 0.60 + bh * 0.055); baby.rotation.order = 'YXZ'; baby.rotation.set(0.1, -sd * 1.25, sd * 0.08); baby.userData.yaw0 = sd * 0.8; ub.add(baby);
    const a = arms[holdArm]; a.rotation.set(-0.1, 0, sd * 0.2); a.userData.elbow.rotation.set(-1.5, -sd * 1.0, 0); }

  const A = spec.stride || 0.40, sinA = Math.sin(A), phase = (spec.h * 37) % TAU, turn = spec.headTurn === undefined ? 1 : spec.headTurn;
  const tri = (x) => 0.85 * (2 / Math.PI) * Math.asin(Math.sin(x)) + 0.15 * Math.sin(x);
  g.userData.spec = spec; g.userData.topY = H + (spec.hair === 'bigCurls' ? U * 0.5 : spec.hair === 'tightCurls' ? U * 0.4 : spec.cap ? U * 0.2 : spec.hair === 'sweptBack' ? U * 0.3 : U * 0.1);
  g.userData.tick = (t, walking, speed) => {
    if (walking) {
      const w = Math.PI * (speed || 1) / (2 * hipY * sinA), ph = t * w + phase, hA = Math.asin(sinA * tri(ph)), cs = Math.cos(ph);
      [hA, -hA].forEach((hh, i) => { const k = Math.pow(Math.max(0, i ? cs : -cs), 1.2), L = legs[i];        // k = how far through the swing
        L.rotation.x = hh - k * 0.3; L.userData.knee.rotation.x = 0.05 + k * 1.05; L.userData.ankle.rotation.x = -(L.rotation.x + L.userData.knee.rotation.x) * (1 - 0.45 * k);
        if (i !== holdArm) { const a = arms[i]; a.rotation.x = -hh * 0.85; a.userData.elbow.rotation.x = -0.28 - 0.5 * Math.max(0, hh) / A; } });
      root.position.y = hipY * (Math.cos(hA) - 1) - H * 0.002; root.position.x = 0;
      body.rotation.set(0.035, hA * 0.14, 0); body.position.x = 0; body.scale.z = 1; head.rotation.set(-0.03, -hA * 0.1, 0);
      if (baby) { baby.userData.head.rotation.y = baby.userData.yaw0 + Math.sin(t * 0.7 + phase) * 0.25; baby.position.y = babyY + Math.abs(cs) * H * 0.003; }
    } else {
      const a = Math.sin(t * 0.5 + phase), br = Math.sin(t * 1.7 + phase);
      legs.forEach((L, i) => { const sx = i ? 1 : -1, ease = Math.max(0, a * sx);                                          // the leg the weight is off relaxes a little
        L.rotation.x = -ease * 0.07; L.userData.knee.rotation.x = 0.02 + ease * 0.16; L.userData.ankle.rotation.x = -(L.rotation.x + L.userData.knee.rotation.x);
        if (i !== holdArm) { const p = arms[i]; p.rotation.x = sx * a * 0.035; p.userData.elbow.rotation.x = -0.2 - br * 0.015; } });
      arms.forEach((p) => { p.position.y = p.userData.baseY + br * H * 0.0018; });
      root.position.set(0, 0, 0); body.position.x = spec.wide && !shirt ? 0 : -a * H * 0.006; body.rotation.set(0, 0, spec.wide && !shirt ? 0 : a * 0.016);      /* round 8: wide shorts with no top: the hips do not slide sideways, so shorts and legs stay joined */ body.scale.z = 1 + br * 0.012;
      head.rotation.set(Math.sin(t * 0.23 + phase) * 0.05, Math.sin(t * 0.35 + phase * 2) * 0.3 * turn, -a * 0.012);
      if (baby) { baby.userData.head.rotation.y = baby.userData.yaw0 + Math.sin(t * 0.8 + phase) * 0.3; baby.position.y = babyY + br * H * 0.0015; }
    }
  };
  g.userData.tick(0, false);
  return g;
}

// ---------- the crowd: the eight wander the open ground (10 Dec 2026, part 7a) ----------
// Plan units are mm (x across, y into the yard, z up), as in app.js; the scene is metres (x, z up as y, -y).
// Each figure picks a point 2-6m away, checks the straight path once with the glide's kind of rays
// (knee and chest rays across the body's width; ground rays: no water, no drop, no tall step, open ground only),
// walks it at 0.8-1.2m/s, pauses 2-6s, repeats. Walkers never step closer than 0.6m to anyone: they wait, then re-route.
// A seeded random, so the same start gives the same walk.
const MM = 0.001, P3 = (x, y, z) => new THREE.Vector3(x * MM, z * MM, -y * MM);
export const OPEN_GROUND = /^(travOut|travIn|deck|lawn|grass|alfFloor|accessPad|hardstand|privateTurf|stepper\d+|gus[A-D]|lid|wfSurround)$/;
const NOT_SOLID = /^(bush|saunaFootprint|base)$/;
const WATER = (o) => /water/i.test(o.name) || o.userData.mk === 'water';
const PLANT = (o) => o.name === 'plant';
// start spots (mm): alfresco, rear deck, pool deck, the path, lawn by the sauna, lawn x3
const SPOTS = [[8000, -2600], [12000, 9000], [7600, 15900], [2600, 14600], [11200, 20600], [-3200, 25200], [2200, 24200], [6400, 26600]];
const CROWD = { R: 220, CLEAR: 300, KNEE: 350, CHEST: 900, STEP_UP: 320, DROP: 450, GAP: 600, SAMPLE: 150 };

export class Crowd {
  constructor(seed = 7) {
    this.group = new THREE.Group(); this.group.name = 'people';       // the People switch shows or hides this
    this.inner = new THREE.Group(); this.group.add(this.inner);       // hidden in Plan view only
    this.seed = seed; this.rnd = rng(seed); this.frozen = false; this.last = null; this.ray = new THREE.Raycaster(); this.col = []; this.solids = [];
    const stand = new THREE.MeshBasicMaterial({ color: 0x000000 });
    this.people = FAMILY.map((spec, i) => {
      const g = makePerson(spec);
      // the shadow: a plain stand-in drawn only into the sun's shadow (layer 1), so the figures cost no extra shadow triangles
      const w = spec.h * 0.12, s = new THREE.Mesh(new THREE.CapsuleGeometry(w, spec.h - 2 * w - 0.05, 2, 8), stand);
      s.position.y = spec.h / 2; s.scale.set(1.25, 1, 0.7); s.castShadow = true; s.layers.set(1); g.add(s);
      if (spec.baby) { const b = new THREE.Mesh(new THREE.SphereGeometry(spec.baby.h * 0.22, 8, 6), stand); b.position.set(spec.baby.side * spec.h * 0.12, spec.h * 0.62, spec.h * 0.06); b.castShadow = true; b.layers.set(1); g.add(b); }
      g.traverse((o) => { if (o.isMesh && o.layers.mask === 1) { o.castShadow = false; o.receiveShadow = false; } });
      this.inner.add(g);
      return { i, g, spec, x: 0, y: 0, z: 0, yz: 0, yaw: 0, state: 'idle', timer: 0, leg: null, along: 0, s: 0, v0: 1, wait: 0, gait: 0, clock: i * 1.7 };
    });
  }
  // the built model to walk in: called after every rebuild
  setWorld(root) {
    this.root = root; this.col = []; root.updateMatrixWorld(true);
    root.traverse((o) => { if (o.isMesh && o.name && !NOT_SOLID.test(o.name)) this.col.push(o); });
    this.solids = this.col.filter((o) => !OPEN_GROUND.test(o.name)).map((o) => ({ o, box: new THREE.Box3().setFromObject(o) }));
    this.reset(false);
  }
  reset(reseed = true) {          // everyone back to a start spot, standing; a new seed run starts the same walk again
    if (reseed) this.rnd = rng(this.seed);
    for (const p of this.people) { const s = this.findSpot(SPOTS[p.i][0], SPOTS[p.i][1]); p.x = s.x; p.y = s.y; p.z = s.z; p.yz = s.z; p.state = 'idle'; p.timer = 0.5 + p.i * 0.45; p.leg = null; p.s = 0; p.wait = 0; p.yaw = (p.i * 2.3) % (Math.PI * 2); p.gait = 0; this.place(p); }
  }
  hit(o, d, far, all) { this.ray.set(o, d); this.ray.near = 0; this.ray.far = far; const h = this.ray.intersectObjects(this.col, false); return all ? h : h[0] || null; }
  ground(x, y, zRef) {            // what you would stand on at (x, y): { z, ok }. ok = open ground, not water or a plant.
    const h = this.hit(P3(x, y, zRef + 600), new THREE.Vector3(0, -1, 0), 4, true); if (!h.length) return { z: zRef, ok: false };
    const top = h.filter((q) => q.distance <= h[0].distance + 0.006);
    return { z: h[0].point.y / MM, ok: top.some((q) => OPEN_GROUND.test(q.object.name)) && !top.some((q) => WATER(q.object) || PLANT(q.object)) };
  }
  clearAt(x, y, z) {               // room for a body here: open ground under it and round it, nothing within 0.3m at knee or chest height
    const g = this.ground(x, y, z); if (!g.ok) return null;
    for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4, dx = Math.cos(a), dy = Math.sin(a);
      const e = this.ground(x + dx * CROWD.R, y + dy * CROWD.R, g.z); if (!e.ok || Math.abs(e.z - g.z) > CROWD.STEP_UP) return null;
      for (const hz of [CROWD.KNEE, CROWD.CHEST]) if (this.hit(P3(x, y, g.z + hz), new THREE.Vector3(dx, 0, -dy), CROWD.CLEAR * MM)) return null; }
    return g.z;
  }
  findSpot(x, y) {                 // the start spot, or the nearest clear point round it
    for (let r = 0; r <= 3000; r += 150) for (let k = 0; k < (r ? 12 : 1); k++) { const a = k * Math.PI / 6, px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
      const z = this.clearAt(px, py, 150); if (z !== null) return { x: px, y: py, z }; }
    return { x, y, z: 0 };
  }
  legPath(a, bx, by) {             // the straight path a -> b, checked once: ground heights along it, or null if anything is in the way
    const dx = bx - a.x, dy = by - a.y, len = Math.hypot(dx, dy); if (len < 300) return null;
    const ux = dx / len, uy = dy / len, px = -uy, py = ux, dir = new THREE.Vector3(ux, 0, -uy);
    for (const hz of [CROWD.KNEE, CROWD.CHEST]) for (const o of [-CROWD.R, 0, CROWD.R]) if (this.hit(P3(a.x + px * o, a.y + py * o, a.z + hz), dir, (len + CROWD.CLEAR) * MM)) return null;
    const n = Math.ceil(len / CROWD.SAMPLE), zs = [a.z]; let z = a.z;
    for (let k = 1; k <= n; k++) { const t = k / n, cx = a.x + dx * t, cy = a.y + dy * t;
      for (const o of [0, -CROWD.R, CROWD.R]) { const g = this.ground(cx + px * o, cy + py * o, z); if (!g.ok || g.z > z + CROWD.STEP_UP || g.z < z - CROWD.DROP) return null; if (!o) zs.push(g.z); }
      z = zs[zs.length - 1]; }
    if (this.clearAt(bx, by, z) === null) return null;
    return { ax: a.x, ay: a.y, bx, by, len, zs };
  }
  plan(p) {                        // a new point 2-6m away that nobody else is at or heading for, and a clear path to it. A few tries a frame.
    for (let k = 0; k < 6; k++) {
      const ang = this.rnd() * Math.PI * 2, d = 2000 + this.rnd() * 4000, bx = p.x + Math.cos(ang) * d, by = p.y + Math.sin(ang) * d;
      let crowded = false;
      for (const q of this.people) { if (q === p) continue;
        if (Math.hypot(q.x - bx, q.y - by) < 1200 || (q.leg && Math.hypot(q.leg.bx - bx, q.leg.by - by) < 1200)) { crowded = true; break; }
        if (!q.leg) { const t = Math.max(0, Math.min(1, ((q.x - p.x) * (bx - p.x) + (q.y - p.y) * (by - p.y)) / (d * d))); if (Math.hypot(p.x + (bx - p.x) * t - q.x, p.y + (by - p.y) * t - q.y) < 800) { crowded = true; break; } } }
      if (crowded) continue;
      const leg = this.legPath(p, bx, by); if (leg) { p.leg = leg; p.along = 0; p.v0 = (800 + this.rnd() * 400); p.wait = 0; p.state = 'walk'; return true; }
    }
    return false;
  }
  step(dt) {                       // one step of the whole crowd, dt seconds. Same order every time, so a seed run repeats exactly.
    for (const p of this.people) {
      p.clock += dt;
      if (p.state === 'idle') { p.s = 0; p.timer -= dt; if (p.timer <= 0 && !this.plan(p)) p.timer = 0.4 + this.rnd() * 0.6; this.place(p); continue; }
      const L = p.leg, dx = L.bx - L.ax, dy = L.by - L.ay, want = Math.atan2(dx, dy);       // yaw: 0 faces +y (into the yard)
      let dYaw = ((want - p.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI; p.yaw += Math.sign(dYaw) * Math.min(Math.abs(dYaw), dt * 4.5); dYaw = ((want - p.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      const left = L.len - p.along, top = Math.min(p.v0, Math.sqrt(2 * 900 * left) + 60) * Math.max(0, Math.cos(dYaw));
      p.s = Math.min(top, p.s + 1600 * dt);
      const go = Math.min(left, p.s * dt), t = (p.along + go) / L.len, nx = L.ax + dx * t, ny = L.ay + dy * t;
      let blocked = false;
      for (const q of this.people) { if (q === p) continue; const dn = Math.hypot(nx - q.x, ny - q.y); if (dn < CROWD.GAP + 50 && dn < Math.hypot(p.x - q.x, p.y - q.y)) { blocked = true; break; } }
      if (blocked) { p.s = 0; p.wait += dt; if (p.wait > 1.2 + p.i * 0.1) { p.state = 'idle'; p.leg = null; p.timer = 0.3 + this.rnd() * 0.5; } this.place(p); continue; }
      p.wait = 0; p.along += go; p.gait += go * MM; p.x = nx; p.y = ny;
      const f = t * (L.zs.length - 1), i0 = Math.min(L.zs.length - 1, Math.floor(f)), i1 = Math.min(L.zs.length - 1, i0 + 1); p.z = L.zs[i0] + (L.zs[i1] - L.zs[i0]) * (f - i0);
      if (L.len - p.along < 5) { p.state = 'idle'; p.leg = null; p.s = 0; p.timer = 2 + this.rnd() * 4; }
      this.place(p);
    }
  }
  place(p) {
    p.yz += (p.z - p.yz) * 0.35; const g = p.g; g.position.copy(P3(p.x, p.y, p.yz)); g.rotation.y = Math.PI - p.yaw;
    const walking = p.state === 'walk' && p.s > 40; g.userData.tick(walking ? p.gait : p.clock, walking, 1);
  }
  run(seconds, dt = 0.1) { for (let t = 0; t < seconds - 1e-9; t += dt) this.step(dt); }
  update(now, plan) {              // once a frame from the page. Pauses while the tab is hidden, and never jumps more than 0.1s.
    this.inner.visible = !plan;
    if (this.frozen || !this.group.visible || (typeof document !== 'undefined' && document.hidden)) { this.last = null; return; }
    const dt = this.last === null ? 0 : Math.min(0.1, now - this.last); this.last = now; if (dt > 0) this.step(dt);
  }
  setLook(look) {                 // called by the page's applyLook(): White = greys, every other look = full colour (Flat keeps the colours: the figures are already flat colour)
    const white = look === 'white' || look === 'plain'; this.look = look; const c = new THREE.Color();
    this.inner.traverse((o) => { if (!o.isMesh || o.layers.mask !== 1) return; const g = o.geometry;
      if (g.attributes.color && !o.userData.colC) { const C = g.attributes.color, W = C.clone();
        for (let i = 0; i < C.count; i++) { c.setRGB(C.getX(i), C.getY(i), C.getZ(i)); const s = c.clone().convertLinearToSRGB(), v = greyOf(s.r, s.g, s.b); c.setRGB(v, v, v).convertSRGBToLinear(); W.setXYZ(i, c.r, c.g, c.b); }
        o.userData.colC = C; o.userData.colW = W; }
      if (o.userData.colC) g.setAttribute('color', white ? o.userData.colW : o.userData.colC);
      if (!o.userData.matC) o.userData.matC = o.material;
      o.material = white && o.userData.matC.userData.white ? o.userData.matC.userData.white : o.userData.matC; });
  }
  triangles() { let n = 0; this.inner.traverse((o) => { if (o.isMesh && o.layers.mask !== 2) { const g = o.geometry; n += (g.index ? g.index.count : g.attributes.position.count) / 3; } }); return n; }
}
