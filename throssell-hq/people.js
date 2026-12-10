// Eight small faceted figures for the yard (copied from the round 5 test page, ids only). Units: metres, y up (same as model.js).
// makePerson(spec) returns a THREE.Group standing on y = 0, facing +z, with
//   group.userData.tick(t, walking, speed = 1)   speed = ground speed in m/s, so the feet match the ground
//   group.userData.spec, group.userData.topY
// No outside files. Each body part is one merged mesh, so the whole family is cheap to draw.
// Facing +z, a figure's own LEFT is +x and its RIGHT is -x.
import * as THREE from 'three';

const HAIR = { nearBlack: '#261B14', dark: '#231C18', darkBrown: '#2E231C', lightBrown: '#8E6E4C', blond: '#E3C987', black: '#0F0E0E' };

export const FAMILY = [
  { id: 'p1', ft: "6'2", h: 1.880, build: 'skinny', skin: '#E8C3A4', hair: 'sidePart', hairCol: HAIR.lightBrown,
    top: '#9DB7CF', collar: 'polo', shorts: '#4F5B66', hem: 0.62, feet: 'slides', shoeCol: '#1B1B1D', jaw: 0.92, lined: true },
  { id: 'p2', ft: "5'2", h: 1.575, build: 'stocky', skin: '#A47148', hair: 'long', hairCol: HAIR.dark,
    top: '#B5533C', dress: true, shorts: '#2E2E2E', feet: 'sandals', shoeCol: '#3A2A20', jaw: 0.98, fw: 1.05, woman: true, stride: 0.33, headTurn: 0.5 },
  { id: 'p3', ft: "6'1", h: 1.855, build: 'normal', skin: '#C4946C', hair: 'bigCurls', hairCol: HAIR.dark,
    top: '#17171A', collar: 'crew', sleeve: 'long', shorts: '#5E82AB', hem: 0.72, feet: 'shoes', shoeCol: '#141416', jaw: 1.0 },      // no-show socks: bare ankle into the shoe
  { id: 'p4', ft: "5'8", h: 1.727, build: 'athletic', skin: '#C99C74', hair: 'buzz', hairCol: HAIR.dark, cap: '#27365C',
    top: null, shorts: '#141414', hem: 1.07, wide: true, roundSh: true, feet: 'bare', tattoos: true, mullet: true, beard: 'full', chain: true, earring: true, jaw: 1.02 },
  { id: 'p5', ft: "6'", h: 1.829, build: 'veryMuscular', skin: '#CFA27C', skinGuess: true, hair: 'sweptBack', hairCol: HAIR.nearBlack, beard: 'stubble',
    top: null, shorts: '#3F5A7A', hem: 0.55, feet: 'bare', jaw: 1.1 },
  { id: 'p6', ft: "5'7", h: 1.702, build: 'muscular', skin: '#BE8F68', skinGuess: true, hair: 'buzz', hairCol: HAIR.black,
    top: '#F1F0EC', collar: 'crew', shorts: '#5C5C5C', hem: 0.6, feet: 'bare', beard: 'short', jaw: 1.04,
    baby: { h: 0.87, side: -1, hair: 'mop', hairCol: HAIR.dark, skin: '#CFA380', suit: '#E8C36A', nappy: '#F4F3EF' } },
  { id: 'p7', ft: "5'11", h: 1.803, build: 'muscular', skin: '#D8B08C', skinGuess: true, hair: 'short', hairCol: HAIR.darkBrown,
    top: null, shorts: '#8A7F6C', hem: 0.95, feet: 'bare', jaw: 1.06,
    baby: { h: 0.66, side: 1, hair: 'wisp', hairCol: HAIR.blond, skin: '#EBCBB0', suit: '#9EC3D6', nappy: '#9EC3D6' } },
  { id: 'p8', ft: "6'", h: 1.829, build: 'lean', skin: '#E0BC9A', skinGuess: true, hair: 'tightCurls', hairCol: HAIR.dark,
    top: '#F5F4F0', collar: 'crew', boxy: true, shorts: '#232427', hem: 1.05, wide: true, feet: 'bare', jaw: 0.95 },
];

// all as a share of height: sh = half width of the rib cage, d = half depth of the chest, arm / leg = limb radius
const BUILD = {
  skinny:       { sh: 0.092, d: 0.047, waist: 0.84, wd: 0.82, hip: 0.86, arm: 0.0195, leg: 0.036, neck: 0.46, trap: 0.50, pec: 0.05, delt: 1.0,  out: 0.07 },
  lean:         { sh: 0.100, d: 0.051, waist: 0.80, wd: 0.78, hip: 0.84, arm: 0.0235, leg: 0.040, neck: 0.50, trap: 0.52, pec: 0.10, delt: 1.08, out: 0.09 },
  normal:       { sh: 0.105, d: 0.057, waist: 0.88, wd: 0.90, hip: 0.90, arm: 0.0255, leg: 0.044, neck: 0.52, trap: 0.54, pec: 0.08, delt: 1.05, out: 0.09 },
  stocky:       { sh: 0.113, d: 0.079, waist: 1.08, wd: 1.08, hip: 1.17, arm: 0.0315, leg: 0.056, neck: 0.54, trap: 0.56, pec: 0.16, delt: 1.0,  out: 0.115 },
  athletic:     { sh: 0.112, d: 0.055, waist: 0.74, wd: 0.80, hip: 0.84, arm: 0.0285, leg: 0.047, neck: 0.55, trap: 0.57, pec: 0.17, delt: 1.14, out: 0.12 },
  muscular:     { sh: 0.116, d: 0.064, waist: 0.76, wd: 0.80, hip: 0.84, arm: 0.0340, leg: 0.053, neck: 0.60, trap: 0.64, pec: 0.20, delt: 1.22, out: 0.15 },
  veryMuscular: { sh: 0.127, d: 0.070, waist: 0.73, wd: 0.78, hip: 0.80, arm: 0.0395, leg: 0.059, neck: 0.66, trap: 0.70, pec: 0.25, delt: 1.26, out: 0.17 },
};

