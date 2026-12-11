// model.js — builds every shape from data.js. Looks swap materials only; geometry never changes with the look.
import * as THREE from 'three';
import { derive, PLACEHOLDER as P, PALETTE, HW, fmt } from './data.js?v=2026-12-12b';

const M = 0.001;
// ---------- textures (drawn once) ----------
function canvasTex(w, h, draw, rx, ry) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function rng(seed) { let s = seed; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
function noise(g, w, h, base, amp, seed, grain = 2) {
  const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let i = 0; i < w * h / (grain * 3); i++) {
    const v = r(); g.fillStyle = v > 0.5 ? `rgba(255,255,255,${amp * r()})` : `rgba(0,0,0,${amp * r()})`;
    g.fillRect(r() * w, r() * h, grain * (1 + r() * 2), grain * (1 + r()));
  }
}
// French pattern, one repeat = 1,218 × 812 (6 × 4 cells of 203). Indicative: real sizes come from the supplier.
const FRENCH = [[0, 0, 3, 2], [3, 0, 2, 2], [5, 0, 1, 2], [0, 2, 2, 2], [2, 2, 3, 2], [5, 2, 1, 1], [5, 3, 1, 1]];
function french(plain) {
  return canvasTex(768, 512, (g, w, h) => {
    if (plain) { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); } else noise(g, w, h, PALETTE.travertine, 0.10, 7, 3);
    const r = rng(11), cw = w / 6, ch = h / 4;
    for (const [x, y, a, b] of FRENCH) {
      if (!plain) { g.fillStyle = `rgba(${r() > 0.5 ? '255,250,235' : '120,100,70'},${0.05 + r() * 0.07})`; g.fillRect(x * cw, y * ch, a * cw, b * ch); }
      g.strokeStyle = plain ? '#c9c9c6' : 'rgba(120,105,80,0.55)'; g.lineWidth = plain ? 2 : 2.5; g.strokeRect(x * cw, y * ch, a * cw, b * ch);
    }
  }, 1 / 1.218, 1 / 0.812);
}
function boards(plain, base, pitch, vertical) {      // stripes vary along v (or u when vertical)
  return canvasTex(vertical ? 64 : 256, vertical ? 256 : 64, (g, w, h) => {
    if (plain) { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); } else {
      noise(g, w, h, base, 0.10, 5, 1);
      const r = rng(3); for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(40,20,5,${0.04 + r() * 0.06})`; vertical ? g.fillRect(r() * w, 0, 1, h) : g.fillRect(0, r() * h, w, 1); }
    }
    g.fillStyle = plain ? '#bdbdb9' : 'rgba(30,15,5,0.75)';
    vertical ? g.fillRect(0, 0, plain ? 4 : 14, h) : g.fillRect(0, 0, w, plain ? 4 : 5);
  }, vertical ? 1 / pitch : 1 / 2.4, vertical ? 1 / 2.4 : 1 / pitch);
}
function speckle(base, amp, seed, size) { return canvasTex(256, 256, (g, w, h) => noise(g, w, h, base, amp, seed, 2), 1 / size, 1 / size); }

let TEX = null;
function textures() {
  if (TEX) return TEX;
  TEX = { travP: french(true), travM: french(false),
    deckP: boards(true, '#fff', 0.14, false), deckM: boards(false, PALETTE.ipe, 0.14, false),
    cladP: boards(true, '#fff', 0.061, true), cladM: boards(false, '#7b5236', 0.061, true),
    lawnM: speckle(PALETTE.lawn, 0.16, 21, 1.5), turfM: speckle('#6f8f4e', 0.10, 22, 0.8), soilM: speckle('#5a4636', 0.18, 23, 1.0),
    renderM: speckle(PALETTE.render, 0.06, 24, 0.6),
    brickM: canvasTex(480, 344, (g, w, h) => { noise(g, w, h, '#cdc3a6', 0.06, 31, 2); const r = rng(33); for (let c = 0; c < 8; c++) for (let b = -1; b < 4; b++) { const v = 196 + Math.floor(r() * 26); g.fillStyle = `rgb(${v + 22},${v + 6},${v - 42})`; g.fillRect(b * 120 + (c % 2 ? 60 : 0) + 3, c * 43 + 3, 114, 37); } }, 1 / 0.96, 1 / 0.688),
    timberM: boards(false, '#8a4a2c', 0.15, false), roofGM: boards(false, '#8b9287', 0.076, true), roofDM: boards(false, '#7d848b', 0.076, true), concM: speckle('#b9b7b0', 0.08, 25, 1.2), saunaM: boards(false, PALETTE.sauna, 1 / 66, true) };
  return TEX;
}
// key: [plain colour, plain map, material colour, material map, extra]
function matDefs() {
  const T = textures();
  return {
    trav: ['#ffffff', T.travP, '#ffffff', T.travM, { roughness: 0.85 }],
    deck: ['#ffffff', T.deckP, '#ffffff', T.deckM, { roughness: 0.7 }],
    clad: ['#ffffff', T.cladP, '#ffffff', T.cladM, { roughness: 0.75 }],
    lawn: ['#f4f4f1', null, '#ffffff', T.lawnM, { roughness: 1 }],
    turf: ['#eeeeea', null, '#ffffff', T.turfM, { roughness: 1 }],
    soil: ['#e6e6e2', null, '#ffffff', T.soilM, { roughness: 1 }],
    grey: ['#cfcfcb', null, '#cfcfcb', null, { roughness: 1 }],          // placeholder: same in both looks
    base: ['#dededa', null, '#b8b5ad', null, { roughness: 1 }],
    render: ['#cfcfcb', null, '#ffffff', T.renderM, { roughness: 1 }],
    bush: ['#ecece8', null, '#6f7f55', null, { roughness: 1 }],
    water: ['#dfe9ee', null, PALETTE.water, null, { roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.82 }],
    shell: ['#f3f6f7', null, '#cfe6ee', null, { roughness: 0.6, side: THREE.BackSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }],      // the pool wall shares its plane with the deck edge below the beam top: the wall wins there, no flicker
    shellFloor: ['#f3f6f7', null, '#cfe6ee', null, { roughness: 0.6, side: THREE.DoubleSide }],
    glass: ['#cfe0e6', null, '#bfe3e0', null, { roughness: 0.05, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }],
    charcoal: ['#8f8f8c', null, PALETTE.charcoal, null, { roughness: 0.6, metalness: 0.3 }],
    alu: ['#e2e2df', null, '#b9bcbd', null, { roughness: 0.4, metalness: 0.6 }],
    steel: ['#d6d6d3', null, '#6a6c6d', null, { roughness: 0.5, metalness: 0.5 }],
    sauna: ['#ffffff', null, '#ffffff', T.saunaM, { roughness: 0.7, side: THREE.DoubleSide }],
    saunaWood: ['#ffffff', null, PALETTE.sauna, null, { roughness: 0.75, side: THREE.DoubleSide }],
    roof: ['#9a9a97', null, '#26282a', null, { roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }],
    bowl: ['#d8d8d4', null, '#8a4b2d', null, { roughness: 0.8, side: THREE.DoubleSide }],
    plant: ['#f7f7f4', null, PALETTE.foliage, null, { roughness: 1, flatShading: true }],
    plant2: ['#f1f1ee', null, '#5d7a48', null, { roughness: 1, flatShading: true }],
    trunk: ['#e4e4e0', null, '#5b4a3a', null, { roughness: 1 }],
    cream: ['#e9e9e5', null, '#e6dcc0', null, { roughness: 0.6 }],
    brown: ['#d9d9d5', null, '#6b4a36', null, { roughness: 0.6 }],
    brick: ['#e2e2de', null, '#ffffff', T.brickM, { roughness: 0.95 }],
    roofG: ['#a3a3a0', null, '#ffffff', T.roofGM, { roughness: 0.7, metalness: 0.2, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetUnits: -2, polygonOffsetFactor: -2 }],
    roofD: ['#9d9d9a', null, '#ffffff', T.roofDM, { roughness: 0.7, metalness: 0.2, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetUnits: -2, polygonOffsetFactor: -2 }],      // the two darker rear roofs
    solar: ['#7d7d7a', null, '#1b2231', null, { roughness: 0.3, metalness: 0.45, side: THREE.DoubleSide }],
    soffit: ['#f4f4f1', null, '#f1efe8', null, { roughness: 1, side: THREE.DoubleSide }],
    trim: ['#b5b5b1', null, '#6e1f24', null, { roughness: 0.6 }],
    dRender: ['#ecece8', null, '#e9e3d3', null, { roughness: 1, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetUnits: -4, polygonOffsetFactor: -3 }],
    dRed: ['#c9c9c5', null, '#9c4a34', null, { roughness: 0.9, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetUnits: -4, polygonOffsetFactor: -3 }],
    dTimber: ['#d2d2ce', null, '#ffffff', T.timberM, { roughness: 0.8, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetUnits: -4, polygonOffsetFactor: -3 }],
    dFrame: ['#8f8f8c', null, '#2e3033', null, { roughness: 0.6, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetUnits: -8, polygonOffsetFactor: -6 }],
    dGlass: ['#b7bfc3', null, '#46555e', null, { roughness: 0.12, metalness: 0.5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetUnits: -12, polygonOffsetFactor: -9 }],
    ink: ['#111111', null, '#111111', null, { roughness: 1 }],
  };
}
// The four realism stops. white = line model; flat = one colour per material, lines kept; mat = textures; rich = mat with clearer glass and water.
const FLAT = { trav: PALETTE.travertine, deck: PALETTE.ipe, clad: '#7b5236', lawn: PALETTE.lawn, turf: '#6f8f4e', soil: '#5a4636', render: PALETTE.render, sauna: PALETTE.sauna, brick: '#cdc3a6', roofG: '#8b9287', roofD: '#7d848b', dTimber: '#8a4a2c' };
const RICH = { water: { opacity: 0.6, roughness: 0.03, metalness: 0.35 }, glass: { opacity: 0.16, roughness: 0.02 }, dGlass: { roughness: 0.05, metalness: 0.8 }, alu: { roughness: 0.3 } };
const STOP = { white: 'plain', plain: 'plain', flat: 'flat', material: 'mat', rich: 'rich' };
let MATS = null;
export function materials() {
  if (MATS) return MATS;
  MATS = {};
  for (const [k, [pc, pm, mc, mm, extra]] of Object.entries(matDefs())) {
    const mat = new THREE.MeshStandardMaterial({ color: mc, map: mm, ...extra });
    MATS[k] = { plain: new THREE.MeshStandardMaterial({ color: pc, map: pm, ...extra }), flat: new THREE.MeshStandardMaterial({ color: FLAT[k] || mc, map: pm, ...extra }), mat,
      rich: RICH[k] ? new THREE.MeshStandardMaterial({ color: mc, map: mm, ...extra, ...RICH[k] }) : mat };
  }
  return MATS;
}
export function setLook(root, look) {
  const mats = materials(), key = STOP[look] || 'plain';
  root.traverse((o) => {
    if (o.isMesh && o.userData.mk) o.material = mats[o.userData.mk][key];
    if (o.isLineSegments && o.userData.edge) o.visible = key === 'plain' || key === 'flat';
  });
}

// ---------- geometry helpers (plan mm in, three metres out; x→X, y→−Z, z→Y) ----------
function worldUV(geom) {
  const p = geom.attributes.position, n = geom.attributes.normal, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i));
    if (ay >= ax && ay >= az) { uv[i * 2] = p.getX(i); uv[i * 2 + 1] = -p.getZ(i); }
    else if (ax >= az) { uv[i * 2] = -p.getZ(i); uv[i * 2 + 1] = p.getY(i); }
    else { uv[i * 2] = p.getX(i); uv[i * 2 + 1] = p.getY(i); }
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  return geom;
}
const edgeMat = new THREE.LineBasicMaterial({ color: 0x8a8a86 });
function finish(group, geom, name, mk, info, opts = {}) {
  if (!opts.keepUV) worldUV(geom);
  const mesh = new THREE.Mesh(geom, materials()[mk].plain);
  mesh.name = name; mesh.userData.mk = mk; if (info) mesh.userData.info = info;
  mesh.castShadow = opts.cast !== false; mesh.receiveShadow = true; if (mk === 'glass') mesh.renderOrder = 2; else if (mk === 'water') mesh.renderOrder = 1;      // see-through parts in a fixed order: water, then glass
  if (opts.edges !== false) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(geom, 25), edgeMat); e.userData.edge = true; e.raycast = () => {}; mesh.add(e); }
  group.add(mesh); return mesh;
}
function box(group, name, x0, x1, y0, y1, z0, z1, mk, info, opts) {
  const g = new THREE.BoxGeometry((x1 - x0) * M, (z1 - z0) * M, (y1 - y0) * M);
  g.translate((x0 + x1) / 2 * M, (z0 + z1) / 2 * M, -(y0 + y1) / 2 * M);
  return finish(group, g, name, mk, info, opts);
}
function shapeOf(pts) { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x * M, y * M) : s.moveTo(x * M, y * M))); s.closePath(); return s; }
function poly(group, name, pts, z0, z1, mk, info, holes = [], opts) {
  const s = shapeOf(pts); for (const h of holes) s.holes.push(shapeOf(h));
  const g = new THREE.ExtrudeGeometry(s, { depth: (z1 - z0) * M, bevelEnabled: false, curveSegments: 1 });
  g.rotateX(-Math.PI / 2); g.translate(0, z0 * M, 0);
  return finish(group, g, name, mk, info, opts);
}
// buildings from photos: prism = an outline in (x, height) pushed along y; decals lie flat on a wall and change no size
function prism(group, name, ptsXZ, y0, y1, mk, info, opts) {
  const g = new THREE.ExtrudeGeometry(shapeOf(ptsXZ), { depth: (y1 - y0) * M, bevelEnabled: false, curveSegments: 1 }); g.translate(0, 0, -y1 * M);
  return finish(group, g, name, mk, info, opts);
}
function decalY(group, name, y, pts, mk, info) { const g = new THREE.ShapeGeometry(shapeOf(pts)); g.translate(0, 0, -y * M); return finish(group, g, name, mk, info, { cast: false }); }
function decalX(group, name, x, pts, mk, info) { const g = new THREE.ShapeGeometry(shapeOf(pts)); g.rotateY(Math.PI / 2); g.translate(x * M, 0, 0); return finish(group, g, name, mk, info, { cast: false }); }
function face(group, name, pts, mk, info) {
  const v = []; for (let i = 1; i < pts.length - 1; i++) for (const p of [pts[0], pts[i], pts[i + 1]]) v.push(p[0] * M, p[2] * M, -p[1] * M);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.computeVertexNormals();
  return finish(group, g, name, mk, info);
}
const RC = (a0, a1, z0, z1) => [[a0, z0], [a1, z0], [a1, z1], [a0, z1]];
const arc = (cx, cy, r, a0, a1, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const bez = (p0, p1, p2, p3, n = 16) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0], u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]; });
function roundRect(x0, x1, y0, y1, r) { return [...arc(x1 - r, y0 + r, r, -90, 0, 8), ...arc(x1 - r, y1 - r, r, 0, 90, 8), ...arc(x0 + r, y1 - r, r, 90, 180, 8), ...arc(x0 + r, y0 + r, r, 180, 270, 8)]; }

export function gardenEdge(G) {       // lawn / garden-bed boundary from the straight part, round the sauna, to the right-hand bed
  const s = G.sauna, L = G.lawnY, top = [s.x0, s.y1 + 300], xA = s.x0 - 2000;
  const pts = [];
  for (let i = 0; i <= 24; i++) { const t = i / 24, k = t * t * (3 - 2 * t); pts.push([xA + (top[0] - xA) * t, L + (top[1] - L) * k]); }
  const P2 = [s.cx, s.y1 + 350], E = [G.screenX - P.rightBedW, s.y1 + 1350];      // PART 12: tied to the sauna's back, so it moves with the sauna. At the defaults P2 is still 1,800 past the deck edge (brief 20).
  pts.push(...bez(top, [top[0] + 400, top[1]], [P2[0] - 212, P2[1] - 212], P2).slice(1));
  pts.push(...bez(P2, [P2[0] + 212, P2[1] + 212], [E[0], E[1] - 400], E).slice(1));
  return pts;
}

const I = (name, dims, status, sec, note) => ({ name, dims, status, sec, note });
const PH = 'Placeholder: photos needed for detail';
const AP = 'Shape and colours are from photos, by eye. Only the sizes listed here are measured';

// ---------- the build ----------
export function build(o) {
  const G = derive(o), root = new THREE.Group(), L = {};
  for (const k of ['site', 'planting', 'glass', 'finger', 'sauna', 'screen', 'water', 'labels']) { L[k] = new THREE.Group(); L[k].name = 'layer-' + k; root.add(L[k]); }
  const S = L.site, pl = G.pool, s = G.sauna, T = 30;

  // existing buildings — plain grey blocks
  poly(S, 'garage', [[-P.garageDepth, HW], [0, HW], [0, G.keyY0], [-P.recessDepth, G.keyY0], [-P.recessDepth, G.keyY1], [0, G.keyY1], [0, G.grannyRear], [-P.garageDepth, G.grannyRear]], 0, 3035, 'brick',
    I('Garage and granny flat', ['Wall height 3,035 (foundation to fascia)', `Rear of granny flat ${fmt(G.grannyRear - HW)} from the house wall`, 'Wall to pool edge 5,620', '7,070 deep at the office end (ground floor plan)', 'Shower recess 4,310 from the rear wall on the plan'], 'Measured', '4, 5.4', 'Footprint and window positions are from the ground floor plan. Heights, roof and colours are from photos, by eye.'));
  box(S, 'showerRecess', -P.recessDepth, 0, G.keyY0, G.keyY1, 0, T, 'trav', I('Shower recess (existing)', ['970 wide', '240 deep (ground floor plan)', 'Travertine runs into the recess'], 'Measured', '11.4, 12.4', 'Width from the brief, depth from the plan. Paving continues into the recess (Dad\'s record, 11 Dec 2026).'), { cast: false });
  const bInfo = (n) => I(n, ['Drawn from photos, by eye', 'Not measured'], 'From photos', '4', 'Send sizes if this needs to be exact.');
  const pInfo = (n) => I(n, ['Position and width from the ground floor plan', 'Height from photos'], 'From the plan', '4', 'Picture readings of the plan, about ±100.');
  { // house, kitchen side: brick ground floor, balcony and gabled upper storey (from photos)
    const fx0 = P.kitchenX, gR = G.grannyRear, hi = I('House (kitchen side)', ['Wall face 20 past the alfresco tile edge at this end', 'Kitchen 4,640 from the garage wall to the alfresco (ground floor plan)'], 'Placeholder', '3.2, 4', 'Width and window from the ground floor plan. Heights, depth and roof are from photos, by eye.');
    // Roof plan traced from an aerial picture and scaled on the yard width and length (about 46 mm to a pixel). Edges the brief measures are untouched.
    const GD = P.garageDepth, HD = P.houseDepth, ov = 300, tp = 0.414, ze = 3035, xL = -GD - ov, xRw = G.boundaryX - 1400, xR = xRw + ov, yB = -10370, yU = yB - 600, yF = -HD - ov;
    const fi = hi;      // street-side parts share the house card, so the view sheets keep the same rows
    box(S, 'house', -GD, fx0, -HD, HW, 0, 2900, 'brick', hi);
    box(S, 'houseFront', fx0, xRw, -HD, yB, 0, ze, 'brick', fi);
    const win = (name, fn, at, a0, a1, z0, z1, red, n = 1) => { if (red) fn(S, name + 'Brick', at, RC(a0 - 120, a1 + 120, Math.max(0, z0 - 120), z1 + 120), 'dRed', bInfo('Brick surround')); fn(S, name + 'Frame', at, RC(a0, a1, z0, z1), 'dFrame', bInfo('Window or door frame'));
      const w = (a1 - a0 - 60) / n; for (let k = 0; k < n; k++) fn(S, name + 'Glass' + k, at, RC(a0 + 60 + k * w, a0 + (k + 1) * w, z0 + 60, z1 - 60), 'dGlass', bInfo('Glass')); };
    win('kitchenDoor', decalY, HW, 250, 1150, 0, 2100, false); win('kitchenWindow', decalY, HW, P.kitchenWin0, P.kitchenWin1, 1000, 2250, true, 2);      // ground floor plan: "NEW WINDOW F 1286-3175", 3,175 wide, ending at the 4,390 corner post (PART 10). The plan shows no door here; the door is kept from the photos (F3, see HOUSE-FROM-PLAN.md)
    const ux0 = 0, ux1 = P.kitchenX, bx0 = 0, by = HW - P.upperFrontBack, bf = HW + P.balconyOut, xc = (ux0 + ux1) / 2, sl = (6500 - 5300) / (xc - ux0);      // upper floor plan (PART 10): retreat 4,640 wide over the kitchen (90 + 4,460 + 90), sliding doors about 3,600 behind the kitchen wall, balcony cantilevered 1,400 past it
    const bi = I('Balcony and upper storey', ['Balcony 4,640 wide, cantilevered 1,400 past the kitchen wall (upper floor plan)', 'Covered: the roof runs over the balcony', '1,000 high stud-frame side walls', 'Sliding doors about 3,600 behind the kitchen wall (hand-marked on the plan)', 'Door / window 2,849 wide, 1,541 from the garage wall'], 'From the plan', '4', 'Plan and side walls from the upper floor plan. Heights and roof pitch are from photos, by eye.');
    box(S, 'balcony', bx0, ux1, by, bf, 2900, 3150, 'render', bi); box(S, 'balconyEdge', bx0, ux1, bf - 90, bf, 2900, 3150, 'charcoal', bi, { cast: false });      // 250 × 90 PFC on the outer edge
    box(S, 'balconySide', bx0, bx0 + 90, by, bf, 3150, 4150, 'render', bi); box(S, 'balconySideR', ux1 - 90, ux1, by, bf, 3150, 4150, 'render', bi); box(S, 'balconyRail', bx0 + 90, ux1 - 90, bf - 40, bf, 4110, 4150, 'alu', bi, { cast: false });      // side walls: "1000mm high studframe balustrade wall"
    if (fx0 > ux1) box(S, 'boxGutter', ux1, fx0, yB, HW, 2900, 2960, 'alu', bi, { cast: false });
    for (let x = bx0 + 90; x <= ux1 - 130 + 1; x += (ux1 - bx0 - 220) / 4) box(S, 'balconyPost', x, x + 40, bf - 40, bf, 3150, 4110, 'alu', bi, { cast: false, edges: false });
    for (let z = 3330; z < 4100; z += 190) box(S, 'balconyWire', bx0 + 90, ux1 - 90, bf - 25, bf - 15, z, z + 10, 'steel', bi, { cast: false, edges: false });
    prism(S, 'houseUpper', [[ux0, 2900], [ux1, 2900], [ux1, 5300], [xc, 6500], [ux0, 5300]], yU, by, 'render', bi);
    { const a0 = P.upperDoor0, a1 = P.upperDoor1, w = (a1 - a0 - 60) / 3; decalY(S, 'upperFrame', by, RC(a0, a1, 3150, 5200), 'dFrame', bi); for (let k = 0; k < 3; k++) decalY(S, 'upperGlass' + k, by, RC(a0 + 60 + k * w, a0 + (k + 1) * w, 3210, 5140), 'dGlass', bi); }
    decalY(S, 'upperGable', by, [[ux0 + 350 / sl + 200, 5350], [ux1 - 350 / sl - 200, 5350], [xc, 6500 - 350]], 'dGlass', bi);
    const vRoof = (name, xl, xc2, xr, ze, za, s, y0, y1, th, info, mk = 'roofG', sR = s) => { const L = [xl, za - (xc2 - xl) * s], Rr = [xr, za - (xr - xc2) * sR];
      prism(S, name, [L, [xc2, za], Rr, [Rr[0], Rr[1] - th], [xc2, za - th], [L[0], L[1] - th]], y0, y1, mk, info);
      prism(S, name + 'Soffit', [[L[0], L[1] - th], [xc2, za - th], [Rr[0], Rr[1] - th], [Rr[0], Rr[1] - th - 30], [xc2, za - th - 30], [L[0], L[1] - th - 30]], y0, y1, 'soffit', info, { cast: false });
      prism(S, name + 'Barge', [L, [xc2, za], Rr, [Rr[0], Rr[1] - th - 30], [xc2, za - th - 30], [L[0], L[1] - th - 30]], y1, y1 + 40, 'trim', info, { cast: false }); };
    vRoof('houseRoof', ux0 - 300, xc, ux1 + 300, 5300, 6700, sl, yU - 3, bf + P.balconyRoofOver, 200, bi, 'roofD');      // "BALCONY Roof over": the roof covers the balcony, its edge about 250 past the balcony on the upper floor plan
    // alfresco (ground floor plan): open at the yard end, 7,260 wide, 5,160 deep to the 7-leaf bifold doors, steel portal and pier at the front. Top (4,500) and front edge (the zero line) from the brief.
    const ax1 = P.alfrescoX1, xa = P.alfrescoRidgeX, AD = P.alfrescoDepth, saL = (4500 - 2600) / (xa - fx0), saR = (4500 - 2600) / (ax1 - xa), sa = saR, ai = I('Alfresco and house', ['Roof height about 4,500', 'Tile edge is the zero line for pool measurements', '7,260 wide, 5,160 deep, open at the yard end (ground floor plan)', '7-leaf bifold doors 5,770 wide at the back'], 'Reported estimate', '4', 'Footprint from the ground floor plan. Roof shape and colours are from photos, by eye.');
    prism(S, 'alfrescoBack', [[fx0, 0], [ax1, 0], [ax1, 2600], [xa, 4500], [fx0, 2600]], yB, -AD, 'brick', ai);
    prism(S, 'alfresco', [[fx0, 2600], [ax1, 2600], [xa, 4500]], -250, 0, 'brick', ai);
    box(S, 'alfFloor', fx0, ax1, -AD, 0, 0, 150, 'grey', I('Alfresco floor (tiled)', ['Level with the deck, 150 above the pool beam', 'Tiles not drawn'], 'Reported estimate', '4, 6.3'), { cast: false });
    box(S, 'alfPier', ax1 - 720, ax1, -400, 0, 0, 2600, 'brick', pInfo('Alfresco pier (720)'));
    box(S, 'alfPortal', fx0, ax1 - 720, -250, 0, 2350, 2600, 'charcoal', pInfo('Steel portal'), { cast: false });
    box(S, 'alfrescoSide', ax1, G.boundaryX, yB, 0, 0, 2400, 'brick', bInfo('House side wall (pool equipment side)'));
    { // pool equipment shed (PART 10): position and size from the ground floor plan's hand-marked "pump area" 1,550 × 1,610 beside the boundary, in front of the alfresco wall; slab 100 and roof heights 1,500 / 1,200 from the brief (27.3, 27.4)
      const qx1 = G.screenX, qx0 = qx1 - P.pumpW, qy1 = P.pumpD, zs = 150, qi = I('Pool equipment shed', ['Area 1,550 × 1,610 (hand-marked on the ground floor plan)', 'Slab 100 thick, top level with the alfresco floor', 'Roof about 1,500 high on the pool side, 1,200 on the boundary side', 'Heat pump not drawn'], 'Placeholder', '27', 'Position from the plan, heights from the brief. The shed walls and the heat pump platform are not designed yet.');
      box(S, 'shedSlab', qx0, qx1, 0, qy1, zs - 100, zs, 'grey', qi, { cast: false });      // PART 12: pump slab level with the alfresco (Dad's record); was on the ground
      prism(S, 'shed', [[qx0 + 50, zs], [qx1 - 50, zs], [qx1 - 50, zs + 1200], [qx0 + 50, zs + 1500]], 0, qy1 - 50, 'cream', qi); }
    box(S, 'sideRoof', ax1 + 300, G.boundaryX - 150, -6400, -300, 2400, 2460, 'roofG', bInfo('House side wall (pool equipment side)'), { cast: false });
    decalY(S, 'alfHeader', -AD, RC(P.bifoldX0, P.bifoldX1, 0, 2310), 'dFrame', ai); { const n = 7, w = (P.bifoldX1 - P.bifoldX0 - 60) / n; for (let k = 0; k < n; k++) decalY(S, 'alfDoor' + k, -AD, RC(P.bifoldX0 + 60 + k * w, P.bifoldX0 + (k + 1) * w, 60, 2250), 'dGlass', ai); }
    decalY(S, 'alfGable', 0, [[fx0 + 350 / saL, 2650], [ax1 - 350 / saR, 2650], [xa, 4500 - 300]], 'dGlass', ai);
    vRoof('alfrescoRoof', fx0, xa, ax1 + 300, 2600, 4500, saL, yU, P.alfrescoRoofOut, 150, ai, 'roofD', saR);      // ground floor plan: "roof over" line 1,200 past the portal (F12); the upper floor plan's roof outline reads about 1,130
    for (let k = 0; k < 3; k++) { const x0 = xa + 300, x1 = xa + 1350, y1 = -1450 - k * 1480, zz = (x) => 4500 - (x - xa) * sa + 30; face(S, 'skylight' + k, [[x0, y1 - 740, zz(x0)], [x1, y1 - 740, zz(x1)], [x1, y1, zz(x1)], [x0, y1, zz(x0)]], 'dGlass', ai); }
    // garage and granny flat: render to the shower recess, brick beyond, pitched roof with a small gable at the rear (from photos)
    const gi = bInfo('Garage and granny flat (photo detail)'), zr = ze + (GD / 2 + ov) * tp, yg = gR - 1500, sk = gR + ov - yg, zg = ze + sk * tp, xm = -GD / 2;
    decalX(S, 'garageRender', 0, RC(HW, G.keyY0, 0, 3035), 'dRender', gi); decalX(S, 'recessRender', -P.recessDepth, RC(G.keyY0, G.keyY1, 0, 3035), 'dRender', gi);
    decalY(S, 'recessSideA', G.keyY0, RC(-P.recessDepth, 0, 0, 3035), 'dRender', gi); decalY(S, 'recessSideB', G.keyY1, RC(-P.recessDepth, 0, 0, 3035), 'dRender', gi);
    win('grannyWindow', decalX, 0, gR - 2920, gR - 1370, 1186, 2300, true);      // plan: 1,550 wide × 1,114 high, 1,370 from the rear corner
    win('grannyDoors', decalY, gR, -GD + 1440, -1440, 300, 2300, true, 4);      // plan: rear window 4,190 wide × 2,000 high, 1,440 in from each corner
    win('officeDoor', decalX, -GD - 10, gR - 1389 + 110, gR - 350 - 110, 0, 2100, false);      // plan: 820 door on the street side, 350 from the rear corner
    prism(S, 'garageRoof', [[xL, ze], [ov, ze], [xm, zr]], yU, yg, 'roofG', gi);
    const A = [xL, gR + ov, ze], B = [ov, gR + ov, ze], C = [xL + sk, yg, zg], Dd = [ov - sk, yg, zg];
    face(S, 'garageHip', [A, B, Dd, C], 'roofG', gi); face(S, 'garageHipR', [B, [ov, yg, 3035], Dd], 'roofG', gi); face(S, 'garageHipL', [A, C, [A[0], yg, 3035]], 'roofG', gi);
    decalY(S, 'garageGablet', yg, [[C[0], zg], [Dd[0], zg], [xm, zr]], 'dTimber', gi); decalY(S, 'gabletWindow', yg, RC(xm - 250, xm + 250, zg + 150, zg + 550), 'dGlass', gi);
    box(S, 'garageGutter', ov - 60, ov + 20, HW, gR + ov, 2985, 3085, 'trim', gi, { cast: false }); box(S, 'garageGutterRear', xL, ov + 20, gR + ov - 60, gR + ov + 20, 2985, 3085, 'trim', gi, { cast: false });
    // street side (from the street pictures, by eye): cream render on the wing, red-brown brick on the house, timber-look garage door (2,100 high is the ruler for the eave)
    decalX(S, 'streetRender', -GD, RC(-5400, gR, 0, 2900), 'dRender', gi); decalX(S, 'streetRenderTop', -GD, RC(HW, gR, 2900, 3035), 'dRender', gi); decalX(S, 'streetBrick', -GD, RC(-HD, -5400, 0, 2900), 'dRed', fi); decalY(S, 'frontBrick', -HD, RC(-GD, xRw, 0, 2900), 'dRed', fi);
    decalX(S, 'garageDoorTrim', -GD - 10, RC(-3520, 1720, 0, 2220), 'dRed', gi); decalX(S, 'garageDoor', -GD - 20, RC(-3400, 1600, 0, 2100), 'dTimber', gi);
    win('streetWindowA', decalX, -GD - 10, 4300, 5200, 1450, 2050, false); win('streetWindowB', decalX, -GD - 10, gR - 3940, gR - 2850, 1450, 2050, false);      // plan: 1,090 (7 courses high), 2,850 from the rear corner
    // main hipped roof over the street end of the house
    const hd = (yB - yF) / 2, ym = (yB + yF) / 2, zh = ze + hd * tp, r1 = [xL + hd, ym, zh], r2 = [xR - hd, ym, zh], hA = [xL, yF, ze], hB = [xR, yF, ze], hC = [xR, yB, ze], hD = [xL, yB, ze];
    face(S, 'hipFront', [hA, hB, r2, r1], 'roofG', fi); face(S, 'hipRight', [hB, hC, r2], 'roofG', fi); face(S, 'hipRear', [hC, hD, r1, r2], 'roofG', fi); face(S, 'hipLeft', [hD, hA, r1], 'roofG', fi);
    box(S, 'gutterFront', xL - 20, xR + 20, yF - 20, yF + 60, ze - 50, ze + 50, 'trim', fi, { cast: false }); box(S, 'gutterStreet', xL - 20, xL + 60, yF, gR + ov, ze - 50, ze + 50, 'trim', fi, { cast: false }); box(S, 'gutterRight', xR - 60, xR + 20, yF, yB, ze - 50, ze + 50, 'trim', fi, { cast: false });
    // gables that face the side street: ridge runs in from the gable face. Timber-look infill, red barge boards, finial post.
    const xGable = (name, xf, xe, yc, hw, z0, tg, zb, info) => { const zt = z0 + hw * tg, o2 = 250;
      for (const sg of [-1, 1]) { face(S, name + 'Roof' + sg, [[xf - o2, yc + sg * hw, z0], [xf - o2, yc, zt], [xe, yc, zt], [xe, yc + sg * hw, z0]], 'roofG', info);
        decalX(S, name + 'Barge' + sg, xf - o2, [[yc + sg * hw, z0], [yc, zt], [yc, zt - 190], [yc + sg * (hw - 190 / tg), z0]], 'trim', info);
        if (zb < z0) face(S, name + 'Cheek' + sg, [[xf, yc + sg * hw, zb], [xe, yc + sg * hw, z0], [xf, yc + sg * hw, z0]], 'render', info); }
      decalX(S, name + 'Face', xf, [[yc - hw, zb], [yc + hw, zb], [yc + hw, z0], [yc, zt], [yc - hw, z0]], 'dTimber', info);
      box(S, name + 'Finial', xf - o2 - 40, xf - o2 + 40, yc - 40, yc + 40, zt - 450, zt + 450, 'trim', info, { cast: false, edges: false }); };
    xGable('garageGable', -GD, xm, -3565, 1800, ze, 0.736, ze, gi);
    { const xv = -3100, z0 = ze + (xv - xL) * tp; xGable('streetGableA', -5100, -200, -12825, 2450, z0, tp, z0 - 900, fi); xGable('streetGableB', -5100, -200, -19860, 2900, z0, tp, z0 - 900, fi); }
    // loft: the tall gable seen from the front street, ridge running back to the rear roofs
    { const lx = 5000, lh = 1700, ly0 = -20790, lz = 5600, sL = 0.5, la = lz + lh * sL, li = fi, pent = [[lx - lh, lz - 800], [lx + lh, lz - 800], [lx + lh, lz], [lx, la], [lx - lh, lz]];
      prism(S, 'loft', [[lx - lh, ze], [lx + lh, ze], [lx + lh, lz], [lx, la], [lx - lh, lz]], ly0, yB, 'render', li);
      decalY(S, 'loftGableFront', ly0, pent, 'dTimber', li); decalY(S, 'loftGableRear', yB, pent, 'dTimber', li); decalY(S, 'loftWindow', ly0 - 10, RC(lx - 450, lx + 450, lz + 100, lz + 650), 'dGlass', li);
      vRoof('loftRoof', lx - lh - 300, lx, lx + lh + 300, lz, la + 200, sL, ly0 - 300, yB + 300, 200, li); }
    // solar panels where the aerial picture shows them: the wing's street-side plane and the front plane
    { const zw = (x) => ze + (x - xL) * tp + 45, zf = (y) => ze + (y - yF) * tp + 45, ya = -740, yb = Math.min(10325, yg - 400);
      for (const [k, x0, x1] of [[0, xL + 650, xL + 1950], [1, xL + 2000, xL + 3300]]) face(S, 'solarWing' + k, [[x0, ya, zw(x0)], [x1, ya, zw(x1)], [x1, yb, zw(x1)], [x0, yb, zw(x0)]], 'solar', gi);
      for (const [k, x0, x1, y0, y1] of [[0, -230, 7640, -22730, -21480], [1, -1620, 10325, -24490, -23470]]) face(S, 'solarFront' + k, [[x0, y0, zf(y0)], [x1, y0, zf(y0)], [x1, y1, zf(y1)], [x0, y1, zf(y1)]], 'solar', fi); }
  }

  // pool
  const rr = roundRect(pl.x0, pl.x1, pl.y0, pl.y1, P.poolCornerR);
  const poolInfo = I('Swimming pool (existing, fixed)', ['Inside width 4,430', 'Inside length 10,976 (earlier 10,959)', 'Deep end about 2,000, nearest the house', 'Shallow end about 1,000', `${fmt(pl.y0)} from the alfresco tile edge`, '5,620 from the garage wall'], 'Measured', '5', 'Position and length from Dad\'s record (11 Dec 2026): about 4,180 from the right-hand boundary (4,170 to 4,185). Corner radius (300) and water level are placeholders.');
  poly(S, 'poolWater', rr, -P.waterBelowBeam - 5, -P.waterBelowBeam, 'water', poolInfo, [], { cast: false, edges: false });
  poly(S, 'poolShell', rr, -2000, 0, 'shell', poolInfo, [], { cast: false, edges: false });
  { const g = new THREE.BufferGeometry(); const i2 = 20;
    const v = [[pl.x0 + i2, pl.y0 + i2, pl.deep], [pl.x1 - i2, pl.y0 + i2, pl.deep], [pl.x1 - i2, pl.y1 - i2, pl.shallow], [pl.x0 + i2, pl.y1 - i2, pl.shallow]];
    const f = [0, 1, 2, 0, 2, 3].flatMap((k) => [v[k][0] * M, v[k][2] * M, -v[k][1] * M]);
    g.setAttribute('position', new THREE.Float32BufferAttribute(f, 3)); g.computeVertexNormals();
    finish(S, g, 'poolFloor', 'shellFloor', poolInfo, { cast: false, edges: false }); }
  poly(S, 'poolBeam', [[pl.x0 - P.beamWidth, pl.y0 - P.beamWidth], [pl.x1 + P.beamWidth, pl.y0 - P.beamWidth], [pl.x1 + P.beamWidth, pl.y1 + P.beamWidth], [pl.x0 - P.beamWidth, pl.y1 + P.beamWidth]], -300, 0, 'grey', I('Pool beam', ['Top of beam is the level datum', 'Beam width not given'], 'Placeholder', '5.2'), [roundRect(pl.x0 - 3, pl.x1 + 3, pl.y0 - 3, pl.y1 + 3, P.poolCornerR + 3)], { cast: false, edges: false });      // hole 3 clear of the pool wall, so the two never share a plane

  // decks (one piece: long side, rear, sauna extension) with the blanket-box lid let in
  const dx0 = pl.x0 - G.deckProj, lid = G.lid;
  const deckPts = [[pl.x1, pl.y0], [G.deckR, pl.y0], [G.deckR, s.y1], [s.x0, s.y1], [s.x0, G.deckEdgeY], [dx0, G.deckEdgeY], [dx0, pl.y1], [pl.x1, pl.y1]];
  const deckInfo = I('Ipe hardwood deck', ['150 above the pool beam, level with the alfresco floor', `Rear deck 3,200 past the shallow end (edge at ${fmt(G.deckEdgeY)})`, `Runs ${fmt(G.deckProj)} past the pool's garage-side edge, ${fmt(250)} short of the glass`, 'Boards run across the pool width', 'Sauna extension 1,960 × ' + fmt(s.y1 - G.deckEdgeY), 'Long-side width ' + fmt(G.deckR - pl.x1)], 'Agreed', '6.2, 6.3, 7, 8.5, 19.8', 'Overall build depth 300 (derived). Long-side width from the measured pool-to-boundary distance (Dad\'s record, 11 Dec 2026). Where it starts at the house end, and how far it overhangs the beam, are open questions.');
  poly(S, 'deck', deckPts, -150, 150, 'deck', deckInfo, [[[lid.x0, lid.y0], [lid.x1, lid.y0], [lid.x1, lid.y1], [lid.x0, lid.y1]]]);
  poly(S, 'deckSubgrade', deckPts, -200, -150, 'base', null, [], { cast: false, edges: false });
  box(S, 'lid', lid.x0, lid.x1, lid.y0, lid.y1, 110, 150, 'deck', I('Blanket-box lid (Ipe-clad)', ['5,010 × 276', '500 back from the shallow-end edge', `285 past the pool's garage-side edge`, fmt(lid.x0 - dx0) + ' of timber beyond the lid'], 'Measured', '8', 'Ipe cladding, not walked on from the paving (Dad\'s record, 11 Dec 2026). The brief said anodised aluminium.'), { cast: false });
  // corner fill between the square paving/deck corners and the rounded pool corners
  const r = P.poolCornerR;
  const gus = (name, cx, cy, sx, sy, a0, mk) => poly(S, name, [[cx - sx * r, cy - sy * r], ...arc(cx, cy, r, a0, a0 + 90, 8).reverse()].map(([x, y]) => [x, y]), mk === 'deck' ? -150 : 0, mk === 'deck' ? 150 : T, mk, null, [], { edges: false, cast: false });
  gus('gusA', pl.x0 + r, pl.y0 + r, 1, 1, 180, 'trav'); gus('gusB', pl.x1 - r, pl.y0 + r, -1, 1, 270, 'trav');
  gus('gusC', pl.x1 - r, pl.y1 - r, -1, -1, 0, 'deck'); gus('gusD', pl.x0 + r, pl.y1 - r, 1, -1, 90, 'deck');

  // travertine
  const fx = G.fenceX, fx0 = G.fenceX0, ty = G.fenceTurnY, gr = G.grass;
  const travInfo = (n) => I(n, ['30 thick, French pattern (pattern shown is indicative)', `Poolside path ${fmt(o.fence)} inside the glass`, `Outside path ${fmt(fx - gr.x1)}`, `Rear paving ends ${fmt(o.paving)} past the granny flat`], 'Provisional', '9, 10.5, 15', 'Top drawn 30 above the pool beam. Finished levels are unresolved.');
  poly(S, 'travIn', [[fx0, 0], [G.deckR, 0], [G.deckR, pl.y0], [pl.x0, pl.y0], [pl.x0, pl.y1], [dx0, pl.y1], [dx0, G.deckEdgeY], [fx, G.deckEdgeY], [fx, ty], [fx0, ty]], 0, T, 'trav', travInfo('Travertine: deep end and poolside path'), [], { cast: false });
  const lawnCurve = bez([800, G.pavingEndY], [0, G.pavingEndY], [-1100, P.hardstandRear - 700], [-1100, P.hardstandRear], 14);
  const bedArc = arc(0, G.bedExtY - P.bedCornerR, P.bedCornerR, 90, 0, 12);
  poly(S, 'travOut', [[fx, G.pavingEndY], ...lawnCurve, [-1100, G.divideY + 1100], [-2100, G.divideY + 1100], [-2100, G.divideY], [-1000, G.divideY], [-1000, G.bedExtY], ...bedArc,
    [800, gr.y1], [gr.x1, gr.y1], [gr.x1, gr.y0], [800, gr.y0], [800, HW], [fx0, HW], [fx0, ty], [fx, ty]], 0, T, 'trav', travInfo('Travertine: outside path and rear area'), [], { cast: false });
  box(S, 'accessPad', -2100, -1000, G.divideY, G.divideY + 1100, T, T + 2, 'trav', I('Granny flat gate pad', ['1,100 × 1,100', 'Position is a best reading, not measured'], 'Provisional', '17.2', 'No paving continues past the gate. Turf starts straight after it.'), { cast: false });

  // formal garden
  const xi = G.wf.x - Math.sqrt((G.wf.d / 2) ** 2 - 485 ** 2), ang = Math.asin(485 / (G.wf.d / 2)) * 180 / Math.PI;
  const cA = (a0, a1, n) => arc(G.wf.x, G.wf.y, G.wf.d / 2, a0, a1, n); const circ = [...cA(180 - ang, 90, 10), ...cA(90, 0, 12).slice(1), ...cA(0, -90, 12).slice(1), ...cA(-90, -180 + ang, 10).slice(1)];   // long way round, clockwise from the upper key edge
  const stepHoles = G.steppers.map((y) => [[1690, y], [2910, y], [2910, y + 406], [1690, y + 406]]);
  poly(S, 'grass', [[gr.x0, gr.y0], [gr.x1, gr.y0], [gr.x1, gr.y1], [gr.x0, gr.y1], [gr.x0, G.keyY1], [xi, G.keyY1], ...circ.slice(1, -1), [xi, G.keyY0], [gr.x0, G.keyY0]], 0, T, 'turf',
    I('Formal artificial grass panel', ['3,000 × 9,540', '800 to 3,800 from the garage wall', 'Starts 3,189 from the house wall'], 'Provisional', '11.3, 11.4'), stepHoles, { cast: false });
  G.steppers.forEach((y, i) => box(S, 'stepper' + (i + 1), 1690, 2910, y, y + 406, 0, T, 'trav', I('Travertine stepper ' + (i + 1) + ' of 10', ['1,220 × 406', 'Five each side of the water feature', 'Gaps 300; end gaps ' + fmt(G.endGap), 'Centred 2,300 from the garage wall'], 'Provisional', '13'), { cast: false }));
  poly(L.water, 'wfSurround', [[0, G.keyY0], [xi, G.keyY0], ...circ.slice(1, -1).reverse(), [xi, G.keyY1], [0, G.keyY1]], 0, T, 'trav',
    I('Water feature surround and shower keyway', ['Circle ' + fmt(G.wf.d) + ' across', 'Keyway 970 wide, on the shower centre line', 'Centre 2,300 from the garage wall, 4,770 from each end of the grass'], 'Agreed', '12.3, 12.4'), [], { cast: false });
  { const pts = [[0.12, 0], [0.2, 0.02], [0.3, 0.12], [0.42, 0.3], [0.5, 0.45]].map(([a, b]) => new THREE.Vector2(a * G.wf.bowl * M, b * P.bowlH / 0.45 * M));
    const g = new THREE.LatheGeometry(pts, 40); g.translate(G.wf.x * M, T * M, -G.wf.y * M);
    finish(L.water, g, 'bowl', 'bowl', I('Water bowl', [fmt(G.wf.bowl) + ' across (range 900 to 1,200)', 'Height not given'], 'Provisional', '12.2', 'Rust colour is the mock-up only. Material, colour and height are not chosen.'), { keepUV: true });
    const wg = new THREE.CircleGeometry(G.wf.bowl * 0.46 * M, 40); wg.rotateX(-Math.PI / 2); wg.translate(G.wf.x * M, (T + P.bowlH * 0.86) * M, -G.wf.y * M);
    finish(L.water, wg, 'bowlWater', 'water', null, { keepUV: true, edges: false, cast: false }); }
  const bedInfo = I('Garage-side planting bed', ['800 wide', 'Broken by the shower keyway'], 'Provisional', '11.2');
  box(S, 'bedA', 0, 800, HW, G.keyY0, 0, T, 'soil', bedInfo, { cast: false }); box(S, 'bedB', 0, 800, G.keyY1, G.grannyRear, 0, T, 'soil', bedInfo, { cast: false });

  // rear left: screening bed, privacy fence, private garden, hardstand
  poly(S, 'screenBed', [[-1000, G.grannyRear], [800, G.grannyRear], ...bedArc.slice().reverse(), [-1000, G.bedExtY]], 0, T, 'soil', I('Screening bed past the granny flat', ['4,659 long', '1,800 deep (800 + 1,000)', 'Curved end, no set radius'], 'Provisional', '16.2, 16.3, 16.5'), [], { cast: false });
  box(S, 'privacyFence', -1020, -980, G.grannyRear, G.divideY, T, T + P.privacyFenceH, 'grey', I('Privacy fence', ['1,000 into the private garden', 'Height and material not chosen'], 'Provisional', '16.3'));
  box(S, 'divideFence', G.leftX + P.boundaryFenceT / 2, -2100, G.divideY - 20, G.divideY + 20, T, T + P.privacyFenceH, 'grey', I('Private garden dividing line', ['3,650 from the rear of the granny flat', 'Fence or planting, not decided'], 'Provisional', '17.4'));
  box(S, 'privateTurf', G.leftX, -1000, G.grannyRear, G.divideY, 0, T, 'turf', I('Private granny flat garden', ['Artificial grass', 'No paving past the gate'], 'Agreed', '17.3'), { cast: false });
  poly(S, 'hardstand', [[G.leftX, G.divideY], [-2100, G.divideY], [-2100, G.divideY + 1100], [-1100, G.divideY + 1100], [-1100, P.hardstandRear], [G.leftX, P.hardstandRear]], 0, T, 'grey', I('Hardstand (likely concrete)', ['Extent not decided'], 'Placeholder', '16.8', 'Drawn as a grey block so the corner is not empty.'), [], { cast: false });

  // rear beds and lawn
  const ge = gardenEdge(G), E = ge[ge.length - 1], xA = ge[0][0];
  box(S, 'innerBed', fx, s.x0, G.deckEdgeY, G.fingerY, 0, T, 'soil', I('Garden bed between rear deck and finger fence', [fmt(o.innerBed) + ' deep (300 to 450 under Options)', 'A garden bed, not paving'], 'Agreed', '14.2'), { cast: false });
  poly(S, 'outerBed', [[fx, G.fingerY], [s.x0, G.fingerY], [s.x0, s.y1], [G.deckR, s.y1], [G.deckR, 0], [G.screenX, 0], [G.screenX, G.rearY], [E[0], G.rearY], ...ge.slice().reverse(), [fx, G.lawnY]], 0, T, 'soil',
    I('Garden bed outside the finger fence', ['1,000 deep behind the deck', `Widens round the sauna: 300 clear of its rear-left corner, ${fmt(s.y1 + 350 - G.deckEdgeY)} past the deck edge on its centre line`, 'Right-hand bed width is undecided (drawn 1,000)'], 'Agreed', '14.2, 14.4, 20'), [], { cast: false });
  poly(S, 'lawn', [[fx, G.lawnY], [fx, G.pavingEndY], ...lawnCurve, [G.leftX, P.hardstandRear], [G.leftX, G.rearY], [E[0], G.rearY], ...ge.slice().reverse()], 0, T, 'lawn',
    I('Natural lawn', ['Starts ' + fmt(G.lawnY) + ' from the alfresco', 'Meets the garden bed directly, no path'], 'Agreed', '14.3, 18.1'), [], { cast: false });
  poly(S, 'base', [[G.leftX - 500, -P.houseDepth], [G.boundaryX + 500, -P.houseDepth], [G.boundaryX + 500, G.rearY + 40000], [G.leftX - 500, G.rearY + 40000]], -60, -2, 'base', null, [roundRect(pl.x0 - 5, pl.x1 + 5, pl.y0 - 5, pl.y1 + 5, r)], { cast: false, edges: false });
  box(S, 'bush', G.leftX - 500, G.boundaryX + 500, G.rearY + 20, G.rearY + 40020, 0, T, 'bush', I('Native bushland', ['About 40 m deep beyond the rear boundary'], 'Reported estimate', '3.4'), { cast: false, edges: false });

  // boundary fences (existing)
  const bt = P.boundaryFenceT / 2, bf = I('Existing boundary fence', ['1,800 high', 'Yard about 26,720 wide and 33,340 from alfresco to rear boundary'], 'Measured', '3.1, 24', 'Left and right positions depend on the pool-to-boundary question.');
  box(S, 'fenceRight', G.boundaryX - bt, G.boundaryX + bt, 0, G.rearY, T, T + 1800, 'cream', bf);
  box(S, 'fenceLeft', G.leftX - bt, G.leftX + bt, G.grannyRear, G.rearY, T, T + 1800, 'cream', bf);
  box(S, 'fenceRear', G.leftX, G.boundaryX, G.rearY - bt, G.rearY + bt, T, T + 1800, 'cream', bf);
  box(L.screen, 'fenceRaised', G.boundaryX - bt, G.boundaryX + bt, 0, o.screenEnd, T + 1800, T + 3000, 'brown', I('Neighbouring raised fence', ['About 3,000 high', 'Extent is a placeholder'], 'Reported estimate', '4, 22.7'));

  // glass pool fence
  const gt = P.glassT / 2, gz0 = T, gz1 = T + P.fenceH;
  const gi = I('Frameless glass pool fence', [`${fmt(o.fence)} from the pool's inside edge`, 'Leaves the house, runs 1,800, steps 900 toward the garage, then runs straight to the finger fence', 'Height not given (drawn 1,200)', 'No gates drawn: positions not given'], 'Provisional', '10');
  box(L.glass, 'glassA', fx0 - gt, fx0 + gt, HW, ty, gz0, gz1, 'glass', gi, { cast: false });
  box(L.glass, 'glassJog', fx, fx0, ty - gt, ty + gt, gz0, gz1, 'glass', gi, { cast: false });
  box(L.glass, 'glassMain', fx - gt, fx + gt, ty, G.fingerY, gz0, gz1, 'glass', gi, { cast: false });

  // sauna
  const cz = 150 + s.top - s.r, yb0 = s.cy - s.body / 2;      // PART 12: centred on s.cy (the finger fence line), not the deck edge
  const si = I('Barrel sauna (six-person, electric)', [o.sauna === 'adv' ? 'Advertised 1,960 wide × 2,060 high × 2,300 deep' : 'Technical drawing 1,900 × 2,035 × 2,280', 'Barrel 1,900 across', 'Door faces the house', 'Sits on the deck, half inside the finger fence', '900 from the old boundary fence, 670 from the new screen'], 'Provisional', '19');
  { const g = new THREE.CylinderGeometry(s.r * M, s.r * M, s.body * M, 56, 1, true); g.rotateX(Math.PI / 2); g.translate(s.cx * M, cz * M, -s.cy * M); finish(L.sauna, g, 'saunaBarrel', 'sauna', si, { keepUV: true });
    // roof skin: same arc as before, but its facets now line up with the barrel's 56 and sit 0.4 outside them (under the 0.5 any size is read to), so the two skins never cross: roof outside, timber inside
    const dA = 2 * Math.PI / 56, ra = [Math.PI - 1.15, ...Array.from({ length: 21 }, (_, i) => Math.PI + (i - 10) * dA), Math.PI + 1.15], rv = [], rn = [], hl = s.len / 2 * M, rR = (s.r + 0.4) * M;
    for (let i = 0; i < ra.length - 1; i++) { const a = [Math.sin(ra[i]), -Math.cos(ra[i])], b = [Math.sin(ra[i + 1]), -Math.cos(ra[i + 1])]; for (const [q, z] of [[a, -hl], [b, -hl], [b, hl], [a, -hl], [b, hl], [a, hl]]) { rv.push(q[0] * rR, q[1] * rR, z); rn.push(q[0], q[1], 0); } }
    const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.Float32BufferAttribute(rv, 3)); rg.setAttribute('normal', new THREE.Float32BufferAttribute(rn, 3)); rg.translate(s.cx * M, cz * M, -s.cy * M); finish(L.sauna, rg, 'saunaRoof', 'roof', si, { edges: false });
    for (const [n, y] of [['saunaFront', yb0 + P.doorRecess], ['saunaBack', yb0 + s.body - 20]]) { const d = new THREE.CircleGeometry(s.r * M, 56); if (n === 'saunaBack') d.rotateY(Math.PI); d.translate(s.cx * M, cz * M, -y * M); finish(L.sauna, d, n, 'saunaWood', si, { edges: false }); }
    box(L.sauna, 'saunaDoor', s.cx - 330, s.cx + 330, yb0 + P.doorRecess - 12, yb0 + P.doorRecess - 4, cz - 800, cz + 780, 'glass', si, { cast: false });
    for (const sg of [-1, 1]) box(L.sauna, 'saunaSeat' + sg, s.cx + sg * 390, s.cx + sg * 760, yb0 + 20, yb0 + P.doorRecess - 20, cz - 720, cz - 480, 'saunaWood', si);
    const hw = 1661 / 2, ct = 150 + 360, dxi = Math.sqrt(s.r ** 2 - (cz - ct) ** 2);
    const a0 = Math.atan2(ct - cz, -dxi) * 180 / Math.PI, a1 = Math.atan2(ct - cz, dxi) * 180 / Math.PI;
    const prof = [[s.cx - hw, 150], [s.cx + hw, 150], [s.cx + hw, ct], ...arc(s.cx, cz, s.r, a1 + 360, a0 + 360 + 0, 20).map((p) => p), [s.cx - hw, ct]];
    [-967.5, 0, 967.5].forEach((off, i) => { const sh = shapeOf(prof); const cg = new THREE.ExtrudeGeometry(sh, { depth: 45 * M, bevelEnabled: false }); cg.translate(0, 0, -(s.cy + off) * M - 22.5 * M);
      finish(L.sauna, cg, 'cradle' + (i + 1), 'saunaWood', I('Sauna cradle ' + (i + 1) + ' of 3', ['1,661 wide × 45 thick', 'About 360 high at the ends', '967.5 centre to centre'], 'Measured', '19.4')); });
    box(L.sauna, 'saunaFootprint', s.x0, s.x1, G.adv.y0, G.adv.y1, 150, 152, 'ink', I('Sauna planning footprint', ['1,960 × 2,300 (advertised size, used for clearances)'], 'Provisional', '19.3'), { cast: false, edges: false }).visible = true;
    L.sauna.getObjectByName('saunaFootprint').material = materials().ink.plain; }
  // footprint is drawn as an outline only: hide the fill, keep a line
  { const fp = L.sauna.getObjectByName('saunaFootprint'); fp.userData.mk = null; fp.material = new THREE.MeshBasicMaterial({ visible: false });
    const e = new THREE.LineSegments(new THREE.EdgesGeometry(fp.geometry), new THREE.LineBasicMaterial({ color: 0x111111 })); e.raycast = () => {}; fp.add(e); }

  // rear aluminium finger fence — single uprights, no top rail, cut to the barrel
  const pitch = P.fingerW + P.fingerGap, top = T + P.fenceH;
  const fi = I('Aluminium finger fence', ['Single uprights, no top rail', fmt(G.fingerY) + ' from the alfresco (' + fmt(o.innerBed) + ' behind the deck edge)', 'Fingers cut to the sauna barrel, gaps under 100', 'Height, finger size and spacing not given (drawn 1,200 high, 50 wide, 90 gaps)'], 'Agreed', '14.1, 21', 'The sauna crossing is a proposal only. It has no approval.');
  const n = Math.floor((G.screenX - fx - P.fingerW) / pitch);
  for (let i = 0; i <= n; i++) {
    const x = fx + 40 + i * pitch, xc = x + P.fingerW / 2; let z0 = T, z1 = top;
    if (xc > s.x0 && xc < s.x1) { z0 = 150; const d = Math.abs(xc - s.cx); if (d < s.r) z1 = Math.min(top, cz - Math.sqrt(s.r ** 2 - d ** 2) - P.fingerBarrelGap); }
    if (z1 - z0 < 60) continue;
    if (Math.abs(G.fingerY - s.cy) < 23 && Math.abs(xc - s.cx) < 1661 / 2) continue;      // PART 12: the sauna's middle cradle sits on the fence line here
    box(L.finger, 'finger' + i, x, x + P.fingerW, G.fingerY - P.fingerT / 2, G.fingerY + P.fingerT / 2, z0, z1, 'charcoal', fi, { edges: false });
  }

  // castellated boundary screen
  const sc = G.screen, ci = I('Castellated boundary screen (composite)', ['Vertical boards ' + fmt(sc.z1 - sc.z0) + ' long, starting ' + fmt(sc.z0 - T) + ' up', 'Top ' + fmt(sc.z1 + (sc.fascia || 0) - T) + ' above the paving', '230 inside the old boundary fence', 'Ends ' + fmt(o.screenEnd) + ' from the alfresco', 'Posts 100 × 100 at ' + fmt(o.posts) + ', battens 50 × 25 at 500', ...(sc.fascia ? ['Fascia on top, level with the brick cap (2,820 above the pump slab)'] : [])], 'Provisional', '22, 23', 'Starts at the alfresco wall (Dad\'s record, 11 Dec 2026). The return and dogleg at the far end, thickness and groove size are not drawn yet. Engineering and approval still needed.');
  box(L.screen, 'cladding', G.screenX, G.screenX + P.claddingT, 0, o.screenEnd, sc.z0, sc.z1, 'clad', ci);
  if (sc.fascia) box(L.screen, 'screenFascia', G.screenX - 5, G.screenX + P.claddingT, 0, o.screenEnd, sc.z1, sc.z1 + sc.fascia, 'clad', ci, { cast: false });      // PART 12: 15 fascia, top level with the brick cap
  const px = G.screenX + P.claddingT + 25, ptop = sc.z1 + (sc.fascia || 0); let pi = 0;
  for (let y = 0; y <= o.screenEnd - 100 + 1; y += o.posts) box(L.screen, 'post' + (++pi), px, px + 100, y, y + 100, T, ptop, 'steel', ci, { edges: false });
  box(L.screen, 'post' + (++pi), px, px + 100, o.screenEnd - 100, o.screenEnd, T, ptop, 'steel', ci, { edges: false });
  for (let z = sc.z0 + 100, bi = 0; z + 50 <= sc.z1; z += 500) box(L.screen, 'batten' + (++bi), px - 25, px, 0, o.screenEnd, z, z + 50, 'steel', ci, { edges: false });

  // planting — plain shapes only, no schedule exists
  const R = rng(42), pi2 = I('Planting (shapes only)', ['No planting schedule is approved', 'Heights follow the brief\'s discussion: about 2,450 columns, 400 to 800 rear bed, 1,800 to 2,500 screening'], 'Unresolved', '25', 'Foliage-led, no jasmine. Numbers and positions are not decided.');
  const blob = (x, y, w, h, mk = 'plant') => { const g = new THREE.IcosahedronGeometry(0.5, 1); g.scale(w * M, h * M, w * M); g.translate(x * M, (T + h * 0.45) * M, -y * M); finish(L.planting, g, 'plant', mk, pi2, { keepUV: true, edges: false }); };
  const column = (x, y, h) => { const g = new THREE.CylinderGeometry(0.16, 0.26, h * M, 7); g.translate(x * M, (T + h / 2) * M, -y * M); finish(L.planting, g, 'plant', 'plant', pi2, { keepUV: true, edges: false }); };
  for (const [a, b] of [[HW + 700, G.keyY0 - 500], [G.keyY1 + 500, G.grannyRear - 500]]) { for (let k = 0; k < 3; k++) column(330, a + (b - a) * k / 2, 2450); for (let y = a - 300; y < b + 300; y += 520) blob(520, y + R() * 120, 420, 320, 'plant2'); }
  for (let x = fx + 400; x < s.x0 - 200; x += 640) blob(x + R() * 150, G.fingerY + 520 + R() * 150, 620 + R() * 200, 400 + R() * 400, R() > 0.5 ? 'plant' : 'plant2');
  for (let x = fx + 300; x < s.x0 - 200; x += 520) blob(x, G.deckEdgeY + o.innerBed / 2, 240, 380, 'plant2');
  for (let y = G.grannyRear + 500; y < G.bedExtY - 500; y += 800) for (const x of [-450, 250]) blob(x + R() * 150, y + R() * 200, 800, 1800 + R() * 700);
  for (let y = 600; y < G.rearY - 600; y += 1300) blob(G.screenX - 330, y + R() * 300, 480, 500 + R() * 300, 'plant2');
  const tree = (x, y, h, w) => { const tg = new THREE.CylinderGeometry(0.07, 0.11, h * 0.45 * M, 6); tg.translate(x * M, (T + h * 0.225) * M, -y * M); finish(L.planting, tg, 'plant', 'trunk', pi2, { keepUV: true, edges: false });
    const g = new THREE.IcosahedronGeometry(0.5, 1); g.scale(w * M, h * 0.7 * M, w * M); g.translate(x * M, (T + h * 0.65) * M, -y * M); finish(L.planting, g, 'plant', 'plant', pi2, { keepUV: true, edges: false }); };
  for (const x of [-9500, -4200, 3800, 10800]) tree(x, G.rearY - 1500 - R() * 900, 3000 + R() * 2000, 2200 + R() * 800);
  for (let k = 0; k < 46; k++) tree(G.leftX + R() * 26720, G.rearY + 2500 + R() * 34000, 7000 + R() * 6000, 4000 + R() * 3000);

  buildLabels(L.labels, G, o);
  root.userData.G = G; root.userData.layers = L;
  return root;
}

// ---------- flat dimension labels (read from above) ----------
function textPlane(text, size) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), fpx = 64; g.font = `500 ${fpx}px Geist, system-ui, sans-serif`;
  const w = Math.ceil(g.measureText(text).width) + 28; c.width = w; c.height = fpx + 24;
  g.font = `500 ${fpx}px Geist, system-ui, sans-serif`; g.fillStyle = 'rgba(255,255,255,0.92)'; g.fillRect(0, 0, w, c.height); g.fillStyle = '#111'; g.textBaseline = 'middle'; g.fillText(text, 14, c.height / 2 + 3);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const h = size * M * (c.height / fpx), geo = new THREE.PlaneGeometry(h * w / c.height, h); geo.rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: t, depthTest: false, transparent: true })); m.renderOrder = 20; m.raycast = () => {}; return m;
}
const dimMat = new THREE.MeshBasicMaterial({ color: 0x111111, depthTest: false });
function dim(group, a, b, text, size = 240, z = 400, side = 1) {
  size *= 1.5; const outer = group; group = new THREE.Group(); outer.add(group);      // one group for each dimension, so the page can hide or enlarge it as a whole
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]), w = Math.max(14, size / 14), horiz = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]);
  const bar = (x0, x1, y0, y1) => { const g = new THREE.BoxGeometry((x1 - x0) * M, 0.002, (y1 - y0) * M); g.translate((x0 + x1) / 2 * M, z * M, -(y0 + y1) / 2 * M); const m = new THREE.Mesh(g, dimMat); m.renderOrder = 19; m.raycast = () => {}; group.add(m); };
  const tk = size * 0.45;
  if (horiz) { bar(Math.min(a[0], b[0]), Math.max(a[0], b[0]), a[1] - w / 2, a[1] + w / 2); for (const p of [a, b]) bar(p[0] - w / 2, p[0] + w / 2, p[1] - tk, p[1] + tk); }
  else { bar(a[0] - w / 2, a[0] + w / 2, Math.min(a[1], b[1]), Math.max(a[1], b[1])); for (const p of [a, b]) bar(p[0] - tk, p[0] + tk, p[1] - w / 2, p[1] + w / 2); }
  const t = textPlane(text, size); const off = size * 1.0 * side;
  t.position.set(((a[0] + b[0]) / 2 + (horiz ? 0 : off + (side * len * 0))) * M, (z + 5) * M, -((a[1] + b[1]) / 2 + (horiz ? off : 0)) * M);
  if (!horiz) t.rotation.y = Math.PI / 2;
  group.add(t); group.userData.label = { text: t, em: size * M };
}
function buildLabels(g, G, o) {
  const pl = G.pool, s = G.sauna, gr = G.grass, f = fmt;
  dim(g, [0, 1500], [pl.x0, 1500], '5,620', 260);
  dim(g, [0, 2500], [800, 2500], '800', 170); dim(g, [800, 2500], [3800, 2500], '3,000', 200); dim(g, [3800, 2500], [G.fenceX, 2500], f(G.fenceX - 3800), 170); dim(g, [G.fenceX, 2500], [pl.x0, 2500], f(o.fence), 170);
  dim(g, [pl.x0, 5200], [pl.x1, 5200], '4,430', 300, 100); dim(g, [7800, pl.y0], [7800, pl.y1], f(pl.y1 - pl.y0), 300, 100);
  dim(g, [9300, 0], [9300, pl.y0], f(pl.y0), 220); dim(g, [11500, 0], [11500, pl.y1], f(pl.y1), 260, 420);
  dim(g, [9000, pl.y1], [9000, G.deckEdgeY], '3,200', 240, 420); dim(g, [12300, 0], [12300, G.deckEdgeY], f(G.deckEdgeY), 260, 420, -1);
  dim(g, [6500, G.deckEdgeY], [6500, G.fingerY], f(o.innerBed), 150); dim(g, [7400, G.fingerY], [7400, G.lawnY], '1,000', 170);
  dim(g, [gr.x1 + 250, gr.y0], [gr.x1 + 250, gr.y1], '9,540', 240, 400, -1); dim(g, [1466, G.wf.y + 1300], [3134, G.wf.y + 1300].map((v, i) => (i ? v : 2300 + G.wf.d / 2)), f(G.wf.d), 150);
  dim(g, [0, G.wf.y], [2300, G.wf.y], '2,300', 170, 420, -1);
  dim(g, [-700, HW], [-700, G.grannyRear], f(G.grannyRear - HW) + ' from house wall', 260, 3200);
  dim(g, [1400, G.grannyRear], [1400, G.pavingEndY], f(o.paving), 220); dim(g, [-500, G.grannyRear], [-500, G.bedExtY], '4,659', 200);
  dim(g, [s.x0, s.y1 + 700], [s.x1, s.y1 + 700], '1,960', 200); dim(g, [s.x0 - 500, s.y0], [s.x0 - 500, s.y1], f(s.len), 200, 420, -1);
  dim(g, [s.x1, s.y0 - 400], [G.screenX, s.y0 - 400], '670', 150, 420, -1); dim(g, [s.x1, s.y0 - 1100], [G.boundaryX, s.y0 - 1100], '900', 150, 420, -1);
  dim(g, [pl.x1, 12000], [G.deckR, 12000], f(G.deckR - pl.x1), 200, 420); dim(g, [pl.x1, 7000], [G.boundaryX, 7000], f(G.boundaryX - pl.x1) + ' to boundary', 200, 420);
  dim(g, [G.lid.x0, G.lid.y1 + 350], [G.lid.x1, G.lid.y1 + 350], '5,010 × 276 lid', 170, 420);
  dim(g, [G.fenceX0 + 500, HW], [G.fenceX0 + 500, G.fenceTurnY], '1,800', 150); dim(g, [G.fenceX, G.fenceTurnY + 350], [G.fenceX0, G.fenceTurnY + 350], '900', 150);
  dim(g, [G.screenX - 700, 0], [G.screenX - 700, o.screenEnd], 'Screen to ' + f(o.screenEnd), 240, 3300, -1);
  dim(g, [G.leftX, 30500], [G.boundaryX, 30500], '26,720', 520); dim(g, [-3500, 0], [-3500, G.rearY], '33,340', 520, 3300);
}