const TAU = Math.PI * 2, V3 = THREE.Vector3;
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const shade = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
const mix = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// One material for every flat-coloured part (colour is stored on the corners). Tattooed skin gets its own.
const VC = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true });
const WHITE = new THREE.Color('#ffffff');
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
      const key = typeof paint === 'string' ? VC : paint; if (!lists.has(key)) lists.set(key, []);
      lists.get(key).push({ g, col: typeof paint === 'string' ? new THREE.Color(paint) : WHITE }); return api;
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
          for (let i = 0; i < P.count; i++) { col[(o + i) * 3] = e.col.r; col[(o + i) * 3 + 1] = e.col.g; col[(o + i) * 3 + 2] = e.col.b; } o += P.count; e.g.dispose(); }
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
  g.fillRect(F - 34, 7, 44, 8.5); script(F + 14, 12, 20, 1.2);                                    // solid band across the base of the throat, small word beside it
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
  g.fillRect(192 - 40, 384 + 78, 50, 15); script(192 + 14, 384 + 86, 22, 1.3); sun(0, 384 + 52, 14, 12, 1.5); sun(256, 384 + 52, 14, 12, 1.5);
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
    A(box(0.40, 0.085, 0.12), browCol, [sx * 0.36 * fw, 0.36, 0.865], [0.1, sx * 0.34, -sx * 0.07]);
    A(box(0.19, 0.10, 0.08), '#1E1714', [sx * 0.36 * fw, 0.19, 0.86], [0, sx * 0.34, 0]);
    A(box(0.26, 0.05, 0.06), shade(skin, 0.8), [sx * 0.36 * fw, 0.085, 0.845], [0, sx * 0.34, 0]);                  // lower lid shadow
    A(ico(1, 0), skin, [sx * (0.83 * fw + 0.03), 0.02, -0.06], [0, sx * 0.4, 0], [U * 0.09, U * 0.23, U * 0.15]);
  }
  A(poly([[0, 0.30, 0.95], [-0.17, -0.30, 0.90], [0.17, -0.30, 0.90], [0, -0.22, 1.22]], [[0, 1, 3], [0, 3, 2], [1, 2, 3]]), shade(skin, 0.97));
  if (!spec.beard) A(box(spec.woman ? 0.36 : 0.40, spec.woman ? 0.075 : 0.05, 0.06), lip, [0, -0.60, 0.865]);
  if (spec.lined) for (const sx of [-1, 1]) A(box(0.04, 0.3, 0.05), shade(skin, 0.86), [sx * 0.3, -0.45, 0.87], [0, sx * 0.3, sx * 0.3]);   // cheek lines
  if (spec.earring) for (const sx of [-1, 1]) A(new THREE.TorusGeometry(0.1, 0.03, 4, 8), sx > 0 ? '#E6E8EA' : '#2A2B2F', [sx * (0.83 * fw + 0.1), -0.10, -0.05], [0, Math.PI / 2, 0]);   // a small hoop in each ear lobe (silver on his left, dark on his right)

  // hair: a thin shell that follows the skull. hl = the hairline height by direction, th = thickness.
  // Unless o.plain is set the hair starts paper thin at the hairline and thickens upward (no rim), and o.fade colours the lowest band lighter.
  const shell = (o) => {
    const n = 24, rows = 6, pos = [], lo = [], hi = [];        // rows sit on the skull's own rings, so the scalp never pokes through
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
  const r = rng(spec.h * 1000 | 0);
  const curls = (count, size, out, lo, det) => { for (let i = 0; i < count; i++) { const a = r() * TAU, s = Math.sin(a), y = lerp(lo(s), 1.3, Math.pow(r(), 0.8)), p = P(Math.min(y, 1.2)), rad = size * (0.8 + r() * 0.5);
    A(ico(1, det || 0), i % 3 ? hc : shade(hc, 1.5), [(p.rx + out) * Math.cos(a), y + (y > 0.9 ? out : 0), p.z + (p.rz + out) * s], [r() * 3, r() * 3, r() * 3], [U * rad, U * rad, U * rad]); } };

  if (spec.hair === 'buzz') shell({ col: mix(hc, skin, 0.03), fade: mix(hc, skin, 0.3), hl: HLN(0.80, 0.36, -0.42), th: () => 0.035 });
  if (spec.hair === 'sidePart') {       // short crop, combed over from a parting on his right
    shell({ fade: mix(hc, skin, 0.35), hl: HLN(0.90, 0.38, -0.42, 0.08), th: (s, c, y) => 0.07 + (y > 0.7 ? 0.09 * clamp(c * 0.8 + 0.55, 0, 1) : 0) });
    A(box(0.05, 0.05, 0.6), shade(skin, 0.9), [-0.46, 1.17, 0.3], [0.3, 0, 0.5]);
    A(box(0.62, 0.16, 0.26), hc, [0.16, 0.93, 0.82], [0.25, -0.12, 0.16]);
  }
  if (spec.hair === 'short') {          // short textured crop, pushed up at the front, tapered sides
    shell({ fade: mix(hc, skin, 0.38), hl: HLN(0.78, 0.36, -0.44), th: (s, c, y, i) => (y > 0.6 ? 0.10 + (i % 4 < 2 ? 0.05 : 0) : 0.05) + (s > 0.5 && y > 0.75 ? 0.10 : 0) });
    for (const x of [-0.3, 0, 0.3]) A(ico(1, 0), hc, [x, 1.16, 0.62], [x, 0.4, 0.3], [U * 0.26, U * 0.2, U * 0.24]);
  }
  if (spec.hair === 'sweptBack') {      // swept back off the forehead, fuller on top, tidy at the sides with the ears clear, loose waves at the back ending just past the nape (his reference photo, 10 Dec 2026)
    // hairline by angle from the front (degrees): forehead, temple corner, then straight down in front of the ear into a full sideburn that meets the beard, up over the ear, then down behind the ear to the jaw and round to the nape. No lighter fade band: all one near-black.
    const HLS = (sv) => { const ph = Math.acos(clamp(sv, -1, 1)) * 180 / Math.PI, T = [[0, 0.86], [40, 0.94], [58, 0.74], [66, 0.12], [70, -0.18], [81, -0.18], [86, 0.3], [100, 0.3], [108, -0.28], [128, -0.4], [180, -0.42]];
      let i = 0; while (i < T.length - 2 && ph > T[i + 1][0]) i++; return lerp(T[i][1], T[i + 1][1], clamp((ph - T[i][0]) / (T[i + 1][0] - T[i][0]), 0, 1)); };
    shell({ hl: HLS, taper: 0.12, th: (s, c, y) => (y > 0.55 ? 0.05 + 0.05 * clamp(s + 0.3, 0, 1) : 0.04) });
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
    const sm = (x) => x * x * (3 - 2 * x), greyF = mix(hc, '#9a958f', 0.38);
    // over the top: locks rise from the hairline in a curve, highest just above the front (about 4-5cm), then fall back over the crown.
    // Each lock is thick at the front (it fills down to the scalp, so the lift has body); the outer ones dip in two or three waves.
    const top = (u, w0, col, lift = 1) => { const g0 = 52 + 40 * u * u, g1 = 170, M = 12, q = [], wave = Math.abs(u) > 0.3;
      for (let i = 0; i < M; i++) { const s = i / (M - 1), gm = (g0 + (g1 - g0) * s) * Math.PI / 180, uu = u * (1 + 0.07 * s) + 0.03 * Math.sin(s * 6 + u * 9), w = Math.sqrt(Math.max(0, 1 - uu * uu)), d = new V3(uu, Math.sin(gm) * w, Math.cos(gm) * w).normalize();
        let L = s < 0.12 ? 0.02 + 0.30 * sm(s / 0.12) : 0.06 + 0.26 * Math.exp(-(((s - 0.12) / 0.3) ** 2));
        L *= lift * (1 - 0.45 * u * u) * (wave ? 1 - 0.32 * Math.max(0, Math.sin(s * Math.PI * 5 + u * 4)) : 1);
        q.push({ p: HC.clone().addScaledVector(d, skullR(d) + 0.02 + L * 0.45), o: d, w: w0 * (0.55 + 0.45 * sm(Math.min(1, s / 0.12))) * (s > 0.85 ? 1 - (s - 0.85) * 2.5 : 1), t: 0.03 + L * 0.25 }); }
      lock(q, col); };
    { const q = []; for (let i = 0; i < 9; i++) { const u = -0.8 + 1.6 * i / 8, gm = (66 + 30 * u * u) * Math.PI / 180, w = Math.sqrt(1 - u * u), d = new V3(u, Math.sin(gm) * w, Math.cos(gm) * w).normalize();      // the body of the lift under the front locks, so they read as one swept mass
      q.push({ p: HC.clone().addScaledVector(d, skullR(d) + 0.02), o: d, w: 0.17 * (1 - 0.3 * u * u), t: 0.15 * (1 - 0.45 * u * u) }); } lock(q, hc); }
    for (const u of [-0.74, -0.46, -0.16, 0.12, 0.41, 0.71]) top(u, 0.25, Math.abs(u) < 0.2 ? shade(hc, 1.2) : hc);
    for (const u of [-0.6, -0.02, 0.56]) top(u, 0.05, mix(hc, '#B9B4AE', 0.5), 1.12);      // two or three grey strands lying over the top, in the gaps between the locks
    // the sides: short and tidy, swept back from behind the temple corner; the lower lock passes over the top third of the ear and runs into the back clumps
    for (const sx of [-1, 1]) { let upper = null;
      { const M = 9, q = []; for (let i = 0; i < M; i++) { const s = i / (M - 1), th = 1.0 + 1.35 * s, y = 0.95 - 0.29 * sm(Math.max(0, (s - 0.35) / 0.65)) + 0.03 * Math.sin(s * Math.PI * 5), R = ringR(y, th), d0 = new V3(sx * Math.sin(th), 0, Math.cos(th)), off = 0.035 + 0.025 * s - 0.025 * Math.max(0, Math.sin(s * Math.PI * 5 + 1));
        q.push({ p: new V3(0, y, R.z).addScaledVector(d0, R.r + off), o: d0.clone().add(new V3(0, 0.35, 0)).normalize(), w: 0.12 * (0.5 + 0.5 * sm(Math.min(1, s / 0.25))), t: 0.035 }); } lock(q, hc); upper = q; }
      { const M = 10, q = []; for (let i = 0; i < M; i++) { const s = i / (M - 1), th = 1.15 + 1.35 * s, y = 0.6 - 0.4 * sm(Math.min(1, s / 0.45)) - 0.12 * sm(Math.max(0, (s - 0.6) / 0.4)), R = ringR(y, th), d0 = new V3(sx * Math.sin(th), 0, Math.cos(th));
        const ear = sm(clamp((th - 1.3) / 0.2, 0, 1)) * sm(clamp((2.05 - th) / 0.25, 0, 1)), off = 0.03 + 0.15 * ear + 0.03 * s;
        q.push({ p: new V3(0, y, R.z).addScaledVector(d0, R.r + off), o: d0.clone().add(new V3(0, 0.25, 0)).normalize(), w: 0.14 * (0.5 + 0.5 * sm(Math.min(1, s / 0.25))) * (s > 0.85 ? 1 - (s - 0.85) * 2.5 : 1), t: 0.04 }); } lock(q, hc); }
      for (const k of [1, 2, 4]) { const e = upper[k], n = e.o, pt = e.p.clone().addScaledVector(n, 2 * e.t + 0.004);      // a few grey hairs: small mid-grey faces on the side lock at the temple, and one at each sideburn, low contrast
        A(box(0.07, 0.045, 0.012), greyF, pt.toArray(), [0, Math.atan2(n.x, n.z), 0]); }
    }
    // the back: six separate tapered clumps, full at the back of the head, in close at the nape, then flipped out and up past the collar at staggered lengths;
    // a short inner row under them fills the back of the head, so only the ends stand apart
    const clump = (ph, yb, inner) => { const a = Math.min(1, Math.abs(ph) / 1.2), ys = 0.62 - 0.3 * a * a, M = inner ? 7 : 8, q = [], ye = inner ? -0.45 : yb;
      for (let i = 0; i < M; i++) { const s = i / (M - 1), y = ys + (ye - ys) * s, d0 = new V3(Math.sin(ph + 0.05 * Math.sin(s * 4 + ph * 3)), 0, -Math.cos(ph + 0.05 * Math.sin(s * 4 + ph * 3))), R = ringR(Math.max(y, -0.2), ph), tin = clamp((-0.2 - y) / 0.6, 0, 1);
        const off = 0.04 + 0.11 * Math.exp(-(((y - 0.05) / 0.45) ** 2)) - (inner ? 0.025 : 0);
        q.push({ p: new V3(0, y, R.z).addScaledVector(d0, R.r * (1 - 0.06 * tin) + off), o: d0, w: (inner ? 0.2 : 0.38) * (i === 0 ? 0.75 : 1) * (y < -0.3 ? Math.max(inner ? 0.62 : 0.85, 1 - (-0.3 - y) * 0.5) : 1) * (inner && i === M - 1 ? 0.4 : 1), t: 0.045 }); }
      if (!inner) { const B = q[M - 1]; q.push({ p: B.p.clone().addScaledVector(B.o, 0.035).add(new V3(0, -0.09, 0)), o: B.o, w: B.w * 0.8, t: 0.03 }); }      // a soft rounded tip, out a little and down (no hook)
      lock(q, !inner && Math.abs(ph) < 0.5 ? shade(hc, 1.15) : hc); };
    [[-0.95, -0.72], [-0.32, -1.02], [0.32, -0.94], [0.95, -0.78]].forEach(([ph, yb]) => clump(ph, yb, false));      // four broad wave tips falling past the collar
    for (const ph of [-0.96, -0.48, 0, 0.48, 0.96]) clump(ph, 0, true);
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
    curls(44, 0.33, 0.2, (s) => (s > 0.3 ? 0.66 : s > -0.35 ? 0.66 : 0.1));
  }
  if (spec.hair === 'tightCurls') {     // short tapered sides, a neat cap of tight curls on top
    shell({ fade: mix(hc, skin, 0.3), hl: HLN(0.78, 0.36, -0.5), th: (s, c, y) => (y > 0.5 ? 0.10 : 0.06) });
    curls(66, 0.245, 0.14, (s) => (s > 0.35 ? 0.6 : s > -0.3 ? 0.34 : -0.3));
  }
  if (spec.cap) {                       // navy cap worn forward, curved peak
    const cc = spec.cap, cr = (y, t, ty) => { const p = P(Math.min(y, 1.2)); return { y, ty, rx: p.rx + t, rz: p.rz + t, z: p.z }; };
    A(loft([cr(0.44, 0.07, 0.17), cr(0.70, 0.10, 0.10), cr(1.0, 0.13, 0.04), { y: 1.30, rx: 0.52, rz: 0.62, z: -0.06 }, { y: 1.40, rx: 0.16, rz: 0.2, z: -0.06 }], 12, { e: HE }), cc);
    A(loft([cr(0.44, 0.085, 0.17), cr(0.50, 0.085, 0.17)], 12, { e: HE }), shade(cc, 0.8));                                                // the band at the bottom edge
    A(ico(0.07, 0), shade(cc, 0.8), [0, 1.42, -0.06]);
    A(ico(1, 1), shade(cc, 0.7), [0, 0.52, -1.03], null, [U * 0.3, U * 0.2, U * 0.06]); A(box(0.66, 0.085, 0.05), shade(cc, 0.62), [0, 0.37, -1.07]); A(box(0.09, 0.11, 0.06), '#15161A', [0.14, 0.37, -1.08]);   // the opening at the back, and the adjuster strap
    const cols = 6, pv = [], pf = [];                                                                                                         // the peak: three rows of points, curved down at the sides
    for (let i = 0; i <= cols; i++) { const u = i / cols * 2 - 1, x0 = u * 0.72, z0 = 1.0 * Math.sqrt(Math.max(0, 1 - (x0 / 0.9) * (x0 / 0.9))), y0 = 0.46 + 0.17 * (z0 / 1.04), len = 0.9 * (1 - 0.5 * u * u);
      for (let j = 0; j < 3; j++) { const v = j / 2; pv.push([x0 * (1 - 0.14 * v * v), y0 - 0.07 * v - 0.10 * u * u * v, z0 - 0.04 + v * len]); } }
    for (let i = 0; i < cols; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j, b = a + 3; pf.push([a, a + 1, b], [b, a + 1, b + 1], [a, b, a + 1], [b, b + 1, a + 1]); }
    A(poly(pv, pf), shade(cc, 0.92));
  }
  if (spec.beard === 'full') {          // dense and rounded, about 5cm below the chin; thick moustache hiding the top lip; only the lower lip shows
    const bc = shade(HAIR.nearBlack, 0.85), lipC = mix(skin, '#A4564C', 0.55);
    for (const sx of [-1, 1]) { A(loft([{ y: 0.5, rx: 0.05, rz: 0.13, x: sx * 0.84, z: 0.30 }, { y: 0.15, rx: 0.06, rz: 0.15, x: sx * 0.875, z: 0.27 }, { y: -0.15, rx: 0.07, rz: 0.2, x: sx * 0.88, z: 0.3 }, { y: -0.35, rx: 0.07, rz: 0.24, x: sx * 0.85, z: 0.34 }], 6), bc);   // sideburn: from under the cap, in front of the ear, straight into the beard
      A(loft([{ y: 0.52, rx: 0.06, rz: 0.4, x: sx * 0.80, z: -0.42 }, { y: 0.3, rx: 0.07, rz: 0.36, x: sx * 0.84, z: -0.46 }, { y: 0.05, rx: 0.07, rz: 0.3, x: sx * 0.8, z: -0.56 }], 6), bc);   // short hair showing under the cap above and behind the ear
      A(loft([{ y: 0.56, rx: 0.06, rz: 0.36, x: sx * 0.80, z: -0.05 }, { y: 0.36, rx: 0.07, rz: 0.4, x: sx * 0.85, z: -0.08 }], 6), bc); }   // and over the top of the ear, so cap, side hair, sideburn and beard all join
    A(loft([{ y: -0.05, ty: -0.62, rx: 0.86 * jaw, rz: 0.60, z: 0.36 }, { y: -0.74, ty: -0.12, rx: 0.84 * jaw, rz: 0.64, z: 0.40 }, { y: -1.08, rx: 0.68, rz: 0.55, z: 0.45 }, { y: -1.32, rx: 0.5, rz: 0.40, z: 0.47 }, { y: -1.44, rx: 0.26, rz: 0.2, z: 0.47 }], 12, { e: 0.86 }), bc);
    A(box(0.44, 0.09, 0.08), skin, [0, -0.535, 0.875]);                                                                                     // skin of the upper lip edge
    A(box(0.40, 0.13, 0.10), lipC, [0, -0.625, 0.885]); A(box(0.34, 0.028, 0.11), shade(skin, 0.42), [0, -0.615, 0.886]);                   // lips, and the line between them
    A(loft([{ y: -0.36, rx: 0.40, rz: 0.52, z: 0.46 }, { y: -0.50, rx: 0.50, rz: 0.56, z: 0.44 }, { y: -0.625, rx: 0.56, rz: 0.52, z: 0.45 }], 12, { e: HE }), bc);   // moustache: one rounded band over the top lip (none of it shows), its corners running into the beard
  }
  if (spec.beard === 'short') {         // a short dark beard, a few millimetres thick, covering the jaw, chin and upper lip
    const bc = mix(hc, skin, 0.1), e = 0.04;
    A(loft([{ y: -1.065, rx: 0.34 * jaw + e, rz: 0.20, z: 0.50 + 0.10 + e }, { y: -0.86, rx: 0.60 * jaw + e, rz: 0.40, z: 0.32 + 0.12 + e }, { y: -0.55, rx: 0.74 * jaw + e, rz: 0.60, z: 0.14 + 0.14 + e }, { y: -0.30, ty: -0.22, rx: 0.79 * jaw + e, rz: 0.66, z: 0.10 + 0.14 + e }], 12, { e: HE }), bc);
    A(box(0.54, 0.12, 0.08), bc, [0, -0.45, 0.9]); for (const sx of [-1, 1]) A(box(0.1, 0.2, 0.08), bc, [sx * 0.29, -0.55, 0.895], [0, sx * 0.3, sx * 0.25]);
    A(box(0.36, 0.085, 0.06), mix(skin, '#8E4B40', 0.35), [0, -0.60, 0.93]); A(box(0.3, 0.024, 0.065), shade(skin, 0.5), [0, -0.59, 0.931]);
  }
  if (spec.beard === 'stubble') {       // short stubble (reference photo, 10 Dec 2026): near-black, about 85% hair colour on the jaw and chin and 75% on the cheeks; the cheek line runs diagonally from the
    // bottom of the sideburn down to just above the mouth corner, so the cheeks above it stay skin; a thin moustache joins it at the mouth corners, lips left showing
    const jawC = mix(hc, skin, 0.15), cheekC = mix(hc, skin, 0.25), br = (y, rx, rz, z, e, ty) => ({ y, ty, rx: rx + e, rz, z: z + e });
    A(loft([br(-1.065, 0.34 * jaw, 0.20, 0.60, 0.011), br(-0.86, 0.60 * jaw, 0.54, 0.30, 0.011), br(-0.70, 0.70 * jaw, 0.66, 0.20, 0.009)], 12, { e: HE }), jawC);
    A(loft([br(-0.70, 0.70 * jaw, 0.66, 0.20, 0.009), br(0.185, 0.84, 0.77, 0.11, 0.008, -0.73)], 12, { e: HE }), cheekC);
    for (const sx of [-1, 1]) [[72, 0.075], [58, 0.035], [45, 0.085], [33, 0.03]].forEach(([deg, up]) => { const a = deg * Math.PI / 180, yl = 0.185 - 0.73 * Math.cos(a), r = 0.035;      // the top edge breaks into steps up the cheek
      A(box(0.15, 0.09 + up, 0.02), cheekC, [sx * (0.83 + r) * Math.sin(a), yl + (up - 0.03) / 2, 0.12 + (0.76 + r) * Math.cos(a)], [0, sx * a, 0]); });
    A(box(0.44, 0.09, 0.04), cheekC, [0, -0.505, 0.895]); for (const sx of [-1, 1]) A(box(0.07, 0.17, 0.04), cheekC, [sx * 0.25, -0.575, 0.875], [0, sx * 0.35, sx * 0.2]);
    A(box(0.36, 0.085, 0.06), mix(skin, '#8E4B40', 0.35), [0, -0.60, 0.93]); A(box(0.3, 0.024, 0.065), shade(skin, 0.5), [0, -0.59, 0.931]);
  }
  if (spec.mullet) {                    // long at the back (reference photo, 10 Dec 2026): straight dark hair from under the cap, past the nape, to about the shoulders
    const nk = -(BUILD[spec.build].neck + 0.17), mc = shade(HAIR.nearBlack, 0.95);
    A(loft([{ y: 0.40, rx: 0.70, rz: 0.30, z: -0.78 }, { y: 0.0, rx: 0.72, rz: 0.26, z: -0.86 }, { y: -0.6, rx: 0.62, rz: 0.12, z: nk + 0.02 }, { y: -1.2, rx: 0.66, rz: 0.10, z: nk - 0.05 }, { y: -1.6, rx: 0.70, rz: 0.09, z: nk - 0.12 }, { y: -1.94, rx: 0.64, rz: 0.06, z: nk - 0.2 }].reverse(), 10, { e: 0.9 }), mc);
  }
  if (spec.ratTail) {                   // one long, dark, wavy tail from under the back of the cap down to the top of the back tattoo (the rest is buzzed)
    const nk = -(BUILD[spec.build].neck + 0.17);
    A(loft([{ y: 0.24, rx: 0.13, rz: 0.05, z: -1.0 }, { y: -0.25, rx: 0.12, rz: 0.06, x: 0.03, z: -0.86 }, { y: -0.65, rx: 0.10, rz: 0.06, x: -0.04, z: nk }, { y: -1.05, rx: 0.12, rz: 0.065, x: 0.05, z: nk - 0.02 }, { y: -1.45, rx: 0.15, rz: 0.07, x: -0.05, z: nk - 0.08 },
      { y: -1.8, rx: 0.16, rz: 0.07, x: 0.05, z: nk - 0.12 }, { y: -2.1, rx: 0.12, rz: 0.06, x: -0.03, z: nk - 0.2 }, { y: -2.32, rx: 0.04, rz: 0.03, x: 0.02, z: nk - 0.24 }].reverse(), 6), shade(hc, 0.85));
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
  const g = new THREE.Group(), h = b.h, sk = b.skin, bt = batcher(g), v = (x, y, z) => new V3(x * h, y * h, z * h);
  bt.add(loft([{ y: 0, rx: 0.055, rz: 0.05 }, { y: 0.035, rx: 0.102, rz: 0.097 }, { y: 0.10, rx: 0.104, rz: 0.098 }, { y: 0.19, rx: 0.094, rz: 0.086 }, { y: 0.255, rx: 0.08, rz: 0.07 }, { y: 0.295, rx: 0.045, rz: 0.045 }].map((q) => ({ y: q.y * h, rx: q.rx * h, rz: q.rz * h })), 8), b.suit);
  bt.add(loft([{ y: -0.004, rx: 0.06, rz: 0.055 }, { y: 0.035, rx: 0.108, rz: 0.103 }, { y: 0.085, rx: 0.109, rz: 0.103 }, { y: 0.095, rx: 0.1, rz: 0.094 }].map((q) => ({ y: q.y * h, rx: q.rx * h, rz: q.rz * h })), 8), b.nappy);
  for (const sx of [-1, 1]) {
    const out = sx === side, hip = v(sx * 0.055, 0.055, 0.04);                                                                          // out = the baby's limb on the outside (away from the parent's body)
    const knee = hip.clone().add((out ? new V3(sx * 0.3, -0.38, 0.87) : new V3(sx * 0.8, -0.35, 0.48)).normalize().multiplyScalar(0.15 * h)), foot = knee.clone().add((out ? new V3(sx * 0.02, -0.97, 0.22) : new V3(sx * 0.1, -0.97, 0.12)).normalize().multiplyScalar(0.14 * h));
    bt.seg(hip, knee, 0.05 * h, sk); bt.seg(knee, foot, 0.04 * h, sk); bt.add(ico(0.04 * h, 0), sk, [foot.x, foot.y - 0.03 * h, foot.z + 0.022 * h], null, [0.9, 0.8, 1.5]);
    const shd = v(sx * 0.088, 0.245, 0.005), el = shd.clone().add((out ? new V3(-sx * 0.2, -0.2, 0.95) : new V3(sx * 0.25, 0.35, 0.9)).normalize().multiplyScalar(0.10 * h)), hand = el.clone().add((out ? new V3(-sx * 0.6, 0.3, 0.75) : new V3(sx * 0.1, 0.5, 0.85)).normalize().multiplyScalar(0.10 * h));   // outside arm: hand on the parent's chest; the other up on the shoulder
    bt.seg(shd, el, 0.036 * h, b.suit); bt.seg(el, hand, 0.03 * h, sk); bt.add(ico(0.033 * h, 0), sk, [hand.x, hand.y, hand.z]);
  }
  bt.flush();
  const head = new THREE.Group(), R = 0.105 * h; head.position.y = 0.295 * h + R * 0.9; g.add(head); const hb = batcher(head);
  hb.add(ico(R, 1), sk, null, null, [1, 1.0, 1.04]); hb.add(ico(R * 0.62, 0), sk, [0, -R * 0.42, R * 0.3], null, [1.25, 0.8, 1]);                  // round head, chubby cheeks
  for (const sx of [-1, 1]) { hb.add(box(R * 0.2, R * 0.2, R * 0.1), '#1E1714', [sx * R * 0.36, R * 0.0, R * 0.95], [0, sx * 0.35, 0]); hb.add(ico(R * 0.2, 0), sk, [sx * R * 0.98, -R * 0.05, 0], null, [0.6, 1, 0.8]); }
  hb.add(ico(R * 0.13, 0), shade(sk, 0.95), [0, -R * 0.22, R * 1.03]); hb.add(box(R * 0.24, R * 0.05, R * 0.05), shade(sk, 0.7), [0, -R * 0.5, R * 0.93]);
  if (b.hair === 'mop') { const cg = new THREE.SphereGeometry(R * 1.09, 8, 4, 0, TAU, 0, Math.PI * 0.52); hb.add(cg, b.hairCol, [0, R * 0.02, -R * 0.04], [-0.32, 0, 0]); hb.add(ico(R * 0.3, 0), b.hairCol, [R * 0.2, R * 0.8, R * 0.62]); hb.add(ico(R * 0.26, 0), b.hairCol, [-R * 0.3, R * 0.86, R * 0.5]); }
  else { const cg = new THREE.SphereGeometry(R * 1.045, 8, 3, 0, TAU, 0, Math.PI * 0.42); hb.add(cg, b.hairCol, [0, R * 0.01, -R * 0.03], [-0.3, 0, 0]); hb.add(ico(R * 0.2, 0), b.hairCol, [0, R * 0.98, R * 0.36], null, [1, 0.7, 1.3]); }
  hb.flush(); g.userData.head = head; return g;
}

// ---------- a person ----------
export function makePerson(spec) {
  const H = spec.h, B = BUILD[spec.build], U = H * 0.062, g = new THREE.Group(); g.name = spec.id;
  const skin = spec.skin, ink = spec.tattoos ? tattooMaterial(skin) : null, bare = ink || skin, topCol = spec.top, shirt = !!topCol, shortsCol = spec.shorts;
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
  T.forEach((r) => { r.y *= H; });
  const at = (yH, k) => { const r = ringAt(T, yH * H); return { y: r.y, rx: r.rx * k, rz: r.rz * r.k * k, z: r.z }; };
  const frontZ = (yH, x) => { const r = ringAt(T, yH * H); return r.z + r.rz * r.k * Math.sqrt(Math.max(0, 1 - (x / r.rx) * (x / r.rx))); };
  bb.add(loft(T, 12, { uv: RECT.torso, e: 0.92 }), shirt ? topCol : bare);

  if (spec.dress) { bb.add(loft([at(0.806, 1.05), at(0.827, 1.07), at(0.842, 1.05)], 12, { e: 0.92 }), skin);                         // wide neckline
    bb.add(loft([at(0.585, 1.03), at(0.60, 1.04), at(0.615, 1.03)], 12, { e: 0.92 }), shade(topCol, 0.78)); }                           // belt line
  else {
    if (spec.wide) { const lw = H * B.leg, R = (y, rx, rz) => ({ y: y * H, rx, rz, z: lw * 0.04 });                                         // wide soft shorts: one smooth seat, no step at the hip, elastic band sitting low
      rb.add(loft([R(0.425, hipW * 0.3, lw * 1.12), R(0.445, hipW * 0.5 + lw * 0.6, lw * 1.24), R(0.47, hipW * 0.5 + lw * 1.22, lw * 1.3), R(0.5, hipW * 0.5 + lw * 1.23, lw * 1.28), R(0.528, hipW * 0.5 + lw * 1.2, lw * 1.2), at(0.55, 1.1)], 12, { e: 0.95 }), shortsCol);
      rb.add(loft([at(0.549, 1.095), at(0.553, 1.108), at(0.566, 1.108), at(0.57, 1.085)], 12, { e: 0.95 }), mix(shortsCol, '#ffffff', 0.055)); }
    const bg = spec.baggy ? 1.13 : 1; if (!spec.wide) rb.add(loft([at(0.455, 1.1 * bg), at(0.485, 1.08 * bg), at(0.53, 1.08 * bg), at(shirt ? 0.55 : spec.baggy ? 0.568 : 0.582, 1.07)], 12, { e: 0.92 }), shortsCol);
    if (!shirt && !spec.wide) { const w0 = spec.baggy ? 0.552 : 0.570; rb.add(loft([at(w0, 1.09), at(w0 + 0.018, 1.09)], 12, { e: 0.92 }), shade(shortsCol, spec.baggy ? 2.3 : 0.72)); }                    // waistband
    if (shirt && !spec.boxy) { const sHem = spec.shirtHem || 0.522; const hr = (y, k) => Object.assign(at(Math.max(y, 0.5), k), { y: y * H }); bb.add(loft([hr(sHem, spec.shirtHem ? 1.28 : 1.22), hr(sHem + 0.04, 1.2), at(0.625, 1.03)], 12, { e: 0.92 }), topCol);   // loose shirt hem
      bb.add(loft([hr(sHem - 0.002, spec.shirtHem ? 1.288 : 1.228), hr(sHem + 0.006, spec.shirtHem ? 1.284 : 1.226)], 12, { e: 0.92 }), shade(topCol, 0.86)); }
  }
  const arR = H * B.arm, stK = H * 0.0032;
  if (shirt) {                                                                                                                       // the cloth runs from the neck over the top of the arm in one line (no ball at the shoulder)
    const Y = (y, rx, k) => { const r = at(y, 1); return { y: y * H, rx, rz: r.rz * k, z: r.z }; };
    if (spec.boxy) { const W = sh * 1.15, D = d * 1.3, X2 = sh + arR * 1.86, Q = (y, rx, rz) => ({ y: y * H, rx, rz });              // wide square body, dropped shoulders, hem at the hip
      bb.add(loft([Q(0.493, W * 1.03, D * 1.04), Q(0.62, W, D), Q(0.76, W, D), Q(0.781, X2, D * 0.96), Q(0.792, X2 * 0.98, D * 0.93), Q(0.804, X2 * 0.86, D * 0.86), Q(0.815, X2 * 0.66, D * 0.76), Q(0.823, X2 * 0.46, D * 0.66), at(0.829, 1.03)], 12, { e: 0.8 }), topCol);
      bb.add(loft([Q(0.491, W * 1.036, D * 1.046), Q(0.499, W * 1.034, D * 1.044)], 12, { e: 0.8 }), shade(topCol, 0.9)); }
    else { const X = sh + arR * 1.2 + stK * 1.3, lowCol = topCol, upCol = spec.dress ? skin : topCol;
      bb.add(loft([Y(0.772, X, 0.9), Y(0.788, X, 0.9), Y(0.799, X * 0.95, 0.93), Y(0.808, X * 0.84, 0.96)], 12, { e: 0.92 }), lowCol);
      bb.add(loft([Y(0.808, X * 0.84, 0.96), Y(0.818, X * 0.64, 0.98), at(0.827, 1.025)], 12, { e: 0.92 }), upCol); }
  }
  const cbInv = [];                    // the collar bone pieces, kept so the necklace can sit over them
  if (!shirt) {                                                                                                                      // shirt off: abs, navel, collar bones
    if (!ink) for (const row of [0.703, 0.670, 0.637]) for (const sx of [-1, 1]) { const x = sx * sh * 0.2, bx = box(sh * 0.31, H * 0.027, H * 0.014); bx.rotateY(sx * 0.16); bx.translate(x, row * H, frontZ(row, x) - H * 0.0035);
      bb.add(cylUV(bx, T[0].y, T[T.length - 1].y, RECT.torso), bare); }                                                              // (the tattooed torso has its abs drawn as shadow in the picture, so the ink is not broken up)
    for (const sx of [-1, 1]) { const cx = sx * sh * 0.42, ey = H * 0.004, sl = Math.atan(-(frontZ(0.812, Math.abs(cx) + ey) - frontZ(0.812, Math.abs(cx) - ey)) / (2 * ey));      // collar bones: laid along the curve of the chest (they stand out only about 2mm), so a necklace can lie over them
      const M = new THREE.Matrix4().makeTranslation(cx, H * 0.812, frontZ(0.812, Math.abs(cx)) - H * 0.003).multiply(new THREE.Matrix4().makeRotationY(sx * sl)).multiply(new THREE.Matrix4().makeRotationZ(sx * 0.12));
      const cb = box(sh * 0.62, H * 0.008, H * 0.01); cb.applyMatrix4(M); cbInv.push([M.clone().invert(), sh * 0.31, H * 0.004, H * 0.005]); bb.add(cylUV(cb, T[0].y, T[T.length - 1].y, RECT.torso), ink ? skin : bare); }
    if (B.trap > 0.6) for (const sx of [-1, 1]) { const tr = poly([[sx * neckR * 0.8, H * 0.85, -U * 0.2], [sx * sh * 0.86, H * 0.812, -d * 0.15], [sx * neckR * 0.8, H * 0.82, d * 0.3], [sx * neckR * 0.8, H * 0.81, -d * 0.6]], sx > 0 ? [[0, 2, 1], [0, 1, 3], [0, 3, 2], [1, 2, 3]] : [[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]]);
      tr.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(8), 2)); bb.add(cylUV(tr, T[0].y, T[T.length - 1].y, RECT.torso), bare); }           // traps
  }
  if (spec.collar === 'crew') { const rc = neckR * 1.6, t = clamp((sh * B.trap - rc) / (sh * B.trap - neckR * 1.12), 0, 1), yc = 0.827 + 0.015 * t;       // a normal crew neck: a low rib band, the base of the neck showing inside it
    bb.add(loft([at(yc + 0.0005, 1.07), at(yc + 0.008, 1.08), { y: H * 0.856, rx: neckR * 1.06, rz: neckR * 1.05, z: -U * 0.08 }], 12, { e: 0.92 }), skin);
    bb.add(loft([at(yc - 0.005, 1.03), at(yc - 0.002, 1.13), at(yc + 0.003, 1.13), at(yc + 0.0045, 1.06)], 12, { e: 0.92 }), shade(topCol, spec.boxy ? 0.9 : 1.35)); }
  if (spec.collar === 'polo') { bb.add(loft([{ y: H * 0.83, rx: neckR * 1.7, rz: neckR * 1.5, z: -U * 0.02 }, { y: H * 0.862, rx: neckR * 1.2, rz: neckR * 1.15, z: -U * 0.1 }], 10), shade(topCol, 0.86));
    bb.add(box(H * 0.012, H * 0.07, H * 0.006), shade(topCol, 0.8), [0, H * 0.79, frontZ(0.79, 0) + H * 0.001]);
    for (const k of [0, 1]) bb.add(box(H * 0.006, H * 0.006, H * 0.004), '#F4F1EA', [0, H * (0.805 - k * 0.03), frontZ(0.80 - k * 0.03, 0) + H * 0.004]); }
  bb.add(loft([{ y: H * 0.822, rx: neckR * 1.1, rz: neckR * 1.08, z: -U * 0.06 }, { y: H * 0.86, rx: neckR, rz: neckR, z: -U * 0.08 }, { y: H * 0.896, rx: neckR * 0.96, rz: neckR * 0.98, z: -U * 0.1 }], 10, { uv: RECT.neck }), bare);
  if (spec.chain) {                    // a thin chain laid on the skin: round the neck, then a soft U on the chest to the top of the sternum. Each point is found by casting
    // a ray out from the middle of the neck against the body actually built (neck, chest, collar bones), so no part of it is inside the body or out in the air
    const silver = '#DCDFE2', cr = H * 0.00095, gap = cr + H * 0.0007, zc = -U * 0.07, yTop = H * 0.858, yLow = H * 0.806;
    const tris = []; for (const g of bb.geos()) { const P = g.attributes.position.array; for (let i = 0; i < P.length; i += 9) tris.push(P.slice(i, i + 9)); }
    const out = (y, th) => { const o = new V3(0, y, zc), d = new V3(Math.sin(th), 0, Math.cos(th)), e1 = new V3(), e2 = new V3(), pv = new V3(), tv = new V3(), qv = new V3(), a = new V3(), b = new V3(), c = new V3(); let best = 0;
      for (const t of tris) { a.set(t[0], t[1], t[2]); b.set(t[3], t[4], t[5]); c.set(t[6], t[7], t[8]); e1.subVectors(b, a); e2.subVectors(c, a); pv.crossVectors(d, e2); const det = e1.dot(pv); if (Math.abs(det) < 1e-12) continue;
        tv.subVectors(o, a); const u = tv.dot(pv) / det; if (u < 0 || u > 1) continue; qv.crossVectors(tv, e1); const v = d.dot(qv) / det; if (v < 0 || u + v > 1) continue; const k = e2.dot(qv) / det; if (k > best) best = k; }
      return { p: o.clone().addScaledVector(d, best + gap), r: best }; };
    const pts = []; for (let i = 0; i <= 48; i++) { const th = Math.PI * (i / 24 - 1), y = yLow + (yTop - yLow) * Math.min(1, 0.8 * (1 - Math.cos(th))); pts.push(out(y, th).p); }      // th 0 is straight ahead; flat at the bottom, so a soft U
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; bb.addM(new THREE.CylinderGeometry(cr, cr, a.distanceTo(b) + cr, 4), silver, segMatrix(a, b)); }
    const pY = yLow - H * 0.008, pz = Math.max(out(pY + H * 0.006, 0).p.z, out(pY - H * 0.006, 0).p.z); bb.add(box(H * 0.008, H * 0.012, H * 0.003), '#EEF0F2', [0, pY, pz + H * 0.001]); }      // the pendant, resting on the top of the sternum

  // head
  const head = new THREE.Group(); head.position.set(0, H - 1.27 * U, 0); ub.add(head); const hb = batcher(head); makeHead(spec, U, hb); hb.flush();
  bb.flush(); rb.flush();

  // arms: shoulder -> elbow -> hand. Sleeves are a thin layer that follows the arm and ends mid-bicep with a hem (spec.sleeve 'long' = to the wrist).
  const arms = [], La = H * 0.165, Lf = H * 0.14, ar = H * B.arm, dl = shirt ? 1 + (B.delt - 1) * 0.5 : B.delt, longS = shirt && spec.sleeve === 'long', sleeve = shirt && !longS ? (spec.dress ? 0.3 : 0.47) : 0, st = H * 0.0032;
  for (const sx of [-1, 1]) {
    const p = new THREE.Group(); p.position.set(sx * (sh + ar * 0.22), H * 0.787, 0); ub.add(p); const ab = batcher(p), a0 = sx > 0 ? Math.PI : 0, pad = longS ? st : 0, rs = spec.roundSh, aTop = shirt ? Math.min(ar * 1.1 * dl, H * (spec.boxy ? 0.007 : spec.dress ? 0.021 : 0.012)) : ar * 1.1 * dl * (rs ? 0.8 : 1);
    const U_ = (rs ? [{ y: aTop, rx: ar * 0.14, rz: ar * 0.16, x: -sx * ar * 0.5 }, { y: aTop * 0.9, rx: ar * 0.5 * dl, rz: ar * 0.56 * dl, x: -sx * ar * 0.4 }, { y: aTop * 0.66, rx: ar * 0.8 * dl, rz: ar * 0.87 * dl, x: -sx * ar * 0.22 }, { y: aTop * 0.28, rx: ar * 0.99 * dl, rz: ar * 1.06 * dl, x: -sx * ar * 0.07 }]
      : [{ y: aTop, rx: ar * 0.36, rz: ar * 0.4 }, { y: aTop * 0.56, rx: ar * (shirt ? 0.78 : 0.84 * dl), rz: ar * (shirt ? 0.86 : 0.9 * dl) }]).concat([{ y: -ar * 0.5, rx: ar * (shirt ? 0.97 : 1.08 * dl), rz: ar * (shirt ? 1.04 : 1.14 * dl) }, { y: -La * 0.36, rx: ar * 0.9, rz: ar * 0.98 }, { y: -La * 0.55, rx: ar * 0.97, rz: ar * 1.06, z: ar * 0.1 }, { y: -La * 0.85, rx: ar * 0.78, rz: ar * 0.82 }, { y: -La, rx: ar * 0.7, rz: ar * 0.72 }]);
    ab.add(loft(U_.map((q) => ({ y: q.y, rx: q.rx + pad, rz: q.rz + pad, z: q.z, x: q.x })), 8, { uv: sx < 0 ? RECT.upperR : RECT.upperL, a0 }), longS ? topCol : bare);
    if (sleeve && spec.boxy) { const k = 1.62, e0 = -La * 0.9;                                                                        // boxy tee: a wide straight sleeve to about the elbow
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
    const Th = [{ y: H * 0.03, rx: lr * 0.9, rz: lr * 0.95 }, { y: -H * 0.05, rx: lr, rz: lr * 1.06, z: lr * 0.04 }, { y: -L1 * 0.55, rx: lr * 0.86, rz: lr * 0.94, z: lr * 0.08 }, { y: -L1 * 0.86, rx: lr * 0.62, rz: lr * 0.66 }, { y: -L1 * 0.95, rx: lr * 0.6, rz: lr * 0.66, z: lr * 0.05 }, { y: -L1 - H * 0.012, rx: lr * 0.52, rz: lr * 0.56 }];
    tb.add(loft(Th, 8), skin);
    if (spec.wide) { const hy = -L1 * hem, q = [[H * 0.02, 1.0, 1.05, 0], [-H * 0.035, 1.22, 1.28, 0.02], [-H * 0.07, 1.26, 1.31, 0.05], [hy * 0.5, 1.3, 1.37, 0.2], [hy + H * 0.012, 1.36, 1.47, 0.4], [hy, 1.37, 1.49, 0.43]]      // wider than the thigh, opening out a little to a hem just past the knee
        .map((r) => ({ y: r[0], rx: lr * r[1], rz: lr * r[2], x: sx * lr * r[3], z: lr * 0.05 })).reverse();
      tb.add(loft(q, 10), shortsCol); }
    else if (!spec.dress) { const ThA = Th.slice().reverse(), ks = [1.13, 1.13, 1.2, 1.3], q = [0.03 * H, -0.05 * H, -L1 * hem * 0.55, -L1 * hem].map((y, i) => { const r = ringAt(ThA, y); return { y, rx: Math.max(r.rx, lr * 0.8) * ks[i] * bag, rz: Math.max(r.rz, lr * 0.8) * ks[i] * bag, z: r.z }; }); q.reverse();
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
      root.position.set(0, 0, 0); body.position.x = -a * H * 0.006; body.rotation.set(0, 0, a * 0.016); body.scale.z = 1 + br * 0.012;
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