// ---------- viewpoints (brief 32.3) ----------
export function views(G) {
  const e = 1600, s = G.sauna;
  return [
    { id: 'overview', name: 'Overview', orbit: true, pos: [24000, -2500, 19000], look: [5600, 12000, 0] },
    { id: 'plan', name: 'Plan', plan: true },
    { id: 'alfresco', name: 'From the alfresco', pos: [7000, 100, 150 + e], look: [6600, 17000, 900], lens: 13 },
    { id: 'kitchen', name: 'From the kitchen', pos: [2300, HW + 60, 150 + e], look: [2300, 12000, 300], lens: 26 },
    { id: 'lawn', name: 'From the rear lawn', pos: [5000, 28000, 30 + e], look: [6200, 10000, 1200], lens: 26 },
    { id: 'path', name: 'From the pool path', pos: [G.fenceX + 480, 11500, 30 + e], look: [s.cx, G.deckEdgeY, 1100], lens: 13 },
    { id: 'reardeck', name: 'From the rear deck', pos: [5300, 15000, 150 + e], look: [12000, 18300, 700], lens: 13 },
  ];
}

// ---------- measure: read sizes back out of the built shapes ----------
export function measure(root) {
  const bb = (name) => { const m = root.getObjectByName(name); if (!m) return null; m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox;
    return { x0: b.min.x / M, x1: b.max.x / M, y0: -b.max.z / M, y1: -b.min.z / M, z0: b.min.y / M, z1: b.max.y / M, get cx() { return (this.x0 + this.x1) / 2; }, get cy() { return (this.y0 + this.y1) / 2; } }; };
  const verts = (name) => { const p = root.getObjectByName(name).geometry.attributes.position, out = []; for (let i = 0; i < p.count; i++) out.push([p.getX(i) / M, -p.getZ(i) / M, p.getY(i) / M]); return out; };
  const W = bb('poolWater'), garage = bb('garage'), house = bb('house'), alf = bb('alfresco'), deck = bb('deck'), beam = bb('poolBeam'), sub = bb('deckSubgrade'), lid = bb('lid'),
    gA = bb('glassA'), gJ = bb('glassJog'), gM = bb('glassMain'), grass = bb('grass'), sur = bb('wfSurround'), rec = bb('showerRecess'), s1 = bb('stepper1'), s2 = bb('stepper2'),
    fr = bb('fenceRight'), fl = bb('fenceLeft'), frr = bb('fenceRear'), fp = bb('saunaFootprint'), bar = bb('saunaBarrel'), roof = bb('saunaRoof'), c1 = bb('cradle1'), c2 = bb('cradle2'),
    clad = bb('cladding'), shedS = bb('shedSlab'), shed = bb('shed'), bal = bb('balcony'), p1 = bb('post1'), p2 = bb('post2'), b1 = bb('batten1'), b2 = bb('batten2'), sb = bb('screenBed'), pad = bb('accessPad'), floor = bb('poolFloor');
  const dv = verts('deck'), rearEdge = Math.max(...dv.filter((v) => v[0] < fp.x0 - 1).map((v) => v[1]));
  const lv = verts('lawn'), lawnY = Math.min(...lv.filter((v) => Math.abs(v[0] - (fp.x0 - 2000)) < 1).map((v) => v[1]));
  const finger = bb('finger3'), surD = sur.y1 - sur.y0, wfy = (sur.y0 + sur.y1) / 2;
  const tv = verts('travOut'), pavEnd = Math.max(...tv.filter((v) => Math.abs(v[0] - gM.cx) < 10).map((v) => v[1]));
  const ctrl = lv.filter((v) => Math.abs(v[0] - bar.cx) < 1 && v[1] < 25000).map((v) => v[1])[0];
  const corner = [fp.x0, roof.y1], clr = Math.min(...lv.filter((v) => Math.abs(v[0] - corner[0]) < 1500 && Math.abs(v[1] - corner[1]) < 1500).map((v) => Math.hypot(v[0] - corner[0], v[1] - corner[1])));
  let steppers = 0; root.traverse((o) => { if (/^stepper\d+$/.test(o.name)) steppers++; });
  const extW = Math.max(...dv.filter((v) => Math.abs(v[1] - deck.y1) < 1).map((v) => v[0])) - Math.min(...dv.filter((v) => Math.abs(v[1] - deck.y1) < 1).map((v) => v[0]));
  const out = {
    'site.width': fr.cx - fl.cx, 'site.length': frr.cy - alf.y1, 'bush.depth': bb('bush').y1 - bb('bush').y0,
    'granny.rearFromHouseWall': garage.y1 - house.y1, 'house.wallPastAlfresco': house.y1 - alf.y1, 'pool.fromGarage': W.x0 - garage.x1, 'garage.height': garage.z1 - garage.z0, 'alfresco.height': alf.z1,
    'pool.width': W.x1 - W.x0, 'pool.length': W.y1 - W.y0, 'pool.deep': -floor.z0, 'pool.shallow': -floor.z1, 'pool.deepFromAlfresco': W.y0 - alf.y1, 'pool.shallowFromAlfresco': W.y1 - alf.y1,
    'pool.lengthDiscrepancy': (W.y1 - W.y0) - 10959,
    'deck.aboveBeam': deck.z1 - beam.z1, 'deck.soilBelowBeam': beam.z1 - sub.z1, 'deck.depth': deck.z1 - sub.z1, 'deck.rearDepth': rearEdge - W.y1, 'deck.rearEdge': rearEdge - alf.y1,
    'deck.projection': W.x0 - deck.x0, 'deck.toGlass': deck.x0 - gM.cx, 'deck.saunaExt': deck.y1 - rearEdge, 'deck.saunaExtArea': (deck.y1 - rearEdge) * extW / 1e6,
    'deck.longWidth': deck.x1 - W.x1, 'deck.area': ((deck.x1 - deck.x0) * (rearEdge - W.y1) + (deck.x1 - W.x1) * (W.y1 - deck.y0)) / 1e6,
    'lid.width': lid.x1 - lid.x0, 'lid.depth': lid.y1 - lid.y0, 'lid.setback': lid.y0 - W.y1, 'lid.projection': W.x0 - lid.x0, 'lid.timberBeyond': lid.x0 - deck.x0,
    'trav.thickness': bb('travIn').z1 - bb('travIn').z0, 'fence.offset': W.x0 - gM.cx, 'path.external': gM.cx - grass.x1, 'path.combined': W.x0 - grass.x1,
    'fence.initialRun': gA.y1 - gA.y0, 'fence.dogleg': gJ.x1 - gJ.x0, 'fence.reachesFinger': finger.cy - gM.y1,
    'bed.garageWidth': bb('bedA').x1 - bb('bedA').x0, 'grass.width': grass.x1 - grass.x0, 'grass.length': grass.y1 - grass.y0,
    'wf.axis': sur.x1 - surD / 2 - garage.x1, 'wf.fromGrassStart': wfy - grass.y0, 'wf.fromGrassEnd': grass.y1 - wfy, 'wf.fromHouseWall': wfy - house.y1, 'wf.surround': surD, 'wf.bowl': bb('bowl').x1 - bb('bowl').x0,
    'wf.showerOffset': wfy - rec.cy, 'shower.width': rec.y1 - rec.y0, 'shower.toGrassEnd': grass.y1 - rec.y1, 'shower.toGrannyRear': garage.y1 - rec.y1,
    'grass.startFromHouseWall': grass.y0 - house.y1, 'grass.endFromHouseWall': grass.y1 - house.y1,
    'stepper.width': s1.x1 - s1.x0, 'stepper.depth': s1.y1 - s1.y0, 'stepper.count': steppers, 'stepper.gap': s2.y0 - s1.y1, 'stepper.endGap': s1.y0 - grass.y0, 'stepper.axis': s1.cx - garage.x1,
    'bed.inner': finger.cy - rearEdge, 'bed.outer': lawnY - finger.cy, 'bed.combined': lawnY - rearEdge, 'finger.y': finger.cy - alf.y1, 'lawn.y': lawnY - alf.y1,
    'granny.rearToDeck': rearEdge - garage.y1, 'paving.extension': pavEnd - garage.y1, 'screenbed.extension': sb.y1 - garage.y1, 'screenbed.depth': sb.x1 - sb.x0,
    'privacy.setback': garage.x1 - bb('privacyFence').cx, 'access.w': pad.x1 - pad.x0, 'access.d': pad.y1 - pad.y0, 'divide.fromGranny': bb('divideFence').cy - garage.y1,
    'sauna.footprintW': fp.x1 - fp.x0, 'sauna.length': roof.y1 - roof.y0, 'sauna.bodyLength': bar.y1 - bar.y0, 'sauna.height': bar.z1 - deck.z1, 'sauna.barrelDia': bar.x1 - bar.x0, 'sauna.underside': bar.z0 - deck.z1,
    'cradle.width': c1.x1 - c1.x0, 'cradle.thickness': c1.y1 - c1.y0, 'cradle.centres': c2.cy - c1.cy, 'cradle.clear': c2.y0 - c1.y1, 'cradle.height': c1.z1 - deck.z1,
    'sauna.toBoundary': fr.cx - fp.x1, 'screen.setback': fr.cx - clad.x0, 'sauna.toScreen': clad.x0 - fp.x1, 'sauna.poolCornerDiag': Math.hypot(fp.x0 - W.x1, fp.y0 - W.y1),
    'shed.slab': shedS.z1 - shedS.z0, 'shed.roofHigh': shed.z1 - shedS.z1, 'shed.roofLow': Math.min(...verts('shed').filter((v) => Math.abs(v[0] - shed.x1) < 1).map((v) => v[2]).filter((z) => z > shedS.z1 + 1)) - shedS.z1,
    'shed.w': shedS.x1 - shedS.x0, 'shed.d': shedS.y1 - shedS.y0, 'balcony.cantilever': bal.y1 - house.y1, 'balcony.width': bal.x1 - bal.x0,
    'curve.control': ctrl - rearEdge, 'curve.saunaClearance': clr,
    'screen.height': (bb('screenFascia') || clad).z1 - 30 /* overall top: the fascia when there is one (PART 12) */, 'screen.boardLength': clad.z1 - clad.z0, 'screen.clearance': clad.z0 - 30, 'screen.end': clad.y1 - alf.y1,
    'screen.postW': p1.x1 - p1.x0, 'screen.postD': p1.y1 - p1.y0, 'screen.battenH': b1.z1 - b1.z0, 'screen.battenD': b1.x1 - b1.x0, 'screen.battenSpacing': b2.z0 - b1.z0, 'screen.postSpacing': p2.cy - p1.cy,
  };
  for (const k in out) out[k] = Math.round(out[k] * 100) / 100;
  return out;
}
