// app.js — the page: camera, controls, tools. Geometry lives in model.js; numbers in data.js.
// The ?v= on app.js (in index.html), model.js and data.js must be the same everywhere and change with every edit: phones keep old copies of these files otherwise.
import * as THREE from 'three';
import { OrbitControls } from './vendor/OrbitControls.js';
import { NAME, DEFAULTS, OPTIONS, REGISTER, MODEL_ONLY, QUESTIONS, CHATGPT_PROMPT, CARDS, fmt } from './data.js?v=2026-12-12b';
import { build, setLook, views, measure, materials } from './model.js?v=2026-12-12b';
import { Crowd } from './people.js?v=2026-12-12b';

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const M = 0.001, V = (x, y, z) => new THREE.Vector3(x * M, z * M, -y * M);
const qs = new URLSearchParams(location.search);
const LOOKS = [['white', 'White model', 'White'], ['flat', 'Flat colour', 'Flat'], ['material', 'Material', 'Material'], ['rich', 'Rich', 'Rich']];      // the four realism stops: key, name on saved files and sheets, name on its segment
const lookName = (k = st.look) => (LOOKS.find((l) => l[0] === k) || LOOKS[0])[1], slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const st = { opts: { ...DEFAULTS }, look: 'white', layers: { planting: true, glass: true, finger: true, sauna: true, screen: true, water: true, people: true, labels: false },
  mode: 'orbit', view: 'overview', lens: 26, eye: 1600, yaw: 0, pitch: 0, photo: null, incPhoto: false, stand: false, tape: false, tapePts: [], measures: [], names: !!qs.get('names'), sun: null, saved: [] };
if (qs.get('opt')) for (const kv of qs.get('opt').split(',')) { const [k, v] = kv.split(':'); st.opts[k] = isNaN(+v) ? v : +v; }
if (qs.get('look')) { const l = qs.get('look') === 'plain' ? 'white' : qs.get('look'); st.look = LOOKS.some((x) => x[0] === l) ? l : 'white'; } else if (!qs.get('check') && !qs.get('shot')) st.look = 'material';
if (qs.get('labels')) st.layers.labels = true;
if (qs.get('hide')) for (const k of qs.get('hide').split(',')) st.layers[k] = false;

// ---------- renderer, scene, cameras ----------
const stage = $('#stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: !!qs.get('shot') });
const mobile = matchMedia('(max-width: 899px)').matches;
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
stage.prepend(renderer.domElement);
const canvas = renderer.domElement;
const scene = new THREE.Scene();
const persp = new THREE.PerspectiveCamera(40, 1, 0.1, 400);
function fitNear() { const n = st.mode === 'orbit' ? Math.min(1, Math.max(0.1, persp.position.distanceTo(orbit.target) * 0.02)) : 0.1; if (Math.abs(persp.near - n) > 1e-4) { persp.near = n; persp.updateProjectionMatrix(); } }      // near plane as far out as the view allows: more depth precision, so close faces sort cleanly from far away
const ortho = new THREE.OrthographicCamera(-10, 10, 10, -10, 0.1, 400);
let camera = persp;
const orbit = new OrbitControls(persp, canvas); orbit.enableDamping = true; orbit.dampingFactor = 0.12; orbit.maxPolarAngle = Math.PI * 0.495; orbit.minDistance = 1; orbit.maxDistance = 120;
const planCtl = new OrbitControls(ortho, canvas); planCtl.enableRotate = false; planCtl.screenSpacePanning = true; planCtl.touches = { ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_PAN }; planCtl.mouseButtons = { LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.PAN }; planCtl.enabled = false; planCtl.minZoom = 0.3; planCtl.maxZoom = 40;

const hemi = new THREE.HemisphereLight(0xffffff, 0xbdb9b0, 1.15); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.castShadow = true;
sun.shadow.mapSize.set(mobile ? 2048 : 4096, mobile ? 2048 : 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.02;
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 140 }); scene.add(sun, sun.target);
sun.shadow.camera.layers.enable(1);      // layer 1: the people's plain shadow stand-ins, drawn into the shadow only
const crowd = new Crowd(7); scene.add(crowd.group);      // the eight people (people.js). Not in root, so taps, sizes and checks never hit them
function skyTex() { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5f97cf'); gr.addColorStop(0.55, '#b9d6ea'); gr.addColorStop(1, '#e9eef0'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const SKY = skyTex(), PAPER = new THREE.Color('#f1f0ec');
let RICHSKY = null;
function richSky() {             // Rich stop only: a sky with a horizon, also used as the soft light and the reflections
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256);
  [[0, '#4c86c6'], [0.3, '#8fb9de'], [0.47, '#d9e6ee'], [0.5, '#e6ebe6'], [0.52, '#dde4e4'], [1, '#d3dbdd']].forEach(([a, b]) => gr.addColorStop(a, b)); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping; return t;
}

let root = null, G = null, VIEWS = [];
function rebuild() {
  if (root) { scene.remove(root); root.traverse((o) => { if (o.geometry) o.geometry.dispose(); }); }
  root = build(st.opts); G = root.userData.G; VIEWS = views(G); scene.add(root); crowd.setWorld(root); root.userData.layers.people = crowd.group;
  applyLook(); applyLayers(); clearTape(); placeSun(); notes();
}
function backdrop() { const rich = st.look === 'rich'; scene.background = rich && st.mode !== 'plan' ? (RICHSKY || (RICHSKY = richSky())) : rich || st.look === 'material' ? SKY : PAPER; }
function applyLook() {           // surfaces, lights and sky, and the people's colours (grey in White). No shape is touched.
  const rich = st.look === 'rich', mat = st.look === 'material'; setLook(root, st.look); crowd.setLook(st.look); backdrop();
  scene.environment = rich ? (RICHSKY || (RICHSKY = richSky())) : null; scene.environmentIntensity = 0.45;
  sun.intensity = rich ? 2.4 : mat ? 2.6 : 2.0; hemi.intensity = rich ? 0.5 : mat ? 0.9 : 1.2; sun.color.set(rich ? '#fff1de' : '#ffffff');
  renderer.toneMappingExposure = rich ? 0.95 : 1.05;
  const type = rich ? THREE.VSMShadowMap : THREE.PCFSoftShadowMap;
  if (renderer.shadowMap.type !== type) { renderer.shadowMap.type = type; sun.shadow.radius = rich ? 4 : 1; sun.shadow.blurSamples = 10; if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
    for (const m of Object.values(materials())) for (const v of Object.values(m)) v.needsUpdate = true; }
  $$('[data-look]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.look === st.look));
}
function applyLayers() { for (const [k, on] of Object.entries(st.layers)) root.userData.layers[k].visible = on; $$('[data-layer]').forEach((b) => b.setAttribute('aria-checked', !!st.layers[b.dataset.layer])); vals(); }

// ---------- sun (Perth). Locked until a compass bearing is set by the owner. ----------
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DOY = [21, 52, 80, 111, 141, 172, 202, 233, 264, 294, 325, 355];
function solar(month, hour) {
  const rad = Math.PI / 180, lat = -31.95 * rad, N = DOY[month - 1], B = 360 / 365 * (N - 81) * rad;
  const dec = 23.44 * rad * Math.sin(360 / 365 * (284 + N) * rad), eot = 9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B);
  const ts = hour + (4 * (115.86 - 120) + eot) / 60, H = 15 * (ts - 12) * rad;
  const alt = Math.asin(Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(H));
  let az = Math.acos(Math.max(-1, Math.min(1, (Math.sin(dec) - Math.sin(alt) * Math.sin(lat)) / (Math.cos(alt) * Math.cos(lat)))));
  if (H > 0) az = 2 * Math.PI - az;
  return { alt: alt / rad, az: az / rad };
}
function placeSun() {
  const c = [1000, 14000, 0]; let dx = 0.55, dy = -0.45, alt = 52;
  if (st.sun) { const s = solar(st.sun.month, st.sun.hour), th = (s.az - st.sun.bearing) * Math.PI / 180; dx = Math.sin(th); dy = Math.cos(th); alt = s.alt;
    $('#sunNote').textContent = alt > 0 ? `Sun ${Math.round(alt)}° above the horizon.` : 'The sun is down at this time.'; }
  const a = Math.max(alt, 1) * Math.PI / 180, d = 70000;
  sun.target.position.copy(V(c[0], c[1], 0)); sun.position.copy(V(c[0] + dx * Math.cos(a) * d, c[1] + dy * Math.cos(a) * d, Math.sin(a) * d));
  sun.visible = !(st.sun && alt <= 0); vals();
}

// ---------- sizes, lens, frame ----------
function size() { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); persp.aspect = w / h; fitOrtho(); applyLens(); fitCard(); }
function fitOrtho() { const w = stage.clientWidth, h = stage.clientHeight, half = 12; ortho.left = -half * w / h; ortho.right = half * w / h; ortho.top = half; ortho.bottom = -half; ortho.updateProjectionMatrix(); }
const standOpen = () => !$('#panel').hidden && (page === 'stand' || page === 'photo');      // the phone-photo frame is drawn while Stand settings (or its photo page) is open
function frameRect() {            // the phone-photo frame: the photo's shape, or 4:3, in the middle of the whole screen
  const W = stage.clientWidth, H = stage.clientHeight; let r = st.photo ? st.photo.w / st.photo.h : (W >= H ? 4 / 3 : 3 / 4);
  let w = W, h = W / r; if (h > H) { h = H; w = H * r; }
  return { x: (W - w) / 2, y: (H - h) / 2, w, h, r };
}
function applyLens() {
  if (st.mode !== 'walk') { st.off = [0, 0]; persp.clearViewOffset(); persp.fov = 40; persp.updateProjectionMatrix(); $('#frame').style.display = 'none'; layoutPhoto(); return; }
  const f = frameRect(), long = 34.62, vert = f.r >= 1 ? long / f.r : long, W = stage.clientWidth, H = stage.clientHeight;      // 4:3 sensor, 35mm-equivalent
  persp.fov = 2 * Math.atan((vert / 2 / st.lens) * (H / f.h)) * 180 / Math.PI;
  st.off = [f.x + f.w / 2 - W / 2, f.y + f.h / 2 - H / 2];        // the camera's centre moves to the frame's centre, so the frame holds the lens view
  if (Math.abs(st.off[0]) > 0.5 || Math.abs(st.off[1]) > 0.5) persp.setViewOffset(W, H, -st.off[0], -st.off[1], W, H); else { st.off = [0, 0]; persp.clearViewOffset(); } persp.updateProjectionMatrix();
  const fr = $('#frame'); Object.assign(fr.style, { display: (f.w < W - 2 || f.h < H - 2) && (st.photo || standOpen()) ? 'block' : 'none', left: f.x + 'px', top: f.y + 'px', width: f.w + 'px', height: f.h + 'px' });
  layoutPhoto();
}
function layoutPhoto() { const im = $('#photo'); if (!st.photo) { im.style.display = 'none'; return; } const f = frameRect(); Object.assign(im.style, { display: 'block', left: f.x + 'px', top: f.y + 'px', width: f.w + 'px', height: f.h + 'px', opacity: $('#mix').value / 100 }); }
function layout() { if (st.mode === 'walk') applyLens(); fitCard(); fitPanel(); }

// ---------- views and modes ----------
function setMode(m) { st.mode = m; backdrop(); camera = m === 'plan' ? ortho : persp; orbit.enabled = m === 'orbit'; planCtl.enabled = m === 'plan'; applyLens(); }
function walkCam() { persp.rotation.set(0, 0, 0); persp.rotation.order = 'YXZ'; persp.rotation.y = st.yaw; persp.rotation.x = st.pitch; }
function standAt(x, y, zSurface, look) {
  setMode('walk'); st.pos = [x, y, zSurface]; wk.g = null; wk.wz = null; wk.v = [0, 0]; wk.glide = null; persp.position.copy(V(x, y, zSurface + st.eye));
  if (look) { const d = V(look[0], look[1], look[2]).sub(persp.position); st.yaw = Math.atan2(-d.x, -d.z); st.pitch = Math.atan2(d.y, Math.hypot(d.x, d.z)); }
  walkCam(); markView();
}
function go(id) {
  const v = VIEWS.find((x) => x.id === id); if (!v) return; st.view = id; hideCard();
  if (v.plan) { setMode('plan'); const cx = 6200, cy = 10500; ortho.position.copy(V(cx, cy, 90000)); ortho.up.set(0, 0, -1); planCtl.target.copy(V(cx, cy, 0)); ortho.lookAt(planCtl.target);
    ortho.zoom = Math.min(1, (stage.clientWidth / stage.clientHeight) * 24 / 19.5) * 1.02; ortho.updateProjectionMatrix(); planCtl.update(); }
  else if (v.orbit) { setMode('orbit'); persp.rotation.order = 'XYZ'; persp.position.copy(V(...v.pos)); orbit.target.copy(V(...v.look)); if (stage.clientWidth < stage.clientHeight) persp.position.sub(orbit.target).multiplyScalar(2).add(orbit.target); orbit.update(); }
  else { st.lens = v.lens; $('#lens').value = v.lens; $('#lensOut').textContent = v.lens + 'mm'; standAt(v.pos[0], v.pos[1], v.pos[2] - 1600, v.look); markLens(); }
  markView();
}
function markLens() { $$('[data-lens]').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.lens === +st.lens)); }

// ---------- picking, info card, tape ----------
const ray = new THREE.Raycaster();
function pick(cx, cy) {
  const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), camera);
  const hits = ray.intersectObject(root, true).filter((h) => h.object.isMesh && h.object.visible && h.object.parent.visible !== false && h.object.name !== 'saunaFootprint');
  return hits.find((h) => !(h.object.userData.mk === 'glass' && st.tape === false && false)) || null;
}
const withMm = (t) => t.replace(/(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(?!\d|,\d{3}|\.\d|\s*(?:mm|m\b|m²|°|%))/g, '$1$2mm');      // lengths on the card carry their unit
function openCard(kind, title, body, foot = '') {      // the one floating card above the view chips: a title that leads, then small facts
  closePanel(); const c = $('#card'); c.dataset.kind = kind;
  c.innerHTML = `<div class="ch"><h2>${title}</h2><button class="x" id="closeCard" data-t="card-close" aria-label="Close">${icon('x')}</button></div><div class="cb">${body}</div>${foot}`;
  c.hidden = false; $('#closeCard').onclick = hideCard; fitCard();
}
function showCard(h) {
  const i = h.object.userData.info;
  openCard('info', i ? i.name : 'Ground', i ? `<dl><dt>Status</dt><dd data-ln>${i.status}</dd><dt>Brief</dt><dd data-ln>Section ${i.sec}</dd><dt>Level</dt><dd data-ln data-level>${level(h.object)}</dd><dt>Sizes</dt><dd>${i.dims.map((d) => `<div data-ln>${withMm(d)}</div>`).join('')}</dd></dl>${i.note ? `<p data-ln>${withMm(i.note)}</p>` : ''}` : '');
}
function standTap(h) {            // Stand here is on: a tap on something you can stand on puts you there, at eye height
  if (!(h.face && h.face.normal.y > 0.7)) { toast('Tap the ground, the deck or a path to stand there.'); return; }
  const p = h.point, keep = st.mode === 'walk'; st.view = ''; standAt(p.x / M, -p.z / M, p.y / M, keep ? null : [G.pool.x0 + 2000, -p.z / M + 8000, 800]);
}
function fitCard() {              // the card stays under the header mark; if it cannot hold every line it ends between two lines, with a 12px fade to show there is more
  const c = $('#card'), cb = c.querySelector('.cb'); if (!cb || c.hidden) return; cb.style.maxHeight = ''; cb.style.flex = ''; c.classList.remove('more');
  c.style.maxHeight = Math.max(160, c.getBoundingClientRect().bottom - document.querySelector('header').getBoundingClientRect().bottom - 12) + 'px'; if (cb.scrollHeight <= cb.clientHeight + 1) return;
  const top = cb.getBoundingClientRect().top - cb.scrollTop, lim = cb.clientHeight - 12; let end = 0; for (const b of cb.querySelectorAll('[data-ln]')) { const y = b.getBoundingClientRect().bottom - top; if (y <= lim) end = y; }
  if (end > 0) { cb.style.flex = 'none'; cb.style.maxHeight = Math.ceil(end + 12) + 'px'; } c.classList.add('more');
}
function hideCard() { $('#card').hidden = true; }
function camSync() { document.body.classList.toggle('camoff', !$('#panel').hidden || !$('#card').hidden || $('#toast').style.display === 'block'); }      // the camera button steps aside while the panel, a card or a toast line (Saving…, the share-sheet line) is up; the opening, the save-it sheet and the cards hide it by their body class
const bbOf = (n) => { const o = typeof n === 'string' ? root.getObjectByName(n) : n; if (!o) return null; o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; return { o, x0: b.min.x / M, x1: b.max.x / M, y0: -b.max.z / M, y1: -b.min.z / M, z0: b.min.y / M, z1: b.max.y / M, cx: (b.min.x + b.max.x) / 2 / M, cy: -(b.min.z + b.max.z) / 2 / M }; };
// Level = top of the shape above the pool beam (z = 0). Only the deck and what stands on it have a level in the brief; section 34.2 lists every other finished level as open.
function level(o) { const z = Math.round(bbOf(o).z1), firm = /^(deck$|lid$|gus[CD]|poolBeam|poolShell|sauna|cradle)/.test(o.name);
  return `${z ? 'Top ' + fmt(Math.abs(z)) + 'mm ' + (z > 0 ? 'above' : 'below') : 'Top level with'} the pool beam${firm ? '' : ' (placeholder, brief 34.2)'}`; }
const tapeGroup = new THREE.Group(); scene.add(tapeGroup);
function clearTape() { st.tapePts = []; st.measures = []; tapeGroup.clear(); drawTape(); }
function drawTape() { const c = $('#card'); if (c.dataset.kind === 'tape' && !c.hidden) { if (st.measures.length) measureCard(); else hideCard(); } }
function measureCard() {          // results live in one place: the card. The newest measure leads; every measure keeps its number and its line.
  const n = st.measures.length, line = (m) => `Across the ground ${fmt(m.flat)}mm, up or down ${fmt(m.up)}mm`;
  openCard('tape', `${fmt(st.measures[n - 1].d)}mm`, `<dl id="tapeList">${st.measures.map((m, i) => `<dt>${i + 1}</dt><dd data-ln data-t="measure-${i + 1}">${i < n - 1 ? fmt(m.d) + 'mm. ' : ''}${line(m)}</dd>`).reverse().join('')}</dl>`, '<button class="tb" id="tapeClear" data-t="tape-clear">Clear</button>');
  $('#tapeClear').onclick = clearTape;
}
const SNAP = 22;                 // screen px: how close a tap must be to a corner or an edge to jump to it
function snap(h, cx, cy) {
  const r = canvas.getBoundingClientRect(), v = new THREE.Vector3(), p = new THREE.Vector3(), px = (q) => { v.copy(q).project(camera); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; };
  camera.updateMatrixWorld(); const h0 = px(h.point), h1 = px(new THREE.Vector3(0.1, 0, 0).applyQuaternion(camera.quaternion).add(h.point)), reach = SNAP * 1.5 * 0.1 / Math.max(1e-6, Math.hypot(h1[0] - h0[0], h1[1] - h0[1])) + 0.35;
  let best = null;                // corners first: the nearest on screen; where several sit on one pixel, the one nearest the tapped surface
  root.traverse((o) => { if (!o.isMesh || !o.userData.mk || o.name === 'plant' || !o.visible || !o.parent.visible) return; const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); if (g.boundingSphere.center.distanceTo(h.point) > g.boundingSphere.radius + reach) return;
    const pos = g.attributes.position; for (let i = 0; i < pos.count; i++) { p.fromBufferAttribute(pos, i); const d3 = p.distanceTo(h.point); if (d3 > reach) continue; const s = px(p), d = Math.hypot(s[0] - cx, s[1] - cy); if (d > SNAP) continue;
      if (!best || d < best.d - 1 || (d < best.d + 1 && d3 < best.d3)) best = { d, d3, p: p.clone() }; } });
  if (best) return best.p;
  const g = h.object.geometry, eg = g.userData.eg || (g.userData.eg = new THREE.EdgesGeometry(g, 25)), e = eg.attributes.position, A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), seg = new THREE.Line3(); let edge = null;
  for (let i = 0; i < e.count; i += 2) { seg.set(A.fromBufferAttribute(e, i), B.fromBufferAttribute(e, i + 1)).closestPointToPoint(h.point, true, C); const s = px(C), d = Math.hypot(s[0] - cx, s[1] - cy); if (d <= SNAP && (!edge || d < edge.d)) edge = { d, p: C.clone() }; }
  return edge ? edge.p : h.point.clone();
}
function tapeMark(n) {             // no number: a small ring round a measured point. A number: the measure's number, set beside the middle of its line. Both keep one size on screen.
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  if (n === undefined) { g.beginPath(); g.arc(32, 32, 20, 0, 7); g.lineWidth = 18; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 9; g.strokeStyle = '#111'; g.stroke(); }
  else { g.font = '500 46px Geist, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#fff'; g.strokeText(n, 32, 35); g.fillStyle = '#111'; g.fillText(n, 32, 35); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, sizeAttenuation: false })); sp.renderOrder = 31; sp.raycast = () => {}; sp.userData.px = n === undefined ? 12 : 20; if (n !== undefined) sp.center.set(-0.1, -0.1); return sp; }
function tapeTap(h, cx, cy) {      // with a screen position the point jumps to the nearest corner or edge; several measures stay until Clear
  const p = cx === undefined ? h.point.clone() : snap(h, cx, cy);
  st.tapePts.push(p); const dot = tapeMark(); dot.position.copy(p); tapeGroup.add(dot);
  if (st.tapePts.length === 2) { const [a, b] = st.tapePts; st.tapePts = []; const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), new THREE.LineBasicMaterial({ color: 0x111111, depthTest: false })); line.renderOrder = 30; tapeGroup.add(line);
    const m = { a, b, d: Math.round(a.distanceTo(b) / M), flat: Math.round(Math.hypot(b.x - a.x, b.z - a.z) / M), up: Math.round(Math.abs(b.y - a.y) / M) }; st.measures.push(m);
    const tag = tapeMark(st.measures.length); tag.position.copy(a).lerp(b, 0.5); tapeGroup.add(tag); measureCard(); }
  else if (cx !== undefined) toast('Tap the second point.');
}
function tapeAt(cx, cy) { const h = pick(cx, cy); if (h) tapeTap(h, cx, cy); return h; }
let down = null;
// 11 Dec part 10drag, part 10map: touch in the standing view. One finger grabs the ground like a map: the spot under your finger stays under it, so slide down = you move forward,
// slide left = you move right; the finger stops and you stop; lift after a quick flick and you coast to a stop. Two fingers twist like rotating Google Maps: the world turns with your fingers
// (clockwise = you turn left), and slide up or down together to look up or down. A computer keeps the mouse look and the keys. The walk stick is switched off (STICK_ON below).
const DR = { R: 70, DEAD: 8, TWIST: 1, FAR: 25000, PX: 15, JUMP: 2500, FLICK: 90, VMAX: 5000 };      // R, DEAD: the old push (unused); TWIST: turn per radian of twist; FAR: past this the ground is too near the horizon to grab, so PX mm per pixel is used; JUMP: most one finger move can carry you; FLICK: ms of finger history read on lift; VMAX: fastest coast mm/s
const drRay = new THREE.Raycaster(), drPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), drHit = new THREE.Vector3();
function drGround(cx, cy) {      // the spot on the ground (your own floor level) under a screen point, mm, or null near or above the horizon
  const r = canvas.getBoundingClientRect(), z = wk.wz != null ? wk.wz : st.pos[2]; persp.updateMatrixWorld(); drRay.setFromCamera(new THREE.Vector2((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), persp); drPlane.constant = -z * M;
  if (!drRay.ray.intersectPlane(drPlane, drHit)) return null; const g = [drHit.x / M, -drHit.z / M]; return Math.hypot(g[0] - st.pos[0], g[1] - st.pos[1]) > DR.FAR ? null : g; }
function drMove(px, py, x, y) {      // the finger went from (px, py) to (x, y): move so the ground under it stays under it
  const a = drGround(px, py), b = drGround(x, y); let mx, my;
  if (a && b) { mx = a[0] - b[0]; my = a[1] - b[1]; } else { const f = -(y - py) * -DR.PX, sd = -(x - px) * DR.PX; mx = -Math.sin(st.yaw) * f + Math.cos(st.yaw) * sd; my = Math.cos(st.yaw) * f + Math.sin(st.yaw) * sd; }      // near the horizon: a fixed scale, the same directions
  const d = Math.hypot(mx, my); if (d > DR.JUMP) { mx *= DR.JUMP / d; my *= DR.JUMP / d; } if (st.pos[2] == null || wk.g == null) wk.g = st.pos[2];
  for (let k = Math.max(1, Math.ceil(Math.hypot(mx, my) / 200)), i = 0; i < k; i++) wkFree(mx / k, my / k);
  persp.position.copy(V(st.pos[0], st.pos[1], st.pos[2] + st.eye)); persp.updateMatrixWorld(); return [mx, my]; }
const tp = new Map(), dr = { id: null, ax: 0, ay: 0, f: 0, s: 0, two: null, hist: [] };      // tp: the fingers on the picture; dr: the walking finger's centre and push, and the two-finger dial
const drTouch = (e) => e.pointerType === 'touch' && st.mode === 'walk';
function drTwo() { const [a, b] = [...tp.values()]; return { ang: Math.atan2(b.y - a.y, b.x - a.x), my: (a.y + b.y) / 2 }; }
function drStop() { dr.id = null; dr.f = 0; dr.s = 0; dr.two = null; dr.hist = []; }
function drClear() { tp.clear(); drStop(); }
canvas.addEventListener('pointerdown', (e) => { if (drTouch(e)) { touchSeen(); if (e.isPrimary) tp.clear(); if (tp.size >= 2) return;      /* part 11: a new first finger clears any finger whose lift was lost */ tp.set(e.pointerId, { x: e.clientX, y: e.clientY }); try { canvas.setPointerCapture(e.pointerId); } catch (_) { }
    if (tp.size === 1) { down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), id: e.pointerId, moved: false, multi: false, n: 1 }; dr.id = e.pointerId; dr.ax = e.clientX; dr.ay = e.clientY; dr.f = 0; dr.s = 0; dr.two = null; dr.hist = []; wk.v = [0, 0]; wk.coast = false; }      // a finger down catches you, like a hand on a sliding map
    else { if (down) down.multi = true; dr.id = null; dr.f = 0; dr.s = 0; dr.hist = []; dr.two = drTwo(); }      // a second finger: never a tap, the walk stops, the dial starts
    return; }
  if (e.pointerType === 'touch') touchSeen(); down = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: performance.now(), id: e.pointerId, moved: false, stk: sk.id !== null, n: (down && performance.now() - down.t < 300 ? 2 : 1) };      /* part 10: stk = the left thumb is on the stick, so this finger may look but never tap */ if (st.mode === 'walk') canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (tp.has(e.pointerId)) { const q = tp.get(e.pointerId); q.x = e.clientX; q.y = e.clientY;
    if (tp.size >= 2) { const n = drTwo(); if (dr.two) { let da = n.ang - dr.two.ang; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; const k = (persp.fov * Math.PI / 180) / stage.clientHeight;
        st.yaw += da * DR.TWIST; st.pitch = Math.max(-1.3, Math.min(1.3, st.pitch + (n.my - dr.two.my) * k)); walkCam(); } dr.two = n; return; }
    if (e.pointerId !== dr.id) return; const now = performance.now();
    if (down && !down.moved && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) { down.moved = true; wk.glide = null; hideCard(); dr.ax = down.x; dr.ay = down.y; }      // the first 6px count from where the finger landed
    if (down && !down.moved) return; wk.v = [0, 0]; wk.coast = false; const mv = drMove(dr.ax, dr.ay, e.clientX, e.clientY); dr.ax = e.clientX; dr.ay = e.clientY;
    dr.hist.push([now, mv[0], mv[1]]); while (dr.hist.length && now - dr.hist[0][0] > DR.FLICK) dr.hist.shift(); if (st.view) { st.view = ''; markView(); } return; }
    if (false) { let dx = 0, dy = 0, d = 0;      // part 10map: the old joystick push, kept switched off
    if (d > DR.R) { dr.ax = e.clientX - dx / d * DR.R; dr.ay = e.clientY - dy / d * DR.R; dx = dx / d * DR.R; dy = dy / d * DR.R; d = DR.R; }      // the centre follows a long slide, so turning the finger back answers at once
    const m = d <= DR.DEAD ? 0 : (d - DR.DEAD) / (DR.R - DR.DEAD); dr.f = d > 0 ? -dy / d * m : 0; dr.s = d > 0 ? dx / d * m : 0; return; }
  if (!down || e.pointerId !== down.id) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; if (!down.moved && Math.hypot(dx, dy) > 6) down.moved = true;
  const mx = e.clientX - down.lx, my = e.clientY - down.ly; down.lx = e.clientX; down.ly = e.clientY;      // 11 Dec part 9nav: the turn comes from the finger's own last spot, not movementX (missing for touch in some browsers); one look finger, the stick has its own
  if (st.mode === 'walk' && down.moved && e.buttons) { const k = (persp.fov * Math.PI / 180) / stage.clientHeight; st.yaw += mx * k; st.pitch = Math.max(-1.3, Math.min(1.3, st.pitch + my * k)); walkCam(); } });
function drUp(e) { if (!tp.has(e.pointerId)) return false; tp.delete(e.pointerId);
  if (tp.size === 1) { const [id, q] = [...tp.entries()][0]; dr.two = null; dr.id = id; dr.ax = q.x; dr.ay = q.y; dr.f = 0; dr.s = 0; dr.hist = []; if (down) down.moved = true; return true; }      // back to one finger: it walks again from where it is now, no lurch
  if (e.pointerId === dr.id) { const now = performance.now(), hs = dr.hist.filter((q) => now - q[0] <= DR.FLICK);      // a flick: the finger was still moving when it lifted, so you coast on at its speed and ease to a stop
    if (e.type === 'pointerup' && hs.length >= 2 && now - hs[hs.length - 1][0] < 40) { const span = Math.max(16, now - hs[0][0] + 16), vx = hs.reduce((t, q) => t + q[1], 0) / span * 1000, vy = hs.reduce((t, q) => t + q[2], 0) / span * 1000, v = Math.hypot(vx, vy), c = v > DR.VMAX ? DR.VMAX / v : 1; if (v > 150) { wk.v = [vx * c, vy * c]; wk.coast = true; wk.glide = null; } }
    drStop(); } if (tp.size) return true;
  const tap = e.type === 'pointerup' && !!down && down.id === e.pointerId && !down.moved && !down.multi && performance.now() - down.t < 500; down = null; if (tap) tapAt(e.clientX, e.clientY); return true; }      // a tap only when one finger went down and came up without moving
canvas.addEventListener('pointercancel', drUp); canvas.addEventListener('lostpointercapture', (e) => { if (tp.has(e.pointerId)) drUp(e); });
canvas.addEventListener('gesturestart', (e) => e.preventDefault());      // iPhone Safari: two fingers never zoom the page
canvas.addEventListener('pointerup', (e) => { if (drUp(e)) return; if (!down || e.pointerId !== down.id) return; const tap = !down.moved && !down.stk && sk.id === null && performance.now() - down.t < 500 && down.n === 1; down = null; if (!tap) return;
  tapAt(e.clientX, e.clientY); });
// 11 Dec part 12nav: touch in the 3D views (Overview and the other orbit views), like a zoomed photo or a map. Before this, one finger spun the camera round the yard (three.js's own
// one-finger orbit), so a thumb drag swung the whole view instead of moving it. Now: one finger grabs the ground and the spot under it stays under it; a flick coasts to a stop.
// Two fingers: twist to turn the yard with your fingers, pinch to zoom, and the ground stays under them. Two fingers sliding up or down together tilt the view. The mouse keeps three.js's controls.
orbit._onTouchStart = () => { }; orbit._onTouchMove = () => { };      // three.js no longer acts on fingers in these views; the mouse and wheel are unchanged
const OT = { FAR: 150, FLICK: 90, VMAX: 60, DECIDE: 20, MIN: 1, MAX: 120 };      // FAR: m from the view's centre past which the ground is too near the horizon to grab; FLICK: ms read on lift; VMAX: fastest coast m/s; DECIDE: px before two fingers pick tilt or twist (12 Dec part 12 tilt: was 12, too few to read a real thumb; a twist counts by how far it carries the fingers)
const ot = { f: new Map(), g0: null, two: null, hist: [], v: null, last: 0 }, otPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), otHit = new THREE.Vector3(), otSph = new THREE.Spherical();
function otGround(cx, cy) {      // the ground (at the view centre's height) under a screen point, or null near or above the horizon
  const r = canvas.getBoundingClientRect(); persp.updateMatrixWorld(); drRay.setFromCamera(new THREE.Vector2((cx - r.left) / r.width * 2 - 1, -((cy - r.top) / r.height) * 2 + 1), persp); otPlane.constant = -orbit.target.y;
  if (!drRay.ray.intersectPlane(otPlane, otHit)) return null; return otHit.distanceTo(orbit.target) > OT.FAR ? null : otHit.clone(); }
function otShift(d) { persp.position.add(d); orbit.target.add(d); persp.lookAt(orbit.target); persp.updateMatrixWorld(); }
function otKeep(g0, cx, cy) { const h = otGround(cx, cy); if (!g0 || !h) return null; const d = g0.clone().sub(h); d.y = 0; if (d.length() > 25) d.setLength(25); otShift(d); return d; }      // move so g0 is under (cx, cy) again
function otMid() { const [a, b] = [...ot.f.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(b.x - a.x, b.y - a.y), ang: Math.atan2(b.y - a.y, b.x - a.x), ay: a.y, by: b.y }; }
// 12 Dec part 12 tilt: the old rule (up/down more than 2x sideways, spacing within 12px, twist under 0.12) missed a normal thumb-and-finger slide, so tilt never came on.
// Now a slide counts as tilt when the middle of the two fingers goes up or down more than 1.2x as far as it goes sideways, neither finger goes clearly the other way,
// the spacing changes by less than 30% of that slide (and never 30px), and the twist moves each finger less than half that slide. A real pinch or twist fails these and still pinches or twists.
function otIsTilt(dy1, dy2, mx, my, dd, da, d) { const v = Math.abs(my), s = Math.sign(my) || 1, arc = Math.abs(da) * d / 2;
  return v > 1.2 * Math.abs(mx) && Math.min(dy1 * s, dy2 * s) > -0.3 * v && Math.abs(dd) < Math.min(30, Math.max(6, 0.3 * v)) && arc < 0.5 * v && Math.abs(da) < 0.35; }
const otTouch = (e) => e.pointerType === 'touch' && st.mode === 'orbit';
canvas.addEventListener('pointerdown', (e) => { if (!otTouch(e)) return; if (e.isPrimary) ot.f.clear(); if (ot.f.size >= 2) return; ot.f.set(e.pointerId, { x: e.clientX, y: e.clientY }); ot.v = null; ot.hist = [];
  if (ot.f.size === 1) { ot.g0 = otGround(e.clientX, e.clientY); ot.two = null; } else { down = null; const m = otMid(); ot.two = { s: m, p: m, kind: '', g0: otGround(m.x, m.y) }; ot.g0 = null; } });      // a second finger is never a tap
canvas.addEventListener('pointermove', (e) => { if (!ot.f.has(e.pointerId) || st.mode !== 'orbit') return; const q = ot.f.get(e.pointerId); q.x = e.clientX; q.y = e.clientY; const now = performance.now();
  if (ot.f.size === 1) { if (down && !down.moved) return; if (!ot.g0) { ot.g0 = otGround(e.clientX, e.clientY); return; } const d = otKeep(ot.g0, e.clientX, e.clientY); if (d) { ot.hist.push([now, d.x, d.z]); while (ot.hist.length && now - ot.hist[0][0] > OT.FLICK) ot.hist.shift(); } if (st.view) { st.view = ''; markView(); } return; }
  const t = ot.two; if (!t) return; const m = otMid();
  if (!t.kind) { const dy1 = m.ay - t.s.ay, dy2 = m.by - t.s.by, moved = Math.max(Math.abs(m.x - t.s.x), Math.abs(m.y - t.s.y), Math.abs(m.d - t.s.d)); let da = m.ang - t.s.ang; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI;
    if (Math.max(moved, Math.abs(da) * t.s.d / 2) < OT.DECIDE) return; t.kind = otIsTilt(dy1, dy2, m.x - t.s.x, m.y - t.s.y, m.d - t.s.d, da, t.s.d) ? 'tilt' : 'map'; t.p = t.s; }      // both fingers up or down together: tilt; anything else: twist, pinch and drag
  if (t.kind === 'tilt') { const off = persp.position.clone().sub(orbit.target); otSph.setFromVector3(off); otSph.phi = Math.max(0.05, Math.min(orbit.maxPolarAngle, otSph.phi - (m.y - t.p.y) * (orbit.maxPolarAngle - 0.05) / (0.75 * stage.clientHeight))); off.setFromSpherical(otSph); persp.position.copy(orbit.target).add(off); persp.lookAt(orbit.target); }      // tilt, 12 Dec part 12 tilt: a slide of three-quarters of the screen covers the whole range, straight down to the horizon (was half the screen, so a short slide overshot)
  else { const g = t.g0; if (g) { let da = m.ang - t.p.ang; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; const ax = new THREE.Vector3(0, 1, 0);      // turn and zoom about the ground under the fingers, then put that ground back under them
      persp.position.sub(g).applyAxisAngle(ax, da).add(g); orbit.target.sub(g).applyAxisAngle(ax, da).add(g);
      const dist = persp.position.distanceTo(orbit.target), k = Math.max(OT.MIN / dist, Math.min(OT.MAX / dist, m.d > 0 ? t.p.d / m.d : 1)); persp.position.sub(g).multiplyScalar(k).add(g); orbit.target.sub(g).multiplyScalar(k).add(g); orbit.target.y = g.y;
      persp.lookAt(orbit.target); otKeep(g, m.x, m.y); } else t.g0 = otGround(m.x, m.y); }
  t.p = m; if (st.view) { st.view = ''; markView(); } });
function otUp(e) { if (!ot.f.has(e.pointerId)) return; ot.f.delete(e.pointerId);
  if (ot.f.size === 1) { const [q] = [...ot.f.values()]; ot.two = null; ot.g0 = otGround(q.x, q.y); ot.hist = []; return; }      // back to one finger: it drags on from where it is, no jump
  if (!ot.f.size) { const now = performance.now(), hs = ot.hist.filter((h) => now - h[0] <= OT.FLICK);      // a flick: still moving when lifted, so the view coasts on and eases to a stop
    if (e.type === 'pointerup' && !ot.two && hs.length >= 2 && now - hs[hs.length - 1][0] < 40) { const span = Math.max(16, now - hs[0][0] + 16) / 1000, vx = hs.reduce((s, h) => s + h[1], 0) / span, vz = hs.reduce((s, h) => s + h[2], 0) / span, v = Math.hypot(vx, vz), c = v > OT.VMAX ? OT.VMAX / v : 1; if (v > 0.5) { ot.v = [vx * c, vz * c]; ot.last = now; } }
    ot.two = null; ot.g0 = null; ot.hist = []; } }
for (const t of ['pointerup', 'pointercancel']) canvas.addEventListener(t, otUp); canvas.addEventListener('lostpointercapture', (e) => { if (ot.f.has(e.pointerId) && e.pointerType === 'touch' && !e.buttons) otUp(e); });
function otStep() { if (!ot.v || st.mode !== 'orbit' || ot.f.size) { if (st.mode !== 'orbit') ot.v = null; return; } const now = performance.now(), dt = Math.min(0.05, (now - ot.last) / 1000); ot.last = now;      // the coast after a flick
  otShift(new THREE.Vector3(ot.v[0] * dt, 0, ot.v[1] * dt)); const k = Math.exp(-dt * 4); ot.v = [ot.v[0] * k, ot.v[1] * k]; if (Math.hypot(...ot.v) < 0.05) ot.v = null; }
function tapAt(x, y) {          // one tap on the picture. With the panel open it only shuts the panel.
  if (!$('#panel').hidden) { closePanel(); return; }
  if (wkGlideTap(x, y)) return;
  const h = pick(x, y); if (!h) { hideCard(); return; } if (st.tape) tapeTap(h, x, y); else if (st.stand) standTap(h); else showCard(h);
}

// ---------- save a view ----------
function toast(t, ms = 2600) {     // one short line, 12px above whatever is lowest on screen: the chip row, the panel or the card. Placed from the top, so the browser's own bars cannot push it off.
  const el = $('#toast'); el.textContent = t; el.style.display = 'block'; el.style.bottom = 'auto';
  el.style.top = Math.max(8, Math.min(...[$('#bar'), $('#panel'), $('#card')].filter((e) => !e.hidden).map((e) => e.getBoundingClientRect().top)) - 12 - el.offsetHeight) + 'px'; clearTimeout(toast.t); toast.t = setTimeout(() => (el.style.display = 'none'), ms); }
function toastOff() { clearTimeout(toast.t); $('#toast').style.display = 'none'; }
function fitLabels(k = 1) {       // a dimension label shows only when its text is 14px or more on screen (enlarged up to 4×, 6× in a slanted view) and touches no other label, nor the header mark, the view chips, the Menu button, the panel or the card. Bigger labels win.
  const L = root.userData.layers.labels; if (!L.visible) return; const W = stage.clientWidth, H = stage.clientHeight, v = new THREE.Vector3(), list = [];
  for (const g of L.children) { const d = g.userData.label; if (!d) continue; let wpp, tilt = 1; g.visible = false; d.rect = null;
    if (camera.isOrthographicCamera) wpp = (ortho.top - ortho.bottom) / ortho.zoom / H; else { v.copy(d.text.position).sub(persp.position); const dist = v.length(); wpp = 2 * dist * Math.tan(persp.fov * Math.PI / 360) / H; tilt = Math.max(0.05, Math.abs(v.y) / dist); }
    const s = Math.max(1, 14 / (d.em * tilt / wpp * k)); if (s > (camera.isOrthographicCamera ? 4 : 6)) continue; d.text.scale.setScalar(s); d.text.updateMatrix(); d.px = d.em * s * tilt / wpp * k;
    const p = d.text.geometry.parameters, r = [1e9, 1e9, -1e9, -1e9]; let bad = false;
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set(x * p.width / 2, 0, z * p.height / 2).applyMatrix4(d.text.matrix).project(camera); if (v.z < -1 || v.z > 1) bad = true; const sx = (v.x + 1) / 2 * W, sy = (1 - v.y) / 2 * H; r[0] = Math.min(r[0], sx); r[1] = Math.min(r[1], sy); r[2] = Math.max(r[2], sx); r[3] = Math.max(r[3], sy); }
    if (!bad && r[2] > 0 && r[0] < W && r[3] > 0 && r[1] < H) list.push({ g, d, r }); }
  const hit = (a, b) => a[0] < b[2] + 3 && b[0] < a[2] + 3 && a[1] < b[3] + 3 && b[1] < a[3] + 3, box = (e) => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; };
  const kept = k === 1 ? [document.querySelector('header'), $('#bar'), $('#panel'), $('#card')].filter((e) => !e.hidden).map(box) : [];      // a saved picture has no controls on it
  for (const e of list.sort((a, b) => b.d.em - a.d.em)) if (!kept.some((q) => hit(e.r, q))) { kept.push(e.r); e.g.visible = true; e.d.rect = e.r; }
}
function renderBig(longSide) {     // a picture of exactly the view: the whole screen, or the frame alone when standing with a frame (phone, or a photo)
  const ringWas = wkRing.visible; wkRing.visible = false; fitNear(); const W = stage.clientWidth, H = stage.clientHeight, R = viewRect(), k = longSide / Math.max(R.w, R.h), pr = renderer.getPixelRatio(), part = R.w < W - 0.5 || R.h < H - 0.5;
  renderer.setPixelRatio(1); renderer.setSize(Math.round(R.w * k), Math.round(R.h * k), false); if (part) { if (camera === persp) persp.setViewOffset(W, H, R.x - st.off[0], R.y - st.off[1], R.w, R.h); else ortho.setViewOffset(W, H, R.x, R.y, R.w, R.h); } fitLabels(k); renderer.render(scene, camera);
  const out = document.createElement('canvas'); out.width = canvas.width; out.height = canvas.height; const g = out.getContext('2d'); g.drawImage(canvas, 0, 0);
  if (st.photo && st.incPhoto && st.mode === 'walk') { g.globalAlpha = $('#mix').value / 100; g.drawImage($('#photo'), 0, 0, out.width, out.height); g.globalAlpha = 1; }
  if (part) { if (camera === persp) applyLens(); else ortho.clearViewOffset(); } if (st.names) drawNames(g, out.width, out.height);
  renderer.setPixelRatio(pr); renderer.setSize(W, H, false); fitLabels(); wkRing.visible = ringWas; renderer.render(scene, camera);
  return out;
}
function dataToFile(url, name) { const b = atob(url.split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new File([u], name, { type: 'image/png' }); }
const PHONE_SAVE = 'Tap Save Image to keep it, or tap ChatGPT to send it straight there';      // his words (6 Dec): shown at the top while the phone's share sheet is open
const sharePath = (file) => !!(navigator.share && navigator.canShare && navigator.canShare({ files: [file] }) && (st.forceShare || /iPhone|iPad|Android/i.test(navigator.userAgent + (navigator.maxTouchPoints > 1 ? 'iPad' : ''))));      // st.forceShare: the self-test takes the phone path on a computer
function toastTop(t) {            // a toast pinned near the top, clear of the share sheet that rises from the bottom; it stays until toastOff
  const el = $('#toast'); el.textContent = t; el.style.display = 'block'; el.style.bottom = 'auto'; el.style.top = 'calc(env(safe-area-inset-top) + 56px)'; clearTimeout(toast.t); }
function deliver(file) {          // hands the file over; the promise settles when the share sheet shuts (shared or not) or the download has started
  if (sharePath(file)) { toastTop(PHONE_SAVE); return navigator.share({ files: [file] }).then(() => true, () => false).then((r) => { toastOff(); return r; }); }      // a phone: the share sheet, with a line at the top saying which button to tap
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); return Promise.resolve(true);
}
function copyText(text, yes, no, then) {      // says so at once: a toast for about 2 seconds, or the caller's own sign (then)
  let said = false; const done = () => { if (said) return; said = true; if (then) then(); else toast(yes, 2000); };
  if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, fallback); setTimeout(done, 250); } else fallback();      // some phones never answer the copy call: the sign does not wait for them
  function fallback() { if (said) return; const t = document.createElement('textarea'); t.value = text; t.readOnly = true; t.style.cssText = 'position:fixed;left:0;top:0;opacity:0;font-size:16px'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (e) { toast(no); } t.remove(); }
}
function copyPrompt() { copyText(CHATGPT_PROMPT, 'Prompt copied', 'Could not copy. The prompt is in the menu: More, Save and share, Saved views.'); }
function savedCard() {            // shown when the share sheet or the download is done: what was saved is good for, and the prompt one tap away
  openCard('saved', 'Saved', '<p data-ln>Any angle can be saved, standing views too.</p><p data-ln>Drop it into ChatGPT for a photo-real version. White gives it the cleanest base.</p>', '<button class="tb" id="savedCopy" data-t="saved-copy">Copy ChatGPT prompt</button>');
  const b = $('#savedCopy'); b.onclick = () => copyText(CHATGPT_PROMPT, '', 'Could not copy. The prompt is in the menu: More, Save and share, Saved views.', () => { b.textContent = 'Copied'; });
}
function saveView() {             // answers at once ("Saving…"), then makes the picture (a second or so on a phone), hands it over, and shows the Saved card when that is done
  toast('Saving…', 60000);
  return new Promise((res) => setTimeout(() => {
    const c = renderBig(mobile ? 3072 : 4096), n = st.saved.length + 1, vn = (VIEWS.find((v) => v.id === st.view) || { name: 'My view' }).name;
    const file = dataToFile(c.toDataURL('image/png'), `backyard-${n}-${slug(lookName())}.png`);
    const th = document.createElement('canvas'); th.width = 192; th.height = 144; { const w = Math.min(c.width, c.height * 4 / 3), h = w * 3 / 4; th.getContext('2d').drawImage(c, (c.width - w) / 2, (c.height - h) / 2, w, h, 0, 0, 192, 144); }      // cropped to fit, never squashed
    st.saved.push({ file, thumb: th.toDataURL('image/jpeg', 0.7), name: `${n}. ${vn}, ${lookName()}`, px: `${c.width} × ${c.height}`, link: viewLink() });
    drawSaved(); deliver(file).then(() => { toastOff(); savedCard(); res(c); });
  }, 60));
}
function drawSaved() {
  const el = $('#savedList'); vals(); if (!st.saved.length) return;
  el.innerHTML = st.saved.map((s, i) => `<div class="saved"><img src="${s.thumb}" alt=""><div><div>${s.name}</div><div class="v">${s.px}</div><button class="tb" data-again="${i}" data-t="save-again">Save again</button><button class="tb" data-sheet="${i}" data-t="saved-sheet">Save as sheet</button></div></div>`).join('')
    + `<p class="note">The prompt: "${CHATGPT_PROMPT}"</p>`;
  el.querySelectorAll('[data-again]').forEach((b) => (b.onclick = () => deliver(st.saved[+b.dataset.again].file)));
  el.querySelectorAll('[data-sheet]').forEach((b) => (b.onclick = () => { applyLink(st.saved[+b.dataset.sheet].link); saveSheet(); }));
}
// ---------- copy a link to this exact view ----------
const r1 = (n) => Math.round(n * 10) / 10, mmOf = (v) => [r1(v.x / M), r1(-v.z / M), r1(v.y / M)];
function viewLink() {              // at=o,camera xyz,target xyz | at=p,centre xy,zoom | at=w,spot xyz,yaw,pitch,lens,eye height (all mm)
  const p = new URLSearchParams(); if (st.view) p.set('view', st.view);
  p.set('at', (st.mode === 'plan' ? ['p', ...mmOf(planCtl.target).slice(0, 2), +ortho.zoom.toFixed(5)] : st.mode === 'walk' ? ['w', ...st.pos.map(r1), +st.yaw.toFixed(6), +st.pitch.toFixed(6), st.lens, st.eye] : ['o', ...mmOf(persp.position), ...mmOf(orbit.target)]).join(','));
  p.set('look', st.look);
  const o = Object.keys(DEFAULTS).filter((k) => st.opts[k] !== DEFAULTS[k]).map((k) => k + ':' + st.opts[k]); if (o.length) p.set('opt', o.join(','));
  const h = Object.keys(st.layers).filter((k) => k !== 'labels' && !st.layers[k]); if (h.length) p.set('hide', h.join(','));
  if (st.layers.labels) p.set('labels', '1'); if (st.names) p.set('names', '1');
  return location.origin + location.pathname + '?' + p.toString().replace(/%2C/g, ',').replace(/%3A/g, ':');
}
function applyAt(t) {
  const [k, ...n] = t.split(','), a = n.map(Number); hideCard();
  if (k === 'p') { setMode('plan'); ortho.up.set(0, 0, -1); ortho.position.copy(V(a[0], a[1], 90000)); planCtl.target.copy(V(a[0], a[1], 0)); ortho.lookAt(planCtl.target); ortho.zoom = a[2] || 1; ortho.updateProjectionMatrix(); planCtl.update(); }
  else if (k === 'w') { st.lens = a[5] || 26; st.eye = a[6] || 1600; $('#lens').value = st.lens; $('#lensOut').textContent = st.lens + 'mm'; $('#eye').value = st.eye; $('#eyeOut').textContent = fmt(st.eye) + 'mm'; standAt(a[0], a[1], a[2]); st.yaw = a[3] || 0; st.pitch = a[4] || 0; walkCam(); applyLens(); markLens(); }
  else { setMode('orbit'); persp.rotation.order = 'XYZ'; persp.position.copy(V(a[0], a[1], a[2])); orbit.target.copy(V(a[3], a[4], a[5])); orbit.update(); }
  markView();
}
function applyLink(url) {          // the same switches the page reads when it opens
  const q = new URL(url, location.href).searchParams, o = { ...DEFAULTS }; if (q.get('opt')) for (const kv of q.get('opt').split(',')) { const [k, v] = kv.split(':'); o[k] = isNaN(+v) ? v : +v; }
  for (const k of Object.keys(st.layers)) st.layers[k] = k !== 'labels'; if (q.get('labels')) st.layers.labels = true; if (q.get('hide')) for (const k of q.get('hide').split(',')) st.layers[k] = false;
  const l = q.get('look') === 'plain' ? 'white' : q.get('look'); if (LOOKS.some((x) => x[0] === l)) st.look = l; st.names = !!q.get('names');
  if (JSON.stringify(o) !== JSON.stringify(st.opts)) { st.opts = o; rebuild(); markOpts(); } else { applyLook(); applyLayers(); notes(); }
  st.view = q.get('view') || ''; if (q.get('at')) applyAt(q.get('at')); else if (st.view) go(st.view);
}
function copyLink() { const l = viewLink(); st.link = l; copyText(l, 'Link copied', 'Could not copy the link.'); return l; }

// ---------- names on the picture (the &names=1 switch, for check pictures) ----------
const viewRect = () => (st.mode === 'walk' && (st.photo || standOpen()) ? frameRect() : { x: 0, y: 0, w: stage.clientWidth, h: stage.clientHeight });      // the picture that gets saved: the frame while it is shown, else the whole screen
const noteGroup = new THREE.Group(); scene.add(noteGroup);
function notes() {                 // two drawn lines that go with the names: shower centre line, screen height
  noteGroup.clear(); if (!st.names) return; const mat = new THREE.MeshBasicMaterial({ color: 0x111111 });
  const bar = (x0, x1, y0, y1, z0, z1) => { const g = new THREE.BoxGeometry((x1 - x0) * M, (z1 - z0) * M, (y1 - y0) * M); g.translate((x0 + x1) / 2 * M, (z0 + z1) / 2 * M, -(y0 + y1) / 2 * M); const m = new THREE.Mesh(g, mat); m.raycast = () => {}; noteGroup.add(m); };
  const re = bbOf('showerRecess'), su = bbOf('wfSurround'), cl = bbOf('cladding'), tv = bbOf('travIn');
  if (su.o.parent.visible) bar(re.x0, su.x1, re.cy - 12, re.cy + 12, re.z1 + 4, re.z1 + 10);
  if (cl.o.parent.visible) { const y = cl.y1 * 0.45, x = cl.x0 - 60; bar(x, x + 24, y - 12, y + 12, tv.z1, cl.z1); bar(x, x + 24, y - 200, y + 200, tv.z1, tv.z1 + 24); bar(x, x + 24, y - 200, y + 200, cl.z1 - 24, cl.z1); }
}
function nameList() {              // [text, [x, y, z] in mm, fallback point]. Numbers come from measure(); texts from the model's own data.
  const m = measure(root), b = bbOf, info = (n) => root.getObjectByName(n).userData.info, low = (t) => t[0].toLowerCase() + t.slice(1);
  const ho = b('house'), al = b('alfresco'), ga = b('garage'), re = b('showerRecess'), pw = b('poolWater'), dk = b('deck'), sa = b('saunaRoof'), fg = b('finger3'), gm = b('glassMain'), gj = b('glassJog'), cl = b('cladding'), bo = b('bowl'), lw = b('lawn'), pad = b('accessPad'), tv = b('travOut');
  return [['House', [ho.x1 / 2, ho.y1, ho.z1 - 300], ho], ['Alfresco', [al.cx, al.y1, 2400], al], ['Garage / granny flat', [ga.x1, (re.y1 + ga.y1) / 2, ga.z1 - 500], ga],
    ['Shower recess', [re.x1 - 150, re.cy, 1500], re, ['Shower recess, under the roof here', [re.x1 + 380, re.cy, re.z1]]], ['Pool', [pw.cx, pw.cy, pw.z1], pw],
    ['Rear deck ' + fmt(m['deck.rearDepth']), [pw.cx, pw.y1 + m['deck.rearDepth'] / 2, dk.z1], dk], ['Long deck', [(pw.x1 + dk.x1) / 2, pw.cy, dk.z1], dk], ['Sauna', [sa.cx, sa.cy, sa.z1], sa],
    ['Finger fence', [gm.cx + 2000, fg.cy, fg.z1], fg], ['Glass fence', [gm.cx, gm.cy, gm.z1], gm], [`Glass fence steps ${fmt(m['fence.dogleg'])} toward the garage`, [gj.cx, gj.cy, gj.z1], gj],
    [`Screen ${fmt(m['screen.height'])} high`, [cl.x0, cl.y1 * 0.45, cl.z1], cl], ['Screen ' + low(info('cladding').dims[3]), [cl.x0, cl.y1, cl.z1 - 700], cl],
    ['Water feature', [bo.cx, bo.cy, bo.z1], bo], [`Centre line: shower to water feature, offset ${fmt(m['wf.showerOffset'])}`, [re.x1 + 1100, re.cy, re.z1 + 10], bo],
    ['Rear travertine', [1500, ga.y1 + m['paving.extension'] / 2, tv.z1], tv], [info('travOut').dims[3], [2600, ga.y1 + m['paving.extension'] - 150, tv.z1], tv],
    ['Lawn', [lw.cx, lw.cy, lw.z1], lw], [info('accessPad').name, [pad.cx, pad.cy, pad.z1], pad]];
}
function nameTags() {              // only names whose point is in the picture and not behind something
  const R = viewRect(), W = stage.clientWidth, H = stage.clientHeight, v = new THREE.Vector3(), out = []; camera.updateMatrixWorld();
  const see = (pt) => { const P = V(...pt); v.copy(P).project(camera); if (v.z < -1 || v.z > 1) return null; const x = ((v.x + 1) / 2 * W - R.x) / R.w, y = ((1 - v.y) / 2 * H - R.y) / R.h; if (x < 0.01 || x > 0.99 || y < 0.01 || y > 0.99) return null;
    ray.setFromCamera(new THREE.Vector2(v.x, v.y), camera); const d = P.clone().sub(ray.ray.origin).dot(ray.ray.direction);
    const hit = ray.intersectObject(root, true).find((h) => h.object.isMesh && h.object.userData.mk && h.object.userData.mk !== 'glass' && h.object.name !== 'plant' && h.object.visible && h.object.parent.visible);
    return hit && hit.distance < d - 0.4 ? null : [x, y]; };
  for (const [text, pt, bb, alt] of nameList()) { if (!bb.o.parent.visible) continue; let p = see(pt), t = text; if (!p && alt) { p = see(alt[1]); t = alt[0]; } if (p) out.push({ text: t, x: p[0], y: p[1] }); }
  return out;
}
function drawNames(g, w, h) {
  const f = Math.max(22, Math.round(Math.max(w, h) * 0.0155)), put = []; g.font = `500 ${f}px Geist, system-ui, sans-serif`; g.textBaseline = 'middle'; g.textAlign = 'left';
  for (const t of nameTags().sort((a, b) => a.y - b.y)) { const tw = g.measureText(t.text).width + f, th = f * 1.6; let x = Math.max(4, Math.min(w - tw - 4, t.x * w - tw / 2)), y = t.y * h - th - f * 0.5;
    for (let k = 0; k < 12 && put.some((q) => x < q[0] + q[2] && q[0] < x + tw && y < q[1] + q[3] && q[1] < y + th); k++) y += th * 0.55;
    y = Math.max(4, Math.min(h - th - 4, y)); put.push([x, y, tw, th]);
    g.strokeStyle = '#111'; g.lineWidth = Math.max(2, f / 10); g.beginPath(); g.moveTo(t.x * w, t.y * h); g.lineTo(x + tw / 2, y + th / 2); g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.arc(t.x * w, t.y * h, f * 0.22, 0, 7); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.94)'; g.fillRect(x, y, tw, th); g.fillStyle = '#111'; g.fillText(t.text, x + f / 2, y + th / 2 + f * 0.06); }
}

// ---------- save as sheet: the view, numbered tags, a table of sizes, a title block ----------
const MARK = new Image(); MARK.src = 'mark.svg';
const fid = (i) => i.name.replace(/ \d+ of \d+/, ''), showName = (i) => i.name.replace(/ \d+ of (\d+)/, ' ×$1'), nums = (t) => (t.match(/\d[\d,]*(?:\.\d+)?/g) || []).map((x) => +x.replace(/,/g, ''));
// Which sizes a sheet row prints, most useful first: [line of the tap card, the measure() key for each number in that line]. A line is only printed when every number in it is listed here.
// null = a number the brief quotes that the model does not draw (the reported pool length, a range). The sheets check compares all the others with the built shapes.
const SIZES = {
  'Swimming pool (existing, fixed)': [[0, ['pool.width']], [1, ['pool.length', null]], [4, ['pool.deepFromAlfresco']], [5, ['pool.fromGarage']], [2, ['pool.deep']], [3, ['pool.shallow']]],
  'Ipe hardwood deck': [[1, ['deck.rearDepth', 'deck.rearEdge']], [0, ['deck.aboveBeam']], [5, ['deck.longWidth']], [2, ['deck.projection', 'deck.toGlass']]],
  'Blanket-box lid (Ipe-clad)': [[0, ['lid.width', 'lid.depth']], [1, ['lid.setback']], [2, ['lid.projection']], [3, ['lid.timberBeyond']]],
  'Garage and granny flat': [[0, ['garage.height']], [1, ['granny.rearFromHouseWall']], [2, ['pool.fromGarage']]],
  'Shower recess (existing)': [[0, ['shower.width']]], 'House (kitchen side)': [[0, ['house.wallPastAlfresco']]], 'Alfresco and house': [[0, ['alfresco.height']]],
  'Travertine: deep end and poolside path': [[1, ['fence.offset']], [0, ['trav.thickness']], [2, ['path.external']]],
  'Travertine: outside path and rear area': [[3, ['paving.extension']], [2, ['path.external']], [0, ['trav.thickness']]],
  'Granny flat gate pad': [[0, ['access.w', 'access.d']]],
  'Formal artificial grass panel': [[0, ['grass.width', 'grass.length']], [1, ['bed.garageWidth', (m) => m['bed.garageWidth'] + m['grass.width']]], [2, ['grass.startFromHouseWall']]],
  'Travertine stepper': [[0, ['stepper.width', 'stepper.depth']], [2, ['stepper.gap', 'stepper.endGap']], [3, ['stepper.axis']]],
  'Water feature surround and shower keyway': [[0, ['wf.surround']], [1, ['shower.width']], [2, ['wf.axis', 'wf.fromGrassStart']]],
  'Water bowl': [[0, ['wf.bowl', null, null]]], 'Garage-side planting bed': [[0, ['bed.garageWidth']]],
  'Screening bed past the granny flat': [[0, ['screenbed.extension']], [1, ['screenbed.depth', 'bed.garageWidth', 'privacy.setback']]],
  'Privacy fence': [[0, ['privacy.setback']]], 'Private garden dividing line': [[0, ['divide.fromGranny']]],
  'Garden bed between rear deck and finger fence': [[0, ['bed.inner', null, null]]],
  'Garden bed outside the finger fence': [[0, ['bed.outer']], [1, ['curve.saunaClearance', 'curve.control']]],
  'Natural lawn': [[0, ['lawn.y']]], 'Native bushland': [[0, [(m) => m['bush.depth'] / 1000]]], 'Existing boundary fence': [[1, ['site.width', 'site.length']]],
  'Frameless glass pool fence': [[0, ['fence.offset']], [1, ['fence.initialRun', 'fence.dogleg']]],
  'Barrel sauna (six-person, electric)': [[0, (o) => [o.sauna === 'adv' ? 'sauna.footprintW' : 'sauna.barrelDia', 'sauna.height', 'sauna.length']], [4, ['sauna.toBoundary', 'sauna.toScreen']], [1, ['sauna.barrelDia']]],
  'Sauna cradle': [[0, ['cradle.width', 'cradle.thickness']], [1, ['cradle.height']], [2, ['cradle.centres']]],
  'Aluminium finger fence': [[1, ['finger.y', 'bed.inner']]],
  'Castellated boundary screen (composite)': [[1, ['screen.height']], [0, ['screen.boardLength', 'screen.clearance']], [3, ['screen.end']], [2, ['screen.setback']]],
};
function sizesOf(info, m) {
  const out = [];
  for (const [di, keys] of SIZES[fid(info)] || []) { const text = info.dims[di]; if (!text || out.length === 3) continue; const ks = typeof keys === 'function' ? keys(st.opts) : keys;
    out.push({ text, printed: nums(text), measured: ks.map((k) => (k === null ? null : typeof k === 'function' ? k(m) : m[k])) }); }
  if (!out.length) for (const d of info.dims) if (!/\d/.test(d) && out.length < 2) out.push({ text: d, printed: [], measured: [] });
  return out;
}
function scan(n = 64) {            // a grid of rays through the picture: what each one hits first. Count = size on screen; every hit is a point where the feature is really seen.
  const R = viewRect(), rc = canvas.getBoundingClientRect(), step = Math.max(R.w, R.h) / n, F = new Map(); camera.updateMatrixWorld();
  for (let y = step / 2; y < R.h; y += step) for (let x = step / 2; x < R.w; x += step) { const h = pick(rc.left + R.x + x, rc.top + R.y + y), i = h && h.object.userData.info; if (!i) continue;
    const id = fid(i); let f = F.get(id); if (!f) F.set(id, (f = { id, info: i, n: 0, sx: 0, sy: 0, pts: [] })); f.n++; f.sx += x; f.sy += y; f.pts.push([x, y]); }
  return [...F.values()].sort((a, b) => b.n - a.n);
}
const seen = (r) => { const R = viewRect(), rc = canvas.getBoundingClientRect(), h = pick(rc.left + R.x + r.ax * R.w, rc.top + R.y + r.ay * R.h); return !!(h && h.object.userData.info && fid(h.object.userData.info) === r.id); };
const SH = { W: 3508, H: 2480, pad: 96, f: 30, lh: 40, name: 56 }, font = (px, w = 400) => `${w} ${px}px Geist, system-ui, sans-serif`;
function wrap(g, text, w) { const out = []; let line = ''; for (const word of String(text).split(' ')) { const t = line ? line + ' ' + word : word; if (line && g.measureText(t).width > w) { out.push(line); line = word; } else line = t; } if (line) out.push(line); return out; }
function sheetPlan() {             // everything the sheet will say, worked out before anything is drawn
  const g = document.createElement('canvas').getContext('2d'), R = viewRect(), m = measure(root), vn = (VIEWS.find((v) => v.id === st.view) || { name: 'My view' }).name;
  const sw = OPTIONS.filter((o) => st.opts[o.key] !== DEFAULTS[o.key]).map((o) => `${o.label} ${withMm(o.choices.find((c) => c.v === st.opts[o.key]).l)}`);
  g.font = font(SH.f); const foot = wrap(g, `Saved ${new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' })} · Options switched: ${sw.length ? sw.join('; ') : 'none'} · Sizes from the brief. Placeholders are marked.`, SH.W - 2 * SH.pad);
  const top = SH.pad + 124 + foot.length * SH.lh + 32, boxH = SH.H - top - SH.pad; let ph = boxH, pw = ph * R.w / R.h; if (pw > 1900) { pw = 1900; ph = pw * R.h / R.w; }      // not rounded: one scale both ways
  const cols = (x, w) => { const tw = w - 88, cw = [88, tw * 0.27, tw * 0.42, tw * 0.15, tw * 0.16]; return { cw, cx: cw.map((_, i) => x + cw.slice(0, i).reduce((a, b) => a + b, 0)), y0: 0, y1: 0 }; };
  const areas = [Object.assign(cols(SH.pad + pw + 64, SH.W - 2 * SH.pad - pw - 64), { y0: top, y1: SH.H - SH.pad })];       // beside the picture, then under it when the picture is wide
  if (boxH - ph > 360) areas.push(Object.assign(cols(SH.pad, pw), { y0: top + ph + 48, y1: SH.H - SH.pad }));
  const gap = 68 * R.w / pw, placed = [], rows = []; let ai = 0, y = areas[0].y0 + 64; areas[0].used = true;
  for (const f of scan()) {
    const c = [f.sx / f.n, f.sy / f.n], d = (q) => Math.hypot(q[0] - c[0], q[1] - c[1]); f.pts.sort((a, b) => d(a) - d(b));
    const far = (q) => Math.min(...placed.map((o) => Math.hypot(o[0] - q[0], o[1] - q[1]))), p = f.pts.find((q) => far(q) >= gap) || f.pts.reduce((a, b) => (far(b) > far(a) ? b : a)), sizes = sizesOf(f.info, m);
    let cells, h; const lay = () => { const cw = areas[ai].cw; cells = [[], wrap(g, showName(f.info), cw[1] - 24), sizes.flatMap((z) => wrap(g, z.text, cw[2] - 24)), wrap(g, f.info.status, cw[3] - 24), wrap(g, f.info.sec, cw[4])]; h = Math.max(...cells.map((l) => l.length), 1) * SH.lh + 24; };
    lay(); if (y + h > areas[ai].y1 && areas[ai + 1]) { ai++; areas[ai].used = true; y = areas[ai].y0 + 64; lay(); }
    if (y + h > areas[ai].y1 || rows.length === 24) break;
    placed.push(p); rows.push({ tag: rows.length + 1, id: f.id, name: showName(f.info), status: f.info.status, sec: f.info.sec, sizes, ax: p[0] / R.w, ay: p[1] / R.h, n: f.n, y, cells, cx: areas[ai].cx }); y += h;
  }
  let bar = null; if (st.mode === 'plan') { const k = ph / ((ortho.top - ortho.bottom) / ortho.zoom * 1000 * R.h / stage.clientHeight), mm = [10000, 5000, 2000, 1000, 500, 200, 100].find((v) => v * k <= pw * 0.3) || 100; bar = { mm, px: mm * k }; }   // k = sheet px for each real mm
  return { vn, foot, top, pw, ph, areas: areas.filter((a) => a.used), rows, bar };
}
function makeSheet() {
  const P = sheetPlan(), c = document.createElement('canvas'), g = c.getContext('2d'), L = root.userData.layers.labels, keep = [tapeGroup.visible, L.visible, st.names], X = SH.pad;
  c.width = SH.W; c.height = SH.H; g.fillStyle = '#fff'; g.fillRect(0, 0, SH.W, SH.H);
  tapeGroup.visible = false; st.names = false; noteGroup.visible = false; if (st.mode === 'plan') L.visible = true;        // the picture on a sheet is clean; a plan keeps its dimension labels
  const pic = renderBig(Math.ceil(Math.max(P.pw, P.ph))); [tapeGroup.visible, L.visible, st.names] = keep; noteGroup.visible = true;
  g.drawImage(pic, X, P.top, P.pw, P.ph); g.textBaseline = 'top'; g.fillStyle = '#111';
  g.font = font(SH.name, 500); g.textBaseline = 'alphabetic'; if ('letterSpacing' in g) { g.letterSpacing = (-0.065 * SH.name) + 'px'; g.wordSpacing = (0.1 * SH.name) + 'px'; }      // the name in tight capitals, the mark as tall as its capitals
  const cap = Math.max(28, Math.round(g.measureText(NAME).actualBoundingBoxAscent) || 40), base = SH.pad + 44; if (MARK.complete && MARK.naturalWidth) g.drawImage(MARK, X, base - cap, cap, cap);
  g.fillText(NAME, X + cap + 16, base); if ('letterSpacing' in g) { g.letterSpacing = '0px'; g.wordSpacing = '0px'; } g.textBaseline = 'top'; g.font = font(32, 500); g.fillText(`${P.vn} · ${lookName()}`, X, SH.pad + 68);
  g.font = font(SH.f); g.fillStyle = '#5C5C5C'; P.foot.forEach((t, i) => g.fillText(t, X, SH.pad + 124 + i * SH.lh));
  g.font = font(28); for (const a of P.areas) ['', 'Name', 'Sizes in mm', 'Status', 'Brief section'].forEach((t, i) => g.fillText(t, a.cx[i], a.y0 + 8));
  for (const r of P.rows) {
    g.fillStyle = '#111'; g.font = font(SH.f); r.cells.forEach((lines, i) => { g.font = font(SH.f, i === 1 ? 500 : 400); g.fillStyle = i > 2 ? '#5C5C5C' : '#111'; lines.forEach((t, k) => g.fillText(t, r.cx[i], r.y + k * SH.lh)); });
    for (const [x, y, rad] of [[r.cx[0] + 30, r.y + 16, 28], [X + r.ax * P.pw, P.top + r.ay * P.ph, 30]]) { g.fillStyle = '#111'; g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); if (rad === 30) { g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); }
      g.fillStyle = '#fff'; g.font = font(32, 500); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(r.tag, x, y + 3); g.textAlign = 'left'; g.textBaseline = 'top'; }
  }
  if (P.bar) { const x = X + 32, y = P.top + P.ph - 112, t = fmt(P.bar.mm) + 'mm'; g.font = font(SH.f, 500); g.fillStyle = 'rgba(255,255,255,0.94)'; g.fillRect(x - 16, y - 16, Math.max(P.bar.px, g.measureText(t).width) + 32, 96);
    g.fillStyle = '#111'; g.fillText(t, x, y - 4); g.fillRect(x, y + 48, P.bar.px, 8); g.fillRect(x, y + 36, 4, 32); g.fillRect(x + P.bar.px - 4, y + 36, 4, 32); }
  return { canvas: c, rows: P.rows, plan: P };
}
function saveSheet() {
  const s = makeSheet(), file = dataToFile(s.canvas.toDataURL('image/png'), `backyard-sheet-${slug(s.plan.vn)}-${slug(lookName())}.png`);
  deliver(file); toast('Sheet saved.'); return s;
}

// ---------- numbers: schedule, CSV, print, questions ----------
function schedule() {
  const m = measure(root), rows = [];
  for (const r of REGISTER) {
    let model = '', how = '';
    if (r.nd) how = 'Not drawn. ' + r.nd;
    else if (r.m && r.opt) how = 'Drawn when the option is switched: ' + Object.entries(r.opt).map(([k, v]) => `${OPTIONS.find((o) => o.key === k).label} = ${typeof v === 'number' ? fmt(v) : v}`).join(', ');
    else if (r.m) { model = r.m.filter((k) => !k.includes('@')).map((k) => fmt(m[k])).join(' × '); how = 'Drawn'; }
    if (r.q) { const q = QUESTIONS.find((x) => x.id === r.q); if (q) how += (how ? '. ' : '') + 'See question: ' + q.t; }      // part 11: an answered question has left the list
    rows.push([r.item, r.brief, r.qual, model, how]);
  }
  return { rows, extra: MODEL_ONLY.map((r) => [r.item, r.value, r.status, r.note]) };
}
function csv() {
  const s = schedule(), esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = [['Item', 'Brief value (mm)', 'Brief status', 'Model value (mm)', 'What the model does'].map(esc).join(','), ...s.rows.map((r) => r.map(esc).join(',')), '', ['Numbers the model had to choose', 'Value', 'Status', 'Why'].map(esc).join(','), ...s.extra.map((r) => r.map(esc).join(','))];
  const file = new File(['﻿' + lines.join('\r\n')], 'backyard-numbers.csv', { type: 'text/csv' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = file.name; document.body.appendChild(a); a.click(); a.remove(); toast('Numbers ready.');
  return lines.length;
}
function fillPrint() {
  const s = schedule(), td = (r, n) => '<tr>' + r.map((c, i) => `<td${n.includes(i) ? ' class="n"' : ''}>${c}</td>`).join('') + '</tr>';
  $('#print').innerHTML = `<div class="pn"><img src="mark.svg" alt="">${NAME}</div><h1>The numbers</h1><div>From the design brief, revision 5 December 2026. All sizes in millimetres.</div>
  <h2>The brief's schedule and what the model draws</h2><table><tr><th>Item</th><th>Brief</th><th>Brief status</th><th>Model</th><th>What the model does</th></tr>${s.rows.map((r) => td(r, [1, 3])).join('')}</table>
  <h2>Numbers the model had to choose</h2><table><tr><th>Item</th><th>Value</th><th>Status</th><th>Why</th></tr>${s.extra.map((r) => td(r, [1])).join('')}</table>
  <h2>Questions for Damian</h2><table>${QUESTIONS.map((q, i) => `<tr><td class="n">${i + 1}</td><td><b style="font-weight:500">${q.t}</b><br>${q.d}</td></tr>`).join('')}</table>`;
}

// ---------- build the controls: view chips along the bottom, one Menu button, one small panel ----------
const IC = { menu: '<path d="M3.5 6.2h13M3.5 10h13M3.5 13.8h13"/>', chev: '<path d="M7.5 4.5L13 10l-5.5 5.5"/>', back: '<path d="M12.5 4.5L7 10l5.5 5.5"/>', aup: '<path d="M10 16V4.5M5 9.5l5-5 5 5"/>', adown: '<path d="M10 4v11.5M5 10.5l5 5 5-5"/>',
  aleft: '<path d="M16 10H4.5M9.5 5l-5 5 5 5"/>', aright: '<path d="M4 10h11.5M10.5 5l5 5-5 5"/>', tick: '<path d="M4.5 10.6l3.4 3.4 7.6-8"/>', x: '<path d="M5 5l10 10M15 5L5 15"/>' };
const icon = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 20 20" aria-hidden="true">${IC[n]}</svg>`;
const PARENT = { numbers: 'menu', more: 'menu', questions: 'numbers', notdrawn: 'numbers', show: 'more', options: 'more', stand: 'more', share: 'more', sun: 'more', photo: 'stand', saved: 'share' };      // every page but the first has a Back row that names its parent
const TITLE = { menu: 'Menu', numbers: 'Numbers', more: 'More', stand: 'Stand settings', share: 'Save and share' };
const LN = { planting: 'Planting', glass: 'Pool fence', finger: 'Finger fence', sauna: 'Sauna', screen: 'Screen', water: 'Water feature', people: 'People', labels: 'Labels' };
let page = 'menu', markOpts = () => {};
const rGo = (label, to) => `<button class="row" data-go="${to}" data-t="go-${to}"><span class="l">${label}</span><span class="v" data-val="${to}"></span>${icon('chev', 'chev')}</button>`;
const rAct = (label, id, t, sub = '') => `<button class="row${sub ? ' tall' : ''}" id="${id}" data-t="${t}"><span class="l">${label}${sub ? `<span class="sub">${sub}</span>` : ''}</span></button>`;
const rSw = (label, attr) => `<button class="row" role="switch" aria-checked="false" ${attr}><span class="l">${label}</span><span class="sw"></span></button>`;
const rSl = (label, id, min, max, step, val, out) => `<label class="sl"><span class="l">${label}</span><input id="${id}" type="range" min="${min}" max="${max}" step="${step}" value="${val}" data-t="${id}"><output class="v" id="${id}Out">${out}</output></label>`;
const pg = (k, html) => `<section class="pg" data-page="${k}">${PARENT[k] ? `<button class="row bk" data-back data-t="back-${k}">${icon('back')}${TITLE[PARENT[k]]}</button>` : ''}${html}</section>`;
function chrome() {               // the panel's pages. Nothing here needs the built model.
  const nd = REGISTER.filter((r) => r.nd), segOk = (o) => o.choices.length <= 2 && o.choices.every((c) => withMm(c.l).length <= 18);
  $('#menu').innerHTML = '<span id="menuLabel">Menu</span>';      // a plain word: Menu, Close while the panel is open, Standing or Measuring while a mode is on
  $('#panel').innerHTML =
    pg('menu', `<div class="pad"><div class="seg looks" role="group" aria-label="Realism">${LOOKS.map((l) => `<button data-look="${l[0]}" data-t="look-${l[0]}" aria-pressed="false">${l[2]}</button>`).join('')}</div></div>`
      + rSw('Stand here', 'id="standSw" data-t="stand-mode"') + rSw('Tape measure', 'id="tape" data-t="tape"') + rAct('Save this view', 'save', 'save') + rGo('Numbers', 'numbers') + rGo('More', 'more'))
    + '<div id="p-numbers">' + pg('numbers', rAct('Download the numbers', 'csv', 'csv') + rAct('Print the numbers', 'printBtn', 'print') + rGo('Questions for Damian', 'questions') + rGo('In the brief, not drawn', 'notdrawn'))
    + pg('questions', `<div id="qList">${QUESTIONS.map((q) => `<details><summary>${q.t}</summary><p>${q.d}</p></details>`).join('')}</div>`)
    + pg('notdrawn', `<div id="ndList"><p class="note">${nd.length} numbers the model does not draw.</p>${nd.map((r) => `<p class="nd"><b>${r.item} (${r.brief}).</b> ${r.nd}</p>`).join('')}</div>`) + '</div>'
    + pg('more', rGo('Show', 'show') + rGo('Options', 'options') + rGo('Stand settings', 'stand') + rGo('Save and share', 'share') + rGo('Sun and shade', 'sun') + rAct('How it works', 'tourBtn', 'tour-open'))
    + pg('show', `<div class="grid2">${Object.entries(LN).filter(([k]) => k !== 'labels' && k !== 'people').map(([k, n]) => rSw(n, `data-layer="${k}" data-t="layer-${k}"`)).join('')}</div>` + rSw('People', 'data-layer="people" data-t="layer-people"') + rSw('Labels', 'data-layer="labels" data-t="layer-labels"'))
    + pg('options', `<div id="optList">${OPTIONS.map((o) => `<div class="opt"><div class="ol">${o.label}<span class="sub">Brief ${o.sec}</span></div>` + (segOk(o)
      ? `<div class="seg">${o.choices.map((c) => `<button data-opt="${o.key}" data-v="${c.v}" data-t="opt-${o.key}-${c.v}" aria-pressed="false">${withMm(c.l)}</button>`).join('')}</div><div class="sub" data-optnote="${o.key}"></div>`
      : o.choices.map((c) => `<button class="row tall" data-opt="${o.key}" data-v="${c.v}" data-t="opt-${o.key}-${c.v}" aria-pressed="false"><span class="dot"></span><span class="l"><span class="n">${withMm(c.l)}</span><span class="sub">${c.s}</span></span></button>`).join('')) + '</div>').join('')}</div>`)
    + pg('stand', `<div class="pad"><div class="seg" role="group" aria-label="Lens"><button data-lens="26" data-t="lens-26" aria-pressed="false">Phone 1×</button><button data-lens="13" data-t="lens-13" aria-pressed="false">Phone wide 0.5×</button></div></div>`
      + rSl('Lens', 'lens', 10, 80, 1, 26, '26mm') + rSl('Eye height', 'eye', 1000, 2000, 10, 1600, '1,600mm')
      + `<div class="row tall" id="nudge"><span class="l">Move<span class="sub">100mm each press</span></span><span class="mv">${[['f', 'Forward', 'aup'], ['b', 'Back', 'adown'], ['l', 'Left', 'aleft'], ['r', 'Right', 'aright']].map(([k, n, i]) => `<button data-n="${k}" data-t="n-${k}" aria-label="${n}">${icon(i)}</button>`).join('')}</span></div>`
      + rGo('Your photo over the model', 'photo') + `<p class="note">Stand here shows the yard from 1.6m, like holding a phone. Drag to look around.</p><p class="note" id="viewHelp">On the picture: drag to turn, pinch ${mobile ? '' : 'or scroll '}to zoom, two fingers to slide. Tap anything to see its sizes.</p>`)
    + pg('photo', rAct('Choose a photo', 'pickPhoto', 'photo-pick') + '<button class="row" id="dropPhoto" data-t="photo-drop" disabled><span class="l">Remove photo</span></button>' + rSl('Strength', 'mix', 0, 100, 1, 50, '50%') + rSw('Include photo in saved view', 'id="incPhoto" data-t="photo-inc"')
      + '<p class="note">Your photo stays on this device.</p>')
    + pg('share', rAct('Save as sheet', 'sheetBtn', 'sheet', 'The picture with a numbered list of sizes') + rAct('Copy link to this view', 'linkBtn', 'copy-link') + rGo('Saved views', 'saved') + rAct('Copy ChatGPT prompt', 'promptBtn', 'copy-prompt', 'Send ChatGPT the clean picture, not the sheet'))
    + pg('saved', '<p class="note">A browser cannot make a photo. Save a view and let ChatGPT do that step.</p><div id="savedList"><p class="note">No views saved yet. Press Save this view.</p></div>')
    + pg('sun', `<div id="sunLocked"><p class="note">Locked. The brief does not settle which way the yard faces (see Numbers, "Which way does the yard face?"). Shadows shown now are plain studio light, not the real sun.</p>${rAct('Set the compass myself', 'sunUnlock', 'sun-unlock')}</div>`
      + `<div id="sunOpen" hidden><div class="pad"><label class="lb" for="bearing">Looking from the alfresco to the rear fence, I face</label><select id="bearing" data-t="bearing"></select></div>${rSl('Month', 'month', 1, 12, 1, 12, 'Dec')}${rSl('Time', 'hour', 5, 20, 0.25, 15.5, '3:30pm')}<p class="note" id="sunNote"></p>${rAct('Lock again', 'sunLock', 'sun-lock')}</div>`);
}
function vals() {                 // the small grey values on the rows that open a page
  const set = (k, t) => { const e = document.querySelector(`[data-val="${k}"]`); if (e) e.textContent = t; }, off = Object.keys(LN).filter((k) => k !== 'labels' && !st.layers[k]).length;
  set('show', off ? `${off} off` : 'All on'); set('options', OPTIONS.length); set('questions', QUESTIONS.length); set('saved', st.saved.length || ''); set('sun', st.sun ? 'Set' : 'Locked');
}
function showPage(k) { page = k; $$('.pg').forEach((s) => s.classList.toggle('on', s.dataset.page === k)); $('#panel').scrollTop = 0; vals(); fitPanel(); if (st.mode === 'walk') applyLens(); }
// At rest the panel shows whole rows only: its top edge (under the Back row) and its bottom edge both sit between two rows, or between two lines of text. Never a row or a line cut in half.
const P_UNIT = '.row, .opt, .pad, .saved, .sl, summary', P_TEXT = '.note, .nd, details > p';
function panelLines(e) {           // the gaps between the lines of a block of text, in screen px
  const rg = document.createRange(), box = e.getBoundingClientRect(), tops = []; rg.selectNodeContents(e);
  for (const l of rg.getClientRects()) { if (l.height < 4 || l.bottom > box.bottom + 0.5) continue; const q = tops.find((t) => Math.abs(t[0] - l.top) < 4); if (q) { q[0] = Math.min(q[0], l.top); q[1] = Math.max(q[1], l.bottom); } else tops.push([l.top, l.bottom]); }
  tops.sort((a, b) => a[0] - b[0]); return tops.slice(1).map((t, i) => (tops[i][1] + t[0]) / 2);
}
function panelBreaks() {           // every place the page may be cut, in px from the top of the page: [y, 0] an edge of a row or block, [y, 1] between two lines of text
  const P = $('#panel'), top = P.getBoundingClientRect().top - P.scrollTop, out = [];
  for (const e of $('.pg.on').querySelectorAll(P_UNIT + ', ' + P_TEXT)) { if (!e.offsetParent || e.matches('[data-back]')) continue; const r = e.getBoundingClientRect(); out.push([r.top - top, 0], [r.bottom - top, 0]);
    if (e.matches(P_TEXT)) for (const y of panelLines(e)) out.push([y - top, 1]);
    const sg = e.matches('.opt') && e.querySelector(':scope > .seg'); if (sg) out.push([sg.getBoundingClientRect().bottom - top, 2]); }      // an option may end after its control, leaving only its grey note line for the next scroll (bottom edge only)
  return out.sort((a, b) => a[0] - b[0]);
}
function fitPanel(to) {            // to: put this page y just under the Back row (an opened question's heading). Without it the nearest whole row stays where it is.
  const P = $('#panel'), pg = $('.pg.on'); if (P.hidden || !pg) return; const bk = pg.querySelector('[data-back]'), bh = bk ? bk.offsetHeight : 0, cap = parseFloat(getComputedStyle(P).maxHeight) || 400, full = pg.offsetHeight + 8;
  P.style.scrollPaddingTop = bh + 'px'; if (full <= cap + 0.5) { P.style.height = ''; return; }
  const A = panelBreaks(), B = A.filter((b) => b[1] < 2), atEnd = P.scrollTop > 0 && P.scrollTop >= P.scrollHeight - P.clientHeight - 1, want = to === undefined ? P.scrollTop + bh : to; let T = bh;
  if (to !== undefined) T = to; else if (atEnd) T = (B.find((b) => b[0] >= want - 1) || [want])[0]; else for (const b of B) if (b[0] >= bh - 1 && Math.abs(b[0] - want) < Math.abs(T - want)) T = b[0];
  if (atEnd || to !== undefined) { const need = Math.min(cap, full - bh) * 0.6; for (let i = B.length - 1; i >= 0 && full - (T - bh) < need; i--) if (B[i][0] < T - 1 && B[i][0] >= bh - 1) T = B[i][0]; }      // near the end of a page the panel stays a useful size: the row sits lower, still whole
  const s = Math.max(0, T - bh), lim = s + cap; let h = cap;
  if (full <= lim + 0.5) h = full - s; else { let best = 0; for (const b of A) { const y = b[0] + [0, 3, 6][b[1]]; if (y <= lim + 0.5 && b[0] > T + 20 && y > best) best = y; } if (best) h = best - s; }
  P.style.height = h + 'px'; if (Math.abs(P.scrollTop - s) > 1) P.scrollTop = s; P.classList.toggle('sc', P.scrollTop > 0);
}
let fitT = 0, fitTouch = false; function fitSoon(ms = 130) { clearTimeout(fitT); fitT = setTimeout(() => { if (fitTouch) fitSoon(); else fitPanel(); }, ms); }
function menuWord() {               // the Menu word says what a tap does now: Close while the panel is open, Standing or Measuring while a mode is on
  const open = !$('#panel').hidden; $('#menuLabel').textContent = open ? 'Close' : st.stand ? 'Standing' : st.tape ? 'Measuring' : 'Menu';
  $('#menu').setAttribute('aria-label', open ? 'Close the menu' : st.stand ? 'Standing. Open the menu and stop' : st.tape ? 'Measuring. Open the menu and stop' : 'Menu'); }
function openPanel(k = 'menu') { hideCard(); $('#panel').hidden = false; $('#menu').setAttribute('aria-expanded', 'true'); menuWord(); showPage(k); }
function closePanel() { if ($('#panel').hidden) return; $('#panel').hidden = true; $('#menu').setAttribute('aria-expanded', 'false'); menuWord(); if (st.mode === 'walk') applyLens(); }
function arm(m) {                 // 'stand', 'tape' or null. One at a time. A mode shuts the panel so the picture can be tapped, and the Menu button says which mode is on.
  if (st.tapePts.length) { st.tapePts = []; tapeGroup.remove(tapeGroup.children[tapeGroup.children.length - 1]); }
  st.stand = m === 'stand'; st.tape = m === 'tape'; $('#standSw').setAttribute('aria-checked', st.stand); $('#tape').setAttribute('aria-checked', st.tape);
  menuWord(); hideCard(); if (!m) return; closePanel();
  if (st.stand) toast('Tap a spot in the yard to stand there.'); else if (st.measures.length) measureCard(); else toast('Tap the first point.');
}
function markView() { $$('[data-view]').forEach((b) => b.setAttribute('aria-current', b.dataset.view === st.view)); const ch = $('#chips'), c = ch.querySelector('[aria-current="true"]'); if (c) ch.scrollLeft = c.offsetLeft - (ch.clientWidth - c.offsetWidth) / 2; }      // the current chip comes into view
function ui() {
  $('#chips').innerHTML = VIEWS.map((v) => `<button class="chip" data-view="${v.id}" data-t="view-${v.id}" aria-current="false"><span>${v.name}</span></button>`).join('');
  $$('[data-view]').forEach((b) => (b.onclick = () => go(b.dataset.view)));
  $('#menu').onclick = () => { if (st.stand || st.tape) { arm(null); openPanel(); } else if ($('#panel').hidden) openPanel(); else closePanel(); };
  $('#panel').addEventListener('scroll', () => { $('#panel').classList.toggle('sc', $('#panel').scrollTop > 0); fitSoon(); }, { passive: true });      // a scrolled page keeps its Back row in reach, and comes to rest on whole rows
  $('#panel').addEventListener('touchstart', () => { fitTouch = true; }, { passive: true }); for (const ev of ['touchend', 'touchcancel']) $('#panel').addEventListener(ev, () => { fitTouch = false; fitSoon(); }, { passive: true });
  $('#panel').addEventListener('click', (e) => { const g = e.target.closest('[data-go]'); if (g) showPage(g.dataset.go); else if (e.target.closest('[data-back]')) showPage(PARENT[page]); else fitSoon(0); });
  $$('[data-look]').forEach((b) => (b.onclick = () => { st.look = b.dataset.look; applyLook(); }));
  $('#standSw').onclick = () => arm(st.stand ? null : 'stand'); $('#tape').onclick = () => arm(st.tape ? null : 'tape');
  $('#save').onclick = () => { closePanel(); saveView(); };
  const camTap = () => { if ($('#toast').style.display === 'block' && $('#toast').textContent === 'Saving…') return; closePanel(); saveView(); };      // the camera button: one tap does what Menu, Save this view does (a second tap while it is saving does nothing)
  $('#cam').onclick = camTap; $('#camBar').onclick = camTap;      // #cam: the round glass button (phone, iPad); #camBar: the word in the bottom row (a computer with a mouse)
  for (const [el, a] of [[$('#panel'), 'hidden'], [$('#card'), 'hidden'], [$('#toast'), 'style']]) new MutationObserver(camSync).observe(el, { attributes: true, attributeFilter: [a] }); camSync();
  $$('[data-layer]').forEach((b) => (b.onclick = () => { st.layers[b.dataset.layer] = !st.layers[b.dataset.layer]; applyLayers(); })); applyLayers();
  $('#sheetBtn').onclick = saveSheet; $('#linkBtn').onclick = copyLink; $('#promptBtn').onclick = copyPrompt;
  markOpts = () => { $$('[data-opt]').forEach((b) => b.setAttribute('aria-pressed', String(st.opts[b.dataset.opt]) === b.dataset.v)); for (const n of $$('[data-optnote]')) n.textContent = OPTIONS.find((o) => o.key === n.dataset.optnote).choices.find((c) => String(c.v) === String(st.opts[n.dataset.optnote])).s; };
  $$('[data-opt]').forEach((b) => (b.onclick = () => { const v = b.dataset.v; st.opts[b.dataset.opt] = isNaN(+v) ? v : +v; rebuild(); markOpts(); }));
  markOpts();
  $$('[data-lens]').forEach((b) => (b.onclick = () => { st.lens = +b.dataset.lens; $('#lens').value = st.lens; $('#lensOut').textContent = st.lens + 'mm'; markLens(); if (st.mode !== 'walk') go('alfresco'), (st.lens = +b.dataset.lens), ($('#lens').value = st.lens), ($('#lensOut').textContent = st.lens + 'mm'), markLens(); applyLens(); }));
  $('#lens').oninput = (e) => { st.lens = +e.target.value; $('#lensOut').textContent = st.lens + 'mm'; markLens(); applyLens(); };
  $('#eye').oninput = (e) => { st.eye = +e.target.value; $('#eyeOut').textContent = fmt(st.eye) + 'mm'; if (st.mode === 'walk' && st.pos) persp.position.copy(V(st.pos[0], st.pos[1], st.pos[2] + st.eye)); };
  $$('[data-n]').forEach((b) => (b.onclick = () => { if (st.mode !== 'walk' || !st.pos) { toast('Stand somewhere first: turn on Stand here, then tap a spot.'); return; } const f = [-Math.sin(st.yaw), Math.cos(st.yaw)], r = [Math.cos(st.yaw), Math.sin(st.yaw)], d = { f: [f[0], f[1]], b: [-f[0], -f[1]], l: [-r[0], -r[1]], r: [r[0], r[1]] }[b.dataset.n];
    st.pos[0] += d[0] * 100; st.pos[1] += d[1] * 100; persp.position.copy(V(st.pos[0], st.pos[1], st.pos[2] + st.eye)); }));
  $('#pickPhoto').onclick = () => $('#file').click();
  $('#file').onchange = (e) => { const f = e.target.files[0]; if (!f) return; const im = $('#photo'); im.onload = () => { st.photo = { w: im.naturalWidth, h: im.naturalHeight }; $('#dropPhoto').disabled = false; if (st.mode !== 'walk') go('alfresco'); applyLens(); toast('Photo added. Stand where you took it, pick the same lens, then drag until the model sits on the photo.'); }; im.src = URL.createObjectURL(f); };
  $('#dropPhoto').onclick = () => { st.photo = null; $('#photo').removeAttribute('src'); $('#dropPhoto').disabled = true; $('#file').value = ''; applyLens(); };
  $('#mix').oninput = (e) => { $('#mixOut').textContent = e.target.value + '%'; layoutPhoto(); };
  $('#incPhoto').onclick = (e) => { st.incPhoto = !st.incPhoto; e.currentTarget.setAttribute('aria-checked', st.incPhoto); };
  const PTS = ['North', 'North-north-east', 'North-east', 'East-north-east', 'East', 'East-south-east', 'South-east', 'South-south-east', 'South', 'South-south-west', 'South-west', 'West-south-west', 'West', 'West-north-west', 'North-west', 'North-north-west'];
  $('#bearing').innerHTML = PTS.map((p, i) => `<option value="${i * 22.5}">${p}</option>`).join('');
  const hr = (h) => { const hh = Math.floor(h), mm = Math.round((h - hh) * 60); return `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, '0')}${hh < 12 ? 'am' : 'pm'}`; };
  const sunSet = () => { st.sun = { bearing: +$('#bearing').value, month: +$('#month').value, hour: +$('#hour').value }; $('#monthOut').textContent = MONTHS[st.sun.month - 1]; $('#hourOut').textContent = hr(st.sun.hour); placeSun(); };
  $('#sunUnlock').onclick = () => { $('#sunLocked').hidden = true; $('#sunOpen').hidden = false; sunSet(); };
  $('#sunLock').onclick = () => { st.sun = null; $('#sunLocked').hidden = false; $('#sunOpen').hidden = true; placeSun(); };
  $('#panel').addEventListener('toggle', (e) => { const P = $('#panel'); clearTimeout(fitT); if (e.target.open) fitPanel(e.target.getBoundingClientRect().top - P.getBoundingClientRect().top + P.scrollTop); else fitPanel(); }, true);      // an opened question's heading sits whole, just under the Back row
  for (const id of ['#bearing', '#month', '#hour']) $(id).oninput = sunSet;
  $('#tourBtn').onclick = () => { closePanel(); if (TOUR) TOUR.open(0); };      // the how-it-works cards again, from card 1
  $('#csv').onclick = csv; $('#printBtn').onclick = () => { fillPrint(); window.print(); };
  markLens(); showPage('menu');
}

// ---------- easier walking (walk-v1 mock, 8 Dec) ----------
// Tap the ground and you glide there at walking pace (always on, 8 Dec part 6d, copied from show/walk-v1). Keys W/S or up/down walk, left/right turn, A/D step sideways. Drag the picture to look.
// Collision: raycasts against the model's own meshes. Knee and chest rays across the body's width stop walls, fences, glass and screens;
// a ray down just ahead finds the ground (steps follow it), and refuses water, a drop or a step too tall.
const WK = { SPEED: 1400, R: 250, STEP_UP: 320, DROP: 450, TURN: 1.1, BLOCK: false, HEAD: 350, RISE: 1400 };      // mm/s, body radius mm, tallest step up, deepest step down, rad/s at full push
// 11 Dec part 10drag: BLOCK false = nothing stops you (walls, fences, glass, the pool edge); the old blocking code below is kept, switched off. HEAD: in the pool your eyes are this far above the water. RISE: fastest the eye height moves, mm/s, so stepping in and out of the pool is a smooth sink and rise.
const wk = { coast: false, wz: null, v: [0, 0], turn: 0, keys: new Set(), glide: null, last: 0, g: null, mode: '', hinted: false, stuck: 0, moved: false, log: [] };
let wkCol = null, wkColRoot = null;
function wkColliders() {
  if (wkColRoot !== root) { wkColRoot = root; wkCol = []; root.traverse((o) => { if (o.isMesh && o.name && !/^(plant|bush|saunaFootprint)$/.test(o.name)) wkCol.push(o); }); }
  return wkCol;
}
const wkShown = (o) => { for (let p = o; p; p = p.parent) if (!p.visible) return /^glass/.test(o.name); return true; };      // a hidden layer does not stop you, except the pool glass (it is there in real life)
const wkRay = new THREE.Raycaster();
function wkHit(o, d, far) { wkRay.set(o, d); wkRay.far = far; wkRay.near = 0; return wkRay.intersectObjects(wkColliders(), false).find((h) => wkShown(h.object)) || null; }
function wkGround(x, y, z) {      // the surface under (x, y), searched from just above your feet (z = your ground now). mm. null = nothing to stand on.
  const h = wkHit(V(x, y, z + 600), new THREE.Vector3(0, -1, 0), 4);
  if (!h) return null;
  return { z: h.point.y / M, water: /water/i.test(h.object.name) || h.object.userData.mk === 'water', name: h.object.name };
}
function wkBlocked(x, y, z, dx, dy) {      // walls, fences, glass: rays at knee and chest height across the body's width, as far as the body reaches this step
  const len = Math.hypot(dx, dy); if (len < 1e-6) return false;
  const ux = dx / len, uy = dy / len, px = -uy, py = ux, far = (WK.R + len) * M, dir = V(ux, uy, 0).normalize();
  for (const hz of [z + 350, z + 900]) {
    const side = (sg) => { const h = wkHit(V(x, y, hz), V(px * sg, py * sg, 0).normalize(), 0.24); return h ? h.distance / M - 20 : 240; };      // how far the body's width reaches each side before a wall: rays never start inside one
    const l = side(-1), r = side(1);
    for (let o = -240; o <= 240; o += 60) { if (o < -l || o > r) continue; if (wkHit(V(x + px * o, y + py * o, hz), dir, far)) return true; }
  }
  return false;
}
function wkTry(dx, dy) {          // one step; true if it was taken
  const [x, y] = st.pos, z = wk.g == null ? st.pos[2] : wk.g, len = Math.hypot(dx, dy); if (len < 1e-6) return true;
  if (wkBlocked(x, y, z, dx, dy)) return false;
  const nx = x + dx, ny = y + dy, ahead = wkGround(nx + dx / len * WK.R * 0.8, ny + dy / len * WK.R * 0.8, z), under = wkGround(nx, ny, z);
  for (const g of [ahead, under]) if (!g || g.water || g.z > z + WK.STEP_UP || g.z < z - WK.DROP) return false;
  st.pos[0] = nx; st.pos[1] = ny; wk.g = under.z; return true;
}
function wkWater(x, y) {      // the pool's water surface under (x, y), mm, or null when you are not over the pool
  const w = root.getObjectByName('poolWater'); if (!w) return null; wkRay.set(V(x, y, 50000), new THREE.Vector3(0, -1, 0)); wkRay.near = 0; wkRay.far = 100; const h = wkRay.intersectObject(w, false)[0]; return h ? h.point.y / M : null; }
function wkFree(dx, dy) {      // part 10drag: one step with nothing in the way. The feet follow the ground; over the pool you stand in the water with your head out.
  const nx = st.pos[0] + dx, ny = st.pos[1] + dy; st.pos[0] = nx; st.pos[1] = ny; const wz = wkWater(nx, ny);
  if (wz != null) { wk.wz = wz; wk.g = wz + WK.HEAD - st.eye; return true; }
  const g = wkGround(nx, ny, wk.wz != null ? wk.wz : wk.g); wk.wz = null; if (g) wk.g = g.z; return true; }      // out of the water the ground is found from the water line, so the deck is found again
function wkMove(dx, dy) { if (wkTry(dx, dy)) return true; if (Math.abs(dx) > 0.01 && wkTry(dx, 0)) return true; if (Math.abs(dy) > 0.01 && wkTry(0, dy)) return true; return false; }      // blocked: slide along the wall
const wkTyping = () => /^(INPUT|SELECT|TEXTAREA)$/.test((document.activeElement || {}).tagName || '');
addEventListener('keydown', (e) => { if (wkTyping() || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
  if (['w', 'a', 's', 'd', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) { if (st.mode !== 'walk') return; wk.keys.add(k); wk.glide = null; e.preventDefault(); } });
addEventListener('keyup', (e) => { const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; wk.keys.delete(k); });
addEventListener('blur', () => wk.keys.clear());
// the glide target: a thin pale ring on the ground (not in saved pictures)
const wkRing = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.25, 48), new THREE.MeshBasicMaterial({ color: 0xF7F6F3, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide }));
wkRing.rotation.x = -Math.PI / 2; wkRing.visible = false; wkRing.renderOrder = 5; scene.add(wkRing);
function wkFloorHit(cx, cy) { const h = pick(cx, cy); if (!h || !h.face) return null; const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (n.y < 0.7 || /water/i.test(h.object.name)) return null; return h; }
function wkGlideTap(cx, cy) {      // ?w=glide: a tap on the ground while standing glides you there. Anything else: the usual card.
  if (st.mode !== 'walk' || st.tape || st.stand) return false;
  const h = wkFloorHit(cx, cy); if (!h) return false;
  const p = h.point; wk.glide = { x: p.x / M, y: -p.z / M, t: performance.now() }; wk.stuck = 0; hideCard();
  wkRing.position.set(p.x, p.y + 0.012, p.z); wkRing.material.opacity = 0.9; wkRing.visible = true; return true;
}
canvas.addEventListener('pointermove', (e) => {      // computer, glide: the ring follows the pointer over the ground, so you can see where a click takes you
  if (st.mode !== 'walk' || e.pointerType !== 'mouse' || e.buttons || wk.glide) return;
  const h = wkFloorHit(e.clientX, e.clientY); if (!h) { wkRing.visible = false; return; } wkRing.position.set(h.point.x, h.point.y + 0.012, h.point.z); wkRing.material.opacity = 0.55; wkRing.visible = true; });
canvas.addEventListener('pointerleave', () => { if (!wk.glide) wkRing.visible = false; });
function wkHint() {      // once only, the first time you stand: waits while the how-it-works cards are up
  const LSg = (v) => { try { return v === undefined ? localStorage.getItem('walk-hint-3') : localStorage.setItem('walk-hint-3', v); } catch (e) { return null; } };
  if (LSg() || qs.get('check') || qs.get('shot')) return;
  if (st.mode !== 'walk') return; if (document.body.classList.contains('tour') || document.body.classList.contains('pre') || document.body.classList.contains('hs')) { setTimeout(wkHint, 1500); return; }
  LSg('1'); const touch = matchMedia('(pointer: coarse)').matches;
  toast(touch ? 'Drag to move. Twist two fingers to turn.' : 'Click the ground to walk there, or use the arrow keys. Drag to look around.', 4200);
}
// ---------- the walk stick (11 Dec part 9nav, his pick: two thumbs, no corner map) ----------
// Phones and tablets, standing view only: a see-through glass circle bottom left. The left thumb pushes the knob: up walks forward the way you face, sideways steps sideways,
// the further the push the faster (full push = walking pace), let go and you stop. The right thumb drags anywhere else on the picture to look, at the same time.
// The stick is its own element, so the picture's look drag and tap-to-glide never see its finger. A computer keeps the keys and the click-to-glide.
const STICK_ON = false;      // 11 Dec part 10drag: the stick is replaced by the one-finger drag; its code stays, switched off
const SK = { R: 34, DEAD: 0.12 };      // how far the knob travels from the centre (px), and the still zone in the middle (share of a full push)
const sk = { id: null, cx: 0, cy: 0, f: 0, s: 0 };
let touchUI = matchMedia('(pointer: coarse)').matches;
function touchSeen() { if (!touchUI) { touchUI = true; stickSync(); } }      // a touch on a computer with a touch screen brings the stick too
{ const mq = matchMedia('(pointer: coarse)'); if (mq.addEventListener) mq.addEventListener('change', () => { touchUI = mq.matches || touchUI; stickSync(); }); }
const stickEl = document.createElement('div'); stickEl.id = 'stick'; stickEl.dataset.t = 'stick'; stickEl.setAttribute('aria-hidden', 'true'); stickEl.innerHTML = '<div id="knob"></div>'; document.body.appendChild(stickEl);
const knobEl = stickEl.firstChild;
function stickSet(dx, dy) {      // finger offset from the centre (px) -> knob place and the walk push
  const d = Math.hypot(dx, dy), c = d > SK.R ? SK.R / d : 1, kx = dx * c, ky = dy * c; knobEl.style.transform = `translate(${kx}px,${ky}px)`;
  const m = Math.min(1, d / SK.R), e = m < SK.DEAD ? 0 : (m - SK.DEAD) / (1 - SK.DEAD), a = d > 1e-6 ? e / d : 0;      // the push grows from 0 at the edge of the still zone to 1 at the rim
  sk.f = -dy * a; sk.s = dx * a; }
function stickEnd() { sk.id = null; sk.f = 0; sk.s = 0; knobEl.style.transform = ''; stickEl.classList.remove('held'); }
stickEl.addEventListener('pointerdown', (e) => { if (sk.id !== null || !document.body.classList.contains('stickon')) return; e.preventDefault(); if (e.pointerType === 'touch') touchSeen();
  const r = stickEl.getBoundingClientRect(); sk.id = e.pointerId; sk.cx = r.left + r.width / 2; sk.cy = r.top + r.height / 2; try { stickEl.setPointerCapture(e.pointerId); } catch (_) { }
  stickEl.classList.add('held'); wk.glide = null; hideCard(); stickSet(e.clientX - sk.cx, e.clientY - sk.cy); });
stickEl.addEventListener('pointermove', (e) => { if (e.pointerId !== sk.id) return; e.preventDefault(); stickSet(e.clientX - sk.cx, e.clientY - sk.cy); });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) stickEl.addEventListener(t, (e) => { if (e.pointerId === sk.id) stickEnd(); });
stickEl.addEventListener('contextmenu', (e) => e.preventDefault());
function stickSync() {      // shown: touch, standing, no Menu panel or card open (the opening, the save-it sheet and the cards hide it by their body class)
  const on = STICK_ON && touchUI && st.mode === 'walk' && !!st.pos && $('#panel').hidden && $('#card').hidden;
  if (document.body.classList.contains('stickon') !== on) document.body.classList.toggle('stickon', on);
  if (!on && sk.id !== null) stickEnd(); }
function walkStep() {
  const now = performance.now(), dt = Math.min(0.25, wk.last ? (now - wk.last) / 1000 : 0); wk.last = now;
  const walking = st.mode === 'walk' && st.pos;
  stickSync();
  if (st.mode !== wk.mode) { if (st.mode === 'walk') { wk.g = null; wk.wz = null; wk.v = [0, 0]; wk.turn = 0; wk.glide = null; if (!wk.hinted) { wk.hinted = true; setTimeout(wkHint, 300); } } else { wk.glide = null; wkRing.visible = false; drClear(); } wk.mode = st.mode; }
  if (!walking || !dt) return;
  if (wk.g == null) wk.g = st.pos[2];      // standing still changes nothing; the ground is found from the first step
  const K = wk.keys, f = [-Math.sin(st.yaw), Math.cos(st.yaw)], r = [Math.cos(st.yaw), Math.sin(st.yaw)];
  if (dr.f || dr.s) wk.glide = null;      // a walking finger takes over from a glide
  let fwd = (K.has('w') || K.has('ArrowUp') ? 1 : 0) - (K.has('s') || K.has('ArrowDown') ? 1 : 0) + sk.f + dr.f, side = (K.has('d') ? 1 : 0) - (K.has('a') ? 1 : 0) + sk.s + dr.s, turn = (K.has('ArrowLeft') ? 1 : 0) - (K.has('ArrowRight') ? 1 : 0);
  let tv = [(f[0] * fwd + r[0] * side) * WK.SPEED, (f[1] * fwd + r[1] * side) * WK.SPEED]; const tm = Math.hypot(tv[0], tv[1]); if (tm > WK.SPEED) tv = [tv[0] / tm * WK.SPEED, tv[1] / tm * WK.SPEED];
  let moved = false; const n = Math.ceil(dt * 30), h = dt / n;      // small steps, so a slow phone still walks at true pace and never skips a wall
  for (let i = 0; i < n; i++) {
    if (wk.glide && !fwd && !side) { const dx = wk.glide.x - st.pos[0], dy = wk.glide.y - st.pos[1], d = Math.hypot(dx, dy);
      if (d < 40) { wk.glide = null; tv = [0, 0]; } else { const sp = Math.min(WK.SPEED, Math.sqrt(2 * 1600 * d)); tv = [dx / d * sp, dy / d * sp]; } }
    if (dr.id !== null && tp.size === 1) { tv = [0, 0]; wk.v = [0, 0]; }      // part 10map: while a finger holds the ground, only the finger moves you
    const a = 1 - Math.exp(-h * (wk.coast && !tm ? 2.5 : 6)); wk.v[0] += (tv[0] - wk.v[0]) * a; wk.v[1] += (tv[1] - wk.v[1]) * a;      // smooth start and stop: about half a second to full pace
    if (Math.hypot(wk.v[0], wk.v[1]) < (wk.coast ? 20 : 2) && !tm && !wk.glide) { wk.v = [0, 0]; wk.coast = false; }      // a coast ends cleanly
    wk.turn += (turn * WK.TURN - wk.turn) * (1 - Math.exp(-h * 8)); if (Math.abs(wk.turn) < 1e-4 && !turn) wk.turn = 0;
    if (wk.turn) { st.yaw += wk.turn * h; moved = true; }
    const sx = wk.v[0] * h, sy = wk.v[1] * h;
    if (Math.hypot(sx, sy) > 0.01) { const before = [st.pos[0], st.pos[1]];
      if (!(WK.BLOCK ? wkMove(sx, sy) : wkFree(sx, sy))) { wk.v = [wk.v[0] * 0.3, wk.v[1] * 0.3]; }
      const went = Math.hypot(st.pos[0] - before[0], st.pos[1] - before[1]); if (went > 0.01) moved = true;
      if (wk.glide) { wk.stuck = went < Math.hypot(sx, sy) * 0.3 ? wk.stuck + h : 0; if (wk.stuck > 0.35) { if (Math.hypot(wk.glide.x - st.pos[0], wk.glide.y - st.pos[1]) > 600) toast('Something is in the way. Tap a spot nearer to you.'); wk.glide = null; wk.v = [0, 0]; } } }
  }
  if (!wk.glide && wkRing.material.opacity > 0.6) wkRing.visible = false;      // the target ring goes when you arrive (the fainter pointer ring stays)
  { const dz = (wk.g - st.pos[2]) * (1 - Math.exp(-Math.min(dt, 0.05) * 10)), cap = WK.RISE * Math.min(dt, 0.05); st.pos[2] += Math.max(-cap, Math.min(cap, dz)); }      // eye height eases up and down steps, and sinks into the pool (rises out) at no more than RISE: no jumps
  persp.position.copy(V(st.pos[0], st.pos[1], st.pos[2] + st.eye)); walkCam();
  if (moved && st.view) { st.view = ''; markView(); }
}
window.__walk = { wk, WK, dr, wkWater, wkGround, wkBlocked, get pos() { return st.pos && st.pos.slice(); } };

// ---------- go ----------
document.title = NAME; $('header h1').textContent = NAME; { const m = document.querySelector('meta[name="apple-mobile-web-app-title"]'); if (m) m.content = NAME; }
chrome(); rebuild(); ui(); size(); go(qs.get('view') || 'overview');
if (qs.get('check') || qs.get('shot')) { crowd.run(12); crowd.frozen = true; }      // check pictures: the same 12 seconds of walking every time, then still
function fromLink() { if (qs.get('at')) applyAt(qs.get('at')); else if (qs.get('cam')) { const c = qs.get('cam').split(',').map(Number); st.lens = c[6] || 26; standAt(c[0], c[1], c[2] - st.eye, [c[3], c[4], c[5]]); applyLens(); } }
fromLink();
if ((qs.get('at') || qs.get('cam')) && !qs.get('check') && !qs.get('shot')) { const mo = new MutationObserver(() => { if (!document.body.classList.contains('pre')) { mo.disconnect(); fromLink(); } }); mo.observe(document.body, { attributes: true, attributeFilter: ['class'] }); }     // the opening fly-in moves the camera: put the linked view back when it lands
addEventListener('resize', size); if (window.visualViewport) visualViewport.addEventListener('resize', layout); if (document.fonts) document.fonts.ready.then(layout);
function tick() { walkStep(); if (document.body.classList.contains('pre')) { crowd.inner.visible = st.mode !== 'plan'; crowd.last = null; } else crowd.update(performance.now() / 1000, st.mode === 'plan');      /* 11 Dec part 9nav: the people stand still behind the opening (Loading, Enter, the colour spread) and start walking when it lands, so they never jump */ if (st.mode === 'orbit') { otStep(); } if (st.mode === 'orbit') orbit.update(); else if (st.mode === 'plan') planCtl.update(); fitNear();
  const u = st.mode === 'plan' ? (ortho.top - ortho.bottom) / ortho.zoom / stage.clientHeight : 2 * Math.tan(persp.fov * Math.PI / 360) / stage.clientHeight; for (const o of tapeGroup.children) if (o.isSprite) o.scale.setScalar(o.userData.px * u);
  fitLabels();
  renderer.render(scene, camera); }
let holdRender = false;      // the opening's colour spread pauses the 3D render: the camera is still and the last frame stays on screen
(function loop() { requestAnimationFrame(loop); if (!holdRender) tick(); })();
window.__app = { st, crowd, frameRect, renderBig, measure: () => measure(root), go, rebuild, schedule, viewLink, applyLink, makeSheet, nameTags, get G() { return G; } };

// ---------- check modes (used by the scripts in ../checks) ----------
async function checks() {
  const out = $('#check-out'), ready = document.fonts ? document.fonts.ready : Promise.resolve(); await ready;
  if (qs.get('check') === 'numbers') {
    const res = { default: measure(root), opts: {} }, sets = new Set();
    for (const r of REGISTER) { if (r.opt) sets.add(JSON.stringify(r.opt)); for (const k of r.m || []) if (k.includes('@')) { const [a, b] = k.split('@')[1].split('='); sets.add(JSON.stringify({ [a]: isNaN(+b) ? b : +b })); } }
    for (const o of OPTIONS) for (const c of o.choices) sets.add(JSON.stringify({ [o.key]: c.v }));
    for (const sset of sets) { st.opts = { ...DEFAULTS, ...JSON.parse(sset) }; rebuild(); res.opts[sset] = measure(root); }
    st.opts = { ...DEFAULTS }; rebuild();
    res.register = REGISTER; res.questions = QUESTIONS.map((q) => ({ id: q.id, t: q.t, d: q.d })); res.panelText = $('#p-numbers').textContent; res.pageText = document.body.innerText;
    out.textContent = JSON.stringify(res);
  }
  if (qs.get('check') === 'sheets') {       // every view at every realism stop: what the sheet prints, what the built shapes measure, and a fresh ray to each tag
    const res = []; for (const v of VIEWS) for (const [k] of LOOKS) { st.look = k; applyLook(); go(v.id); camera.updateMatrixWorld(); const P = sheetPlan();
      res.push({ view: v.id, look: k, rows: P.rows.map((r) => ({ tag: r.tag, name: r.name, status: r.status, sec: r.sec, sizes: r.sizes.map((z) => ({ text: z.text, printed: z.printed, measured: z.measured })), visible: seen(r) })) }); }
    out.textContent = JSON.stringify(res);
  }
  if (qs.get('shot')) { await new Promise((r) => setTimeout(r, 400)); renderer.render(scene, camera); const c = qs.get('shot') === 'sheet' ? makeSheet().canvas : renderBig(+qs.get('px') || 1800); out.textContent = c.toDataURL('image/jpeg', 0.88); }
  if (qs.get('check') === 'selftest') { let r; try { r = await selftest(); } catch (e) { r = { pass: false, total: 1, failed: [{ name: 'self-test crashed', detail: String(e && e.stack || e).slice(0, 400) }], all: ['self-test crashed'], width: innerWidth, height: innerHeight }; } out.textContent = JSON.stringify(r); clearTimeout(toast.t); $('#toast').style.display = 'none'; const el = document.createElement('div'); el.id = 'selfout';
    el.textContent = `SELFTEST ${r.pass ? 'PASS' : 'FAIL'} ${r.total - r.failed.length}/${r.total} at ${r.width}×${r.height}` + r.failed.map((f, i) => `\n${i + 1}. ${f.name}\n   ${f.detail}`).join('');
    el.style.cssText = 'position:fixed;left:8px;right:8px;top:calc(8px + env(safe-area-inset-top));max-height:70vh;overflow:auto;-webkit-overflow-scrolling:touch;z-index:99;background:#111;color:#fff;border-radius:6px;padding:12px;font-size:14px;line-height:1.35;white-space:pre-wrap;overflow-wrap:anywhere;-webkit-user-select:text;user-select:text'; document.body.appendChild(el); }
  document.title = 'CHECKDONE';
}
async function selftest() {
  const R = [], ok = (name, pass, detail = '') => R.push({ name, pass: !!pass, detail }), wait = (ms = 30) => new Promise((r) => setTimeout(r, ms));
  const click = (t) => { const el = document.querySelector(`[data-t="${t}"]`); if (!el) { ok('exists ' + t, false); return null; } el.click(); return el; };
  const origShare = navigator.share; let delivered = 0; const origCreate = URL.createObjectURL; URL.createObjectURL = (b) => { delivered++; return origCreate.call(URL, b); };
  const cs = (e, p) => getComputedStyle(e, p), inside = (a, b) => a.left >= b.left - 1 && a.right <= b.right + 1 && a.top >= b.top - 1 && a.bottom <= b.bottom + 1, bar = () => $('#bar').getBoundingClientRect(), hd = document.querySelector('header').getBoundingClientRect();
  const hitH = (e) => { const r = e.getBoundingClientRect(), p = cs(e, '::after'); return r.height - (p.content !== 'none' && p.position === 'absolute' ? (parseFloat(p.top) || 0) + (parseFloat(p.bottom) || 0) : 0); };      // a segment is 32 tall to the eye; its ::after stretches the tap area
  const open = (k) => { if ($('#panel').hidden) click('menu'); showPage('menu'); const path = []; for (let p = k; PARENT[p]; p = PARENT[p]) path.unshift(p); for (const p of path) click('go-' + p); };      // walks the real rows from the first page
  const scr = (x, y, z) => { camera.updateMatrixWorld(); const rc = canvas.getBoundingClientRect(), v = V(x, y, z).project(camera); return [rc.left + (v.x + 1) / 2 * rc.width, rc.top + (1 - v.y) / 2 * rc.height]; };
  const origPrint = window.print; let printed = 0; window.print = () => { printed++; };
  const PR = () => innerWidth >= 900 ? 36 : 12, CAP = () => Math.min(400, innerHeight - 160) + 0.5; let mk0 = null;      // the panel's right gap, and its height cap
  const origA = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (!this.download) origA.call(this); };      // the test counts each file handed over but does not really download it: on a phone every download opens a dialog that holds the page up
  // the opening: the greyed yard, the dog mark, one button (Loading, then Enter); Enter spreads colour out from the button, then the controls come
  { const sp = $('#splash'), near = (a, b, t = 0.6) => Math.abs(a - b) <= t, rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (sp) { const b0 = $('#enter'), f0 = (b0.dataset.first || '').split('|');
      ok('opening: only the mark and one button; the button shows from the start, reads Loading and pulses (still under reduced motion)', !$('#splashMsg') && !sp.querySelector('.st') && !$('#ink') && sp.querySelectorAll('button').length === 1 && sp.querySelector('.foot').children.length === 1 && f0[0] === 'Loading' && f0[1] === (rm ? 'none' : 'pulse') && (sp.classList.contains('ready') || (b0.textContent === 'Loading' && !b0.hidden && cs(b0).animationName === (rm ? 'none' : 'pulse'))), `${b0.dataset.first} / now ${b0.textContent} ${cs(b0).animationName}`); }
    for (let i = 0; i < 120 && sp && !sp.classList.contains('ready'); i++) await wait(50);
    if (!sp) ok('opening: the opening screen is there for the self-test', false); else { await wait(100);
      const b = $('#enter'), br = b.getBoundingClientRect(), mk = sp.querySelector('img').getBoundingClientRect(), sg = stage.getBoundingClientRect(), ov = $('#greyc');
      const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;left:0;top:0;width:1px;height:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)'; document.body.appendChild(probe); const sT = probe.getBoundingClientRect().height - (parseFloat(cs(probe).paddingBottom) || 0), sB = parseFloat(cs(probe).paddingBottom) || 0; probe.remove();
      ok('opening: dog mark 30px, 20px from the left, 16px below the safe area', /mark\.svg$/.test(sp.querySelector('img').getAttribute('src')) && near(mk.width, 30) && near(mk.height, 30) && near(mk.left, 20) && near(mk.top, 16 + sT), `${mk.left},${mk.top} ${mk.width}×${mk.height}`); mk0 = mk;
      if (innerWidth >= 900) { const pb = cs(b, '::before'); ok('opening on a computer-wide screen: Enter is a compact black pill (48 tall, 40px each side, radius 24, soft shadow) in the centre of the screen, within 2px, 17px 500', near(br.height, 48) && br.width < 320 && (parseFloat(cs(b).paddingLeft) + parseFloat(cs(b).borderLeftWidth)) === 40 && (parseFloat(cs(b).paddingRight) + parseFloat(cs(b).borderRightWidth)) === 40 && near(parseFloat(cs(b, '::before').width), br.width, 0.6) && pb.borderTopLeftRadius === '24px' && /30px/.test(pb.boxShadow) && pb.backgroundColor === cs(document.querySelector('#hs .ok')).backgroundColor && near(br.left + br.width / 2, sg.left + sg.width / 2, 2) && near(br.top + br.height / 2, sg.top + sg.height / 2, 2) && cs(b).fontSize === '17px' && cs(b).fontWeight === '500', `${Math.round(br.left)},${Math.round(br.top)} ${Math.round(br.width)}×${br.height}; centre ${Math.round(br.left + br.width / 2)},${Math.round(br.top + br.height / 2)} vs ${Math.round(sg.left + sg.width / 2)},${Math.round(sg.top + sg.height / 2)}; ${pb.backgroundColor} ${pb.boxShadow}`); }
      else ok('opening: the button is 48 tall, no wider than 320, centred inside 20px gutters, 32px above the bottom safe area, 17px 500', near(br.height, 48) && br.width <= 320.5 && near(br.width, Math.min(320, sg.width - 40)) && near(br.left + br.width / 2, sg.width / 2) && near(sg.bottom - br.bottom, 32 + sB, 1) && cs(b).fontSize === '17px' && cs(b).fontWeight === '500', `${br.left},${br.width}×${br.height}, ${sg.bottom - br.bottom} above the bottom`);
      const hr = b.getBoundingClientRect(), pts = [[hr.left + 4, hr.top + 4], [hr.right - 4, hr.top + 4], [hr.left + 4, hr.bottom - 4], [hr.right - 4, hr.bottom - 4], [hr.left + hr.width / 2, hr.top + hr.height / 2]], hits = pts.map(([x, y]) => { const e = document.elementFromPoint(x, y); return !!e && (e === b || b.contains(e)); });
      ok('opening: the whole Enter button takes a tap: its four corners (4px in) and its centre all land on it', hits.every(Boolean), hits.map((v, k) => v ? 'ok' : (document.elementFromPoint(...pts[k]) || {}).tagName).join(' '));
      ok('opening: once ready the button reads Enter and stops pulsing', b.textContent === 'Enter' && cs(b).animationName === 'none' && cs(b).opacity === '1' && !b.hasAttribute('aria-busy'), `${b.textContent} ${cs(b).animationName} ${cs(b).opacity}`);
      ok('opening: before Enter the grey copy of the yard covers the screen and the controls wait', !!ov && ov.width > 0 && ov.width === canvas.width && ov.height === canvas.height && document.body.classList.contains('grabbed') && document.body.classList.contains('pre') && cs($('#bar')).opacity === '0' && cs(document.querySelector('header')).opacity === '0', `${ov && ov.width}×${ov && ov.height} vs ${canvas.width}×${canvas.height} / ${document.body.className}`);
      // part 9nav: the people stand still behind the opening and start from the same spots when it lands (they used to walk from page load, so they jumped at Enter)
      const snap = () => JSON.stringify(crowd.people.map((p) => [p.x, p.y, p.yaw, p.state, p.g.position.x, p.g.position.z])); crowd.frozen = false; const cs0 = snap(); await wait(150); tick(); await wait(60); tick(); const cs1 = snap(); let csL = null, csA = null;
      const csMo = new MutationObserver(() => { if (csL === null && !document.body.classList.contains('pre')) { csL = snap(); tick(); csA = snap(); crowd.frozen = true; csMo.disconnect(); } }); csMo.observe(document.body, { attributes: true, attributeFilter: ['class'] });
      const bc = Math.round(br.left + br.width / 2) + ',' + Math.round(br.top + br.height / 2); b.click(); const from = sp.dataset.from, mid = !!$('#greyc') && sp.classList.contains('go') && cs(b).pointerEvents === 'none';
      ok('opening: the colour spreads out from the centre of the Enter button, wherever the button is', rm || (!!from && from.split(',').every((v, k) => Math.abs(+v - +bc.split(',')[k]) <= 1)), `from ${from}, button centre ${bc}`);      // read straight after the press: in the headless runs time can jump
      for (let i = 0; i < 160 && $('#splash'); i++) await wait(50); await wait(700);
      const c0 = $('#chips .chip'), r0 = c0.getBoundingClientRect(), at = document.elementFromPoint(r0.left + r0.width / 2, r0.top + r0.height / 2);
      ok('opening: after Enter the button fades, the grey copy is gone once the colour has spread, and the controls are there to tap', (mid || rm) && !$('#greyc') && !$('#splash') && !document.body.classList.contains('pre') && cs($('#bar')).visibility === 'visible' && !!at && c0.contains(at) && st.mode === 'orbit' && orbit.enabled, `mid ${mid} / ${document.body.className} / ${at && at.tagName}`);
      csMo.disconnect(); crowd.frozen = true; ok('people: every figure stands in the same spot, facing the same way, just before Enter, through the colour spread, and just after it lands (their walk starts then)', cs0 === cs1 && csL === cs0 && csA === cs0, `before ${cs0 === cs1}, landing ${csL === cs0}, first frame after ${csA === cs0}`); crowd.reset(); crowd.run(12); } }
  // tap heights: 32 (chips, Menu) and 28 (realism) to the eye, but a tap 6pt above or below still lands on the control
  { const hit = (el, vis = el) => { const r = vis.getBoundingClientRect(), x = r.left + r.width / 2; return [r.top - 6, r.bottom + 6].map((y) => { const e = document.elementFromPoint(x, y); return !!e && (e === el || el.contains(e)); }); }, both = (a) => a[0] && a[1];
    const c = $('#chips .chip'), hc = hit(c, c.firstElementChild), hm = hit($('#menu'), $('#menuLabel')); ok('a tap 6pt above or below a view chip lands on the chip', both(hc), `above ${hc[0]}, below ${hc[1]}, chip ${c.getBoundingClientRect().height} tall`); ok('a tap 6pt above or below the Menu button lands on it', both(hm), `above ${hm[0]}, below ${hm[1]}, ${$('#menu').getBoundingClientRect().height} tall`);
    click('menu'); await wait(); const sgm = $('[data-look="flat"]'), hs = hit(sgm); ok('a tap 6pt above or below a realism segment lands on it', both(hs) && hitH(sgm) >= 43.5, `above ${hs[0]}, below ${hs[1]}, ${hitH(sgm)} tall`); click('menu'); }
  // the bar: view chips and the Menu button on one row at the bottom
  { const chips = $$('#chips .chip'), m = $('#menu').getBoundingClientRect(), c0 = chips[0].getBoundingClientRect(), mk = cs($('#chips')).maskImage || cs($('#chips')).webkitMaskImage || '';
    ok('seven view chips, one per view', chips.length === VIEWS.length && VIEWS.length === 7, `${chips.length}`);
    ok('views are plain words: 15px grey, no pill behind them, 48 tall to the thumb, on a soft paper fade', chips.every((c) => c.getBoundingClientRect().height >= 47.5 && cs(c).fontSize === '15px' && cs(c).backgroundColor === 'rgba(0, 0, 0, 0)' && cs(c.firstElementChild).backgroundColor === 'rgba(0, 0, 0, 0)' && cs(c.firstElementChild).boxShadow === 'none') && cs($('#chips [aria-current="false"]')).color !== cs($('#chips [aria-current="true"]')).color && /gradient/.test(cs($('#fade')).backgroundImage) && $('#fade').getBoundingClientRect().bottom >= innerHeight - 1, `${c0.height} ${cs(chips[0]).fontSize} ${cs(chips[0]).color}`);
    ok('Menu: a plain grey word (15px, 400) after a thin 1px rule, bottom right on the chip row, 44 to the thumb', m.height >= 44 && m.width >= 44 && cs($('#menu')).fontSize === '15px' && cs($('#menu')).fontWeight === '400' && cs($('#menu')).color === cs($('#chips [aria-current="false"]')).color && cs($('#menu'), '::before').width === '1px' && cs($('#menu')).backgroundColor === 'rgba(0, 0, 0, 0)' && !$('#menu svg') && Math.abs(innerWidth - m.right - (innerWidth >= 900 ? 20 : 4)) < 1 && Math.abs((m.top + m.bottom) / 2 - (c0.top + c0.bottom) / 2) < 1 && innerHeight - m.bottom < 60 && $('#menuLabel').textContent === 'Menu', `${Math.round(m.left)},${Math.round(m.top)} ${Math.round(m.width)}×${Math.round(m.height)} ${cs($('#menu')).color}`);
    ok('the chip row fades before the Menu button and scrolls sideways', /gradient/.test(mk) && $('#chips').getBoundingClientRect().right <= m.left + 1 && (innerWidth >= 900 || $('#chips').scrollWidth > $('#chips').clientWidth), mk.slice(0, 40));
    ok('the old sheet, tabs, grey pills and Save pill are gone; the top holds the header mark alone', !$('#sheet') && !document.querySelector('nav') && !document.querySelector('.btn') && !!$('#save').closest('#panel') && $('#panel').hidden && $('#card').hidden && bar().top > innerHeight / 2);
    ok('header on screen', hd.left >= 0 && hd.right <= innerWidth);
    ok('a quick double tap on a control cannot zoom the page', [$('#bar'), $('#panel'), $('#card')].every((e) => cs(e).touchAction === 'pan-x pan-y'), cs($('#panel')).touchAction); }
  for (const v of VIEWS) { click('view-' + v.id); await wait(); const cur = $$('#chips [aria-current="true"]'), r = cur[0] && cur[0].getBoundingClientRect(), ch = $('#chips').getBoundingClientRect();
    ok('view ' + v.id, st.view === v.id && st.mode === (v.plan ? 'plan' : v.orbit ? 'orbit' : 'walk'));
    ok(`chip ${v.id}: one tap, the only one marked, weight 500, scrolled into view clear of the fade`, cur.length === 1 && cur[0].dataset.view === v.id && cs(cur[0]).fontWeight === '500' && cs(cur[0]).color !== cs($('#chips [aria-current="false"]')).color && cs(cur[0], '::before').display === 'block' && cs(cur[0], '::before').width === '6px' && cs($('#chips [aria-current="false"]'), '::before').display === 'none' && r.left >= ch.left - 1 && r.right <= ch.right - 40, r && `${Math.round(r.left)}–${Math.round(r.right)} in ${Math.round(ch.left)}–${Math.round(ch.right)}`); }
  // the Menu button and its panel
  click('menu'); await wait(); { const p = $('#panel').getBoundingClientRect(), rows = [...$('.pg.on').querySelectorAll('.seg button, .row')].map((e) => e.textContent.trim());
    ok('Menu opens the panel and then reads Close', $('#menuLabel').textContent === 'Close', $('#menuLabel').textContent);
    ok('Menu opens the panel: it rises from the bottom, just above the chip row, right-aligned', !$('#panel').hidden && $('#menu').getAttribute('aria-expanded') === 'true' && Math.abs(innerWidth - p.right - PR()) < 1 && p.bottom <= bar().top + 1 && bar().top - p.bottom <= 12 && p.top > hd.bottom, `${Math.round(p.left)},${Math.round(p.top)} to ${Math.round(p.right)},${Math.round(p.bottom)}; bar ${Math.round(bar().top)}`);
    { const P = $('#panel'), c = cs(P), bg = c.backgroundColor.match(/[\d.]+/g).map(Number), bf = c.backdropFilter || c.webkitBackdropFilter || '';
      ok('panel is pale glass: a see-through background with a backdrop blur, radius 16, a soft shadow; its pages add no background of their own', bg.length === 4 && bg[3] > 0.3 && bg[3] < 0.9 && /blur\(28px\)/.test(bf) && /saturate/.test(bf) && c.borderTopLeftRadius === '16px' && /inset/.test(c.boxShadow) && $$('#panel .pg').every((g) => cs(g).backgroundColor === 'rgba(0, 0, 0, 0)'), `${c.backgroundColor} ${bf} ${c.borderTopLeftRadius}`);
      ok('no icons on the panel rows: the only drawn marks are the Back arrow, the small chevrons on rows that open a page, and the Move arrows', $$('#panel svg').every((v) => v.closest('.row.bk') || v.classList.contains('chev') || v.closest('.mv')) && !$('#panel .tick') && !$('#panel .ic'), $$('#panel svg').filter((v) => !(v.closest('.row.bk') || v.classList.contains('chev') || v.closest('.mv'))).map((v) => v.parentElement.textContent.trim().slice(0, 20)).join(' | ')); }
    ok('panel is 340 wide, 400 tall at most, and the first page needs no scroll', Math.abs(p.width - Math.min(340, innerWidth - 24)) < 1 && p.height <= CAP() && $('#panel').scrollHeight <= $('#panel').clientHeight + 1, `${p.width}×${p.height}, ${$('#panel').scrollHeight}`);
    ok('first page: four realism segments, Stand here, Tape measure, Save this view, Numbers, More', rows.join('|') === 'White|Flat|Material|Rich|Stand here|Tape measure|Save this view|Numbers|More', rows.join('|'));
    click('menu'); ok('Menu again shuts the panel and reads Menu again', $('#panel').hidden && $('#menu').getAttribute('aria-expanded') === 'false' && $('#menuLabel').textContent === 'Menu'); }
  for (const k of ['menu', ...Object.keys(PARENT)]) { open(k); if (k === 'sun') click('sun-unlock'); await wait(); const el = $(`.pg[data-page="${k}"]`), P = $('#panel'), pr = P.getBoundingClientRect();
    ok('page ' + k + ' opens, alone', el.classList.contains('on') && $$('.pg.on').length === 1 && page === k);
    if (PARENT[k]) { const bk = el.querySelector('[data-back]'); ok(`page ${k} starts with a Back row naming ${TITLE[PARENT[k]]}`, bk && bk === el.firstElementChild && bk.textContent.trim() === TITLE[PARENT[k]] && bk.getBoundingClientRect().height >= 44, bk && bk.textContent); }
    const els = [...el.querySelectorAll('button, input[type=range], select, summary')].filter((e) => e.offsetParent), rects = els.map((e) => e.getBoundingClientRect());
    els.forEach((e, i) => { const r = rects[i], h = hitH(e); if (h < 43.5 || r.width < 43.5) ok(`size ${k} ${e.dataset.t || e.textContent.slice(0, 20)}`, false, `${Math.round(r.width)}×${Math.round(h)}`); });
    for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) { const a = rects[i], b = rects[j]; if (els[i].contains(els[j]) || els[j].contains(els[i])) continue; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) ok(`overlap ${k}`, false, `${els[i].dataset.t || els[i].textContent.slice(0, 16)} / ${els[j].dataset.t || els[j].textContent.slice(0, 16)}`); }
    ok(`page ${k}: no sideways scroll, and the panel keeps its box (400 tall at most, scrolls inside)`, P.scrollWidth <= P.clientWidth + 1 && pr.height <= CAP() && Math.abs(innerWidth - pr.right - PR()) < 1 && pr.bottom <= bar().top + 1 && els.length > 0, `${P.scrollWidth} in ${P.clientWidth}, ${Math.round(pr.height)} tall, ${els.length} controls`);
    if (k === 'sun') click('sun-lock');
    if (PARENT[k] && P.scrollHeight > P.clientHeight + 44) { P.scrollTop = P.scrollHeight; P.dispatchEvent(new Event('scroll')); await wait(60); const bk = el.querySelector('[data-back]').getBoundingClientRect(); ok(`page ${k}: the Back row stays at the top of the panel when the page is scrolled`, Math.abs(bk.top - P.getBoundingClientRect().top) <= 2 && P.classList.contains('sc'), `${Math.round(bk.top)} vs ${Math.round(P.getBoundingClientRect().top)}`); }
    if (PARENT[k]) { click('back-' + k); ok(`Back from ${k} lands on ${PARENT[k]}`, page === PARENT[k] && $(`.pg[data-page="${PARENT[k]}"]`).classList.contains('on') && $$('.pg.on').length === 1); } }
  { const bad = []; for (const e of [...$$('#bar *'), ...$$('#panel *')]) { if (e.tagName === 'OPTION' || e.closest('svg') || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; const s = cs(e);
      if (parseFloat(s.fontSize) < 14 || (parseFloat(s.letterSpacing) || 0) > 0 || s.textTransform !== 'none' || /small-caps/.test(s.fontVariantCaps) || !['400', '500'].includes(s.fontWeight) || !/Geist/.test(s.fontFamily) || /underline/.test(s.textDecorationLine)) bad.push(`${e.tagName}.${e.className} ${s.fontSize} ${s.fontWeight} ${s.letterSpacing}`); }
    ok('type on every control: Geist, 400 or 500, 14px or more, no positive tracking, no capitals styling, no underline', !bad.length, bad.slice(0, 4).join(' | '));
    ok('section labels and notes are sentence case', [...$$('#panel .note'), ...$$('#panel .row .l'), ...$$('#chips .chip')].every((e) => { const x = e.textContent.trim(); return !x || x !== x.toUpperCase() || !/[A-Z]{3}/.test(x); })); }
  open('menu'); const stop = (i) => click('look-' + LOOKS[i][0]), seg = () => $$('[data-look][aria-pressed="true"]').map((b) => b.textContent).join(), part = (n) => root.getObjectByName(n), edge = () => part('deck').children.find((c) => c.userData.edge).visible;
  const boxes = () => { const a = []; root.traverse((o) => { if (o.isMesh) { o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox; a.push(o.name + ':' + [b.min.x, b.min.y, b.min.z, b.max.x, b.max.y, b.max.z].map((n) => n.toFixed(6))); } }); return a.join('|'); };
  stop(2); ok('look material', st.look === 'material' && part('deck').material.map && scene.background === SKY && !edge());
  const before = JSON.stringify(measure(root)), bx = boxes(), glass = part('glassMain').material.opacity;
  stop(0); await wait(); ok('realism stop White model', st.look === 'white' && seg() === 'White' && edge() && scene.background === PAPER && part('lawn').material.color.getHexString() === 'f4f4f1'); ok('look plain', st.look === 'white');
  ok('every shape box identical at White model', boxes() === bx);
  stop(1); await wait(); ok('realism stop Flat colour', st.look === 'flat' && seg() === 'Flat' && edge() && part('lawn').material.color.getHexString() === '84965c' && !part('lawn').material.map); ok('every shape box identical at Flat colour', boxes() === bx);
  stop(3); await wait(); ok('realism stop Rich', st.look === 'rich' && seg() === 'Rich' && !edge() && scene.environment && scene.background === RICHSKY && part('glassMain').material.opacity < glass && part('poolWater').material.opacity < 0.82 && renderer.shadowMap.type === THREE.VSMShadowMap, `${part('glassMain').material.opacity}`);
  ok('every shape box identical at Rich', boxes() === bx); ok('every numbers-check size identical at Rich', before === JSON.stringify(measure(root)));
  stop(2); await wait(); ok('realism stop Material', st.look === 'material' && seg() === 'Material' && !scene.environment && renderer.shadowMap.type === THREE.PCFSoftShadowMap); ok('every shape box identical at Material', boxes() === bx);
  ok('realism note says what a browser cannot do', $('.pg[data-page="saved"]').textContent.includes('A browser cannot make a photo. Save a view and let ChatGPT do that step.'));
  { const w = $$('[data-look]').map((b) => b.getBoundingClientRect()); ok('realism is four small pictures of one width, each with its label under it (White, Flat, Material, Rich), the current one ringed', w.length === 4 && w.every((r) => Math.abs(r.width - w[0].width) < 1 && r.height >= r.width) && $$('[data-look]').every((b) => /look-[a-z]+\.jpg/.test(cs(b, '::before').backgroundImage) && Math.abs(parseFloat(cs(b, '::before').height) - parseFloat(cs(b, '::before').width)) < 1) && $$('[data-look]').map((b) => b.textContent).join() === 'White,Flat,Material,Rich' && /4px/.test(cs($('[data-look][aria-pressed="true"]'), '::before').boxShadow) && !$('#lookSl') && !document.querySelector('#panel .pg[data-page="menu"] input'), w.map((r) => Math.round(r.width)).join()); }
  stop(0); ok('look never changes geometry', before === JSON.stringify(measure(root)));
  for (const k of Object.keys(st.layers)) { const was = st.layers[k]; click('layer-' + k); ok('layer ' + k, st.layers[k] === !was && root.userData.layers[k].visible === !was && $(`[data-t="layer-${k}"]`).getAttribute('aria-checked') === String(!was) && (k === 'labels' || $('[data-val="show"]').textContent === (was ? '1 off' : 'All on')), $('[data-val="show"]').textContent); click('layer-' + k); }
  ok('Show: six switches in two columns, then Labels', $$('.pg[data-page="show"] .grid2 [role=switch]').length === 6 && $('.pg[data-page="show"] > [data-layer="labels"]') && $('[data-val="show"]').textContent === 'All on');
  for (const o of OPTIONS) for (const c of [...o.choices].reverse()) { click(`opt-${o.key}-${c.v}`); await wait(); ok(`option ${o.key}=${c.v}`, String(st.opts[o.key]) === String(c.v)); }
  ok('options back to defaults', JSON.stringify(st.opts) === JSON.stringify(DEFAULTS));
  { // the eight people (people.js, 10 Dec part 7a)
    const v0 = st.view, m0 = st.mode, P = crowd.people, shown = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; }, meshes = (p) => { const a = []; p.g.traverse((o) => { if (o.isMesh && o.layers.mask === 1) a.push(o); }); return a; };
    ok('people: eight figures in the yard, ids only, no names', P.length === 8 && P.every((p) => /^p[1-8]$/.test(p.spec.id) && !('name' in p.spec) && p.g.parent === crowd.inner && meshes(p).length > 5) && crowd.group.parent === scene, P.map((p) => p.spec.id).join());
    const row = $('.pg[data-page="show"] > [data-layer="people"]');
    ok('People switch: its own row in Show, after the six, before Labels, same switch as the rest, on by default', row && row.getAttribute('role') === 'switch' && row.className === $('[data-layer="labels"]').className && row.nextElementSibling === $('.pg[data-page="show"] > [data-layer="labels"]') && row.previousElementSibling === $('.pg[data-page="show"] .grid2') && row.getAttribute('aria-checked') === 'true' && st.layers.people === true && P.every((p) => meshes(p).every(shown)));
    click('layer-people'); ok('People off hides every figure (and its shadow)', st.layers.people === false && !crowd.group.visible && P.every((p) => meshes(p).every((m) => !shown(m))) && /hide=people/.test(viewLink()) && $('[data-val="show"]').textContent === '1 off');
    click('layer-people'); ok('People on again shows all eight', st.layers.people === true && crowd.group.visible && P.every((p) => meshes(p).every(shown)) && !/hide=people/.test(viewLink()));
    go('plan'); tick(); const inPlan = crowd.inner.visible; go('alfresco'); tick(); ok('people are left out of the Plan view only (it is the to-scale drawing); back in every other view', inPlan === false && crowd.inner.visible === true);
    renderer.info.autoReset = true; renderer.render(scene, camera); const tOn = renderer.info.render.triangles; click('layer-people'); renderer.render(scene, camera); const tOff = renderer.info.render.triangles; click('layer-people'); renderer.render(scene, camera);
    const extra = tOn - tOff; window.__peopleInfo = { tOn, tOff, extra, figures: Math.round(crowd.triangles()) }; console.log(`people triangles: ${tOn} on, ${tOff} off, ${extra} extra (figures ${Math.round(crowd.triangles())})`);
    ok('people add no more than 40,000 triangles to a frame (target about 25,000)', extra > 0 && extra <= 40000, `${tOn} on, ${tOff} off, ${extra} extra`);
    // 60 seconds of walking, fast-forwarded, sampled every 0.1s
    const solidRe = /^(glass|finger|fence|divideFence|privacyFence|house|garage|alf|sauna|cladding|post\d|batten\d|bowl$|recess|kitchen|granny|office|street|front|balcony|cradle)/, solids = crowd.solids.filter((q) => solidRe.test(q.o.name)), wet = crowd.col.filter((o) => /water/i.test(o.name)).map((o) => new THREE.Box3().setFromObject(o));
    const run = (sec) => { crowd.reset(); const out = []; for (let k = 0; k < sec * 10; k++) { crowd.step(0.1); out.push(P.map((p) => [Math.round(p.x), Math.round(p.y)])); } return out; };
    crowd.reset(); const inWall = [], inPool = [], dist = P.map(() => 0), prev = P.map((p) => [p.x, p.y, p.z]), seg = new THREE.Ray(), hitP = new THREE.Vector3(); let minGap = Infinity, maxPace = 0, faced = true;
    for (let k = 0; k < 600; k++) { crowd.step(0.1);
      P.forEach((p, i) => { const [x0, y0, z0] = prev[i], d = Math.hypot(p.x - x0, p.y - y0); dist[i] += d; maxPace = Math.max(maxPace, d / 0.1);
        for (const hz of [350, 900]) { const a = V(x0, y0, z0 + hz), b = V(p.x, p.y, p.z + hz); if (d > 0) seg.set(a, b.clone().sub(a).normalize());
          for (const q of solids) { if (q.box.containsPoint(b) || (d > 0 && seg.intersectBox(q.box, hitP) && hitP.distanceTo(a) <= a.distanceTo(b))) { inWall.push(`${p.spec.id} ${q.o.name} t=${(k / 10).toFixed(1)}`); break; } } }
        const g = crowd.ground(p.x, p.y, p.z); if (!g.ok || wet.some((w) => p.x * M >= w.min.x && p.x * M <= w.max.x && -p.y * M >= w.min.z && -p.y * M <= w.max.z)) inPool.push(`${p.spec.id} t=${(k / 10).toFixed(1)}`);
        if (p.state === 'walk' && p.s > 600) { const L = p.leg, f = Math.atan2(L.bx - L.ax, L.by - L.ay), e = Math.abs(((f - p.yaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (e > 0.6) faced = false; }
        prev[i] = [p.x, p.y, p.z]; });
      for (let i = 0; i < 8; i++) for (let j = i + 1; j < 8; j++) minGap = Math.min(minGap, Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y)); }
    ok('people: in 60s every one of the eight walks somewhere (more than 3m each)', dist.every((d) => d > 3000), dist.map((d) => (d / 1000).toFixed(1) + 'm').join(' '));
    ok('people: sampled every 0.1s for 60s, nobody inside or through a wall, fence, glass, screen or the sauna', inWall.length === 0, inWall.slice(0, 4).join('; '));
    ok('people: sampled every 0.1s for 60s, nobody in the pool or the water bowl, always on open ground', inPool.length === 0, inPool.slice(0, 4).join('; '));
    Object.assign(window.__peopleInfo, { minGap: Math.round(minGap), walked: dist.map((d) => Math.round(d)), maxPace: Math.round(maxPace), inWall: inWall.length, inPool: inPool.length }); ok('people: sampled every 0.1s for 60s, no two closer than 0.5m', minGap >= 500, `closest ${Math.round(minGap)}mm`);
    ok('people: walking pace never above 1.2m/s, and each faces the way it walks', maxPace <= 1201 && faced, `fastest ${(maxPace / 1000).toFixed(2)}m/s`);
    const r1 = JSON.stringify(run(10)), r2 = JSON.stringify(run(10)); ok('people: the same seed walks the same way twice', r1 === r2);
    { const ids = P.map((p) => p.spec.id).sort().join(); ok('people: exactly eight ids, p1 to p8, each once', ids === 'p1,p2,p3,p4,p5,p6,p7,p8', ids); }      // (10 Dec part 8a)
    { const l0 = st.look, c = new THREE.Color(), probe = () => { let chroma = 0, maps = 0, greyMaps = 0, pics = 0;      // the most colour on any corner of any figure (sRGB max - min), and whether picture-skinned parts use their grey picture
        crowd.inner.traverse((o) => { if (!o.isMesh || o.layers.mask !== 1) return; const C = o.geometry.attributes.color;
          if (C) for (let i = 0; i < C.count; i++) { c.setRGB(C.getX(i), C.getY(i), C.getZ(i)).convertLinearToSRGB(); chroma = Math.max(chroma, Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b)); }
          if (o.material.map) { maps++; if (o.material.userData.grey) { greyMaps++; const im = o.material.map.image, d = im.getContext('2d').getImageData(0, 0, im.width, im.height).data; for (let i = 0; i < d.length; i += 4 * 997) pics = Math.max(pics, Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2])); } } });
        return { chroma: +chroma.toFixed(3), maps, greyMaps, pics }; };
      const L = {}; for (const k of ['white', 'flat', 'material', 'rich']) { st.look = k; applyLook(); L[k] = probe(); } st.look = l0; applyLook();
      ok('people match the White look: in White every figure is grey, no colour on any part (the tattoo picture in greys too)', L.white.chroma < 0.01 && L.white.maps > 0 && L.white.greyMaps === L.white.maps && L.white.pics === 0, JSON.stringify(L.white));
      ok('people keep their colours in Flat, Material and Rich', ['flat', 'material', 'rich'].every((k) => L[k].chroma > 0.3 && L[k].greyMaps === 0), ['flat', 'material', 'rich'].map((k) => k + ' ' + L[k].chroma).join(', ')); }
    { let txt = ''; try { txt = await (await fetch(new URL('people.js', import.meta.url), { cache: 'no-store' })).text(); } catch (e) { txt = ''; }      // fingerprints only, so no name is written in this file either
      const fp = (w) => { let h = 0x811c9dc5; for (const ch of w) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h; }, BAN = new Set([453993002, 643980469, 3227798725, 745201202, 3390809405, 2283579883, 2568964399, 3934579694, 3880724150]);
      const hits = (txt.toLowerCase().match(/[a-z]+/g) || []).filter((w) => BAN.has(fp(w))).length; ok('people.js carries no family names', txt.length > 10000 && hits === 0, `${hits} found in ${txt.length} characters`); }
    crowd.reset(); crowd.run(12); if (v0) go(v0); else if (m0 !== st.mode) go('overview'); }
  open('stand'); click('lens-13'); ok('lens wide', st.lens === 13 && st.mode === 'walk'); const fw = persp.fov; click('lens-26'); ok('lens normal narrower than wide', st.lens === 26 && persp.fov < fw, `${fw.toFixed(1)} → ${persp.fov.toFixed(1)}`);
  { const f = frameRect(), hf = 2 * Math.atan(Math.tan(persp.fov * Math.PI / 360) * (f.w / stage.clientHeight)) * 180 / Math.PI, vf = 2 * Math.atan(Math.tan(persp.fov * Math.PI / 360) * (f.h / stage.clientHeight)) * 180 / Math.PI; const long = Math.max(hf, vf); ok('26mm lens: long side of frame sees 67.3°', Math.abs(long - 67.3) < 0.3, long.toFixed(2)); }
  if (innerWidth < 900) { open('stand'); go('alfresco'); await wait(60); camera.updateMatrixWorld(); const f = frameRect(), fr = $('#frame').getBoundingClientRect(), rc = canvas.getBoundingClientRect(), fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(persp.quaternion), c = persp.position.clone().addScaledVector(fwd, 5).project(camera), cx = rc.left + (c.x + 1) / 2 * rc.width, cy = rc.top + (1 - c.y) / 2 * rc.height;
    ok('phone: the standing frame sits in the middle of the whole screen', Math.abs(f.y + f.h / 2 - stage.clientHeight / 2) < 1 && Math.abs(fr.top - f.y) < 1 && Math.abs(fr.height - f.h) < 1 && $('#frame').style.display === 'block' && (!persp.view || !persp.view.enabled), `${Math.round(f.y)} to ${Math.round(f.y + f.h)} of ${stage.clientHeight}`);
    ok('phone: the lens centre is the frame centre', Math.abs(cx - (f.x + f.w / 2)) < 1 && Math.abs(cy - (f.y + f.h / 2)) < 1, `${cx.toFixed(1)},${cy.toFixed(1)} vs ${(f.x + f.w / 2).toFixed(1)},${(f.y + f.h / 2).toFixed(1)}`);
    pick(f.x + f.w / 2, f.y + f.h / 2); ok('phone: a tap in the frame centre looks straight ahead', ray.ray.direction.angleTo(fwd) < 0.002, ray.ray.direction.angleTo(fwd).toFixed(4));
    { const e = persp.position.clone().addScaledVector(fwd, 5).add(new THREE.Vector3(0, 1, 0).applyQuaternion(persp.quaternion).multiplyScalar(5 * Math.tan(persp.fov * Math.PI / 360) * f.h / stage.clientHeight)).project(camera), ey = rc.top + (1 - e.y) / 2 * rc.height; ok('phone: the lens angle fills the frame, top edge to top edge', Math.abs(ey - f.y) < 1, `${ey.toFixed(1)} vs ${f.y.toFixed(1)}`); }
    const big = renderBig(1200); camera.updateMatrixWorld(); const c2 = persp.position.clone().addScaledVector(fwd, 5).project(camera); ok('phone: the saved picture is the frame and nothing else', Math.abs(big.width / big.height - f.w / f.h) < 0.01 && Math.max(big.width, big.height) === 1200 && Math.abs((rc.left + (c2.x + 1) / 2 * rc.width) - cx) < 0.5, `${big.width}×${big.height}`);
    ok('phone photo frame is shown and named while Stand settings is open', $('#frame').style.display === 'block' && getComputedStyle($('#frame'), '::after').content.includes('Phone photo frame') && parseFloat(getComputedStyle($('#frame'), '::after').fontSize) >= 14);
    click('menu'); await wait(40); const all = renderBig(1000); ok('no side bands with the panel shut; the saved picture is the whole screen', $('#panel').hidden && $('#frame').style.display === 'none' && Math.abs(all.width / all.height - stage.clientWidth / stage.clientHeight) < 0.01, `${$('#frame').style.display} ${all.width}×${all.height}`); open('stand'); await wait(40);
    go('overview'); ok('turn-around view has no shifted centre', !persp.view || !persp.view.enabled); go('alfresco'); click('lens-26'); }
  $('#eye').value = 1500; $('#eye').dispatchEvent(new Event('input')); ok('eye height', Math.abs(persp.position.y - (st.pos[2] + 1500) * M) < 1e-6); $('#eye').value = 1600; $('#eye').dispatchEvent(new Event('input'));
  ok('eye height is 1.6m above the surface', Math.abs(persp.position.y * 1000 - (st.pos[2] + 1600)) < 0.01);
  const p0 = [...st.pos]; click('n-f'); ok('nudge forward 100', Math.abs(Math.hypot(st.pos[0] - p0[0], st.pos[1] - p0[1]) - 100) < 0.01); click('n-b'); click('n-l'); click('n-r'); ok('nudges return', Math.hypot(st.pos[0] - p0[0], st.pos[1] - p0[1]) < 0.01);
  { const c = document.createElement('canvas'); c.width = 800; c.height = 600; c.getContext('2d').fillRect(0, 0, 800, 600); const im = $('#photo'); await new Promise((r) => { im.onload = r; im.src = c.toDataURL(); }); st.photo = { w: 800, h: 600 }; $('#dropPhoto').disabled = false; applyLens();
    ok('photo overlay shows', im.style.display === 'block' && Math.abs(im.getBoundingClientRect().width / im.getBoundingClientRect().height - 4 / 3) < 0.01);
    ok('photo overlay sits on the frame', Math.abs(im.getBoundingClientRect().top - frameRect().y) < 1 && Math.abs(im.getBoundingClientRect().left - frameRect().x) < 1);
    $('#mix').value = 30; $('#mix').dispatchEvent(new Event('input')); ok('photo strength', im.style.opacity === '0.3'); click('photo-inc'); ok('include photo toggle', st.incPhoto === true && $('#incPhoto').getAttribute('aria-checked') === 'true'); click('photo-inc');
    const big = renderBig(2000); ok('saved view matches the photo shape', Math.abs(big.width / big.height - 4 / 3) < 0.01, `${big.width}×${big.height}`); click('photo-drop'); ok('photo removed', st.photo === null && im.style.display === 'none'); }
  // modes: Stand here and Tape measure shut the panel, and the Menu button says which one is on
  go('overview'); await wait(60); open('menu'); click('stand-mode'); await wait();
  ok('Stand here on: the panel shuts and the button reads Standing', st.stand === true && st.tape === false && $('#panel').hidden && $('#menuLabel').textContent === 'Standing' && $('#standSw').getAttribute('aria-checked') === 'true');
  { const [sx, sy] = scr(9000, 16000, 150), h0 = pick(sx, sy); tapAt(sx, sy); await wait();
    ok('Standing: a tap on the deck stands there, 1.6m up, and opens no card', h0 && st.mode === 'walk' && st.pos && Math.hypot(st.pos[0] - h0.point.x / M, st.pos[1] + h0.point.z / M) < 1 && Math.abs(persp.position.y * 1000 - (st.pos[2] + 1600)) < 0.01 && $('#card').hidden && !$$('#chips [aria-current="true"]').length, h0 ? h0.object.name : 'no hit'); }
  click('menu'); await wait(); ok('Standing: the button reopens the panel (now reading Close) and switches the mode off', st.stand === false && !$('#panel').hidden && page === 'menu' && $('#menuLabel').textContent === 'Close' && $('#standSw').getAttribute('aria-checked') === 'false');
  go('overview'); await wait(60); click('tape'); await wait(); ok('tape on', st.tape === true);
  ok('Tape measure on: the panel shuts and the button reads Measuring', st.tape && !st.stand && $('#panel').hidden && $('#menuLabel').textContent === 'Measuring' && $('#tape').getAttribute('aria-checked') === 'true');
  { const a = root.getObjectByName('stepper1'), pa = V(1690, G.steppers[0], 30), pb = V(2910, G.steppers[0], 30); tapeTap({ point: pa, object: a }); tapeTap({ point: pb, object: a }); ok('tape reads 1,220 across a stepper, as the title of its card', $('#card h2').textContent === '1,220mm' && $('#card').dataset.kind === 'tape' && !$('#card').hidden, $('#card').textContent);
    ok('tape result is printed once: the card title, not the toast or its own row', $$('#tapeList dd').length === 1 && $('#tapeList dd').textContent === 'Across the ground 1,220mm, up or down 0mm' && !/\dmm/.test($('#toast').textContent), $('#tapeList').textContent);
    await wait(60); tick(); const sp = tapeGroup.children.filter((o) => o.isSprite), u = 2 * Math.tan(persp.fov * Math.PI / 360) / stage.clientHeight; ok('tape markers are small: 12px rings, 20px numbers', sp.length === 3 && !tapeGroup.children.some((o) => o.isMesh) && sp.every((o) => o.userData.px <= 20 && Math.abs(o.scale.x / u - o.userData.px) < 0.5), sp.map((o) => (o.scale.x / u).toFixed(1)).join(',')); }
  { const rc = canvas.getBoundingClientRect(), pl = G.pool, at = (x, y, z, dx = 4, dy = 3) => { camera.updateMatrixWorld(); const v = V(x, y, z).project(camera); return tapeAt(rc.left + (v.x + 1) / 2 * rc.width + dx, rc.top + (1 - v.y) / 2 * rc.height + dy); };
    ok('one measure kept so far', st.measures.length === 1);
    go('plan'); ortho.zoom *= 8; planCtl.target.copy(V(pl.x1 - 300, (pl.y0 + pl.y1) / 2, 0)); ortho.position.copy(V(pl.x1 - 300, (pl.y0 + pl.y1) / 2, 90000)); ortho.updateProjectionMatrix(); planCtl.update(); await wait(60);
    const h1 = at(pl.x1 - 300, pl.y0, -100, -1, -2), h2 = at(pl.x1 - 300, pl.y1, -100, -1, 2), m1 = st.measures[st.measures.length - 1]; ok('tape snaps to the pool ends: length 10,976', h1 && h2 && Math.abs(m1.d - 10976) <= 1 && Math.abs(m1.flat - 10976) <= 1 && m1.up <= 1, JSON.stringify([m1.d, m1.flat, m1.up]));
    setMode('orbit'); persp.rotation.order = 'XYZ'; persp.position.copy(V(pl.x1 - 2600, pl.y0 - 1800, 2400)); orbit.target.copy(V(pl.x1, pl.y0 + 150, 0)); orbit.update(); await wait(60);
    const h3 = at(pl.x1, pl.y0, 150), h4 = at(pl.x1, pl.y0 + 300, 0, -3, 4), m2 = st.measures[st.measures.length - 1]; ok('tape snaps deck top to pool beam: step 150', h3 && h4 && Math.abs(m2.up - 150) <= 1 && Math.abs(m2.flat - 300) <= 1, JSON.stringify([m2.d, m2.flat, m2.up]));
    at(pl.x1 - 1500, pl.y0 + 1500, -100); const e = st.tapePts[0], onEdge = e && bbOf('poolWater'); st.tapePts = []; tapeGroup.remove(tapeGroup.children[tapeGroup.children.length - 1]); drawTape();
    ok('several measures kept, each on the card with its number, newest first', st.measures.length === 3 && $('#tapeList').querySelectorAll('[data-t^="measure-"]').length === 3 && $$('#tapeList dt').map((d) => d.textContent).join() === '3,2,1', `${st.measures.length} / ${$('#tapeList').textContent}`);
    ok('measure list shows total, flat and height', /^10,976mm\. Across the ground 10,976mm, up or down 0mm$/.test($('[data-t="measure-2"]').textContent), $('[data-t="measure-2"]').textContent);
    await wait(40); { const cr = $('#card').getBoundingClientRect(), x = $('#closeCard').getBoundingClientRect(), cl = $('#tapeClear').getBoundingClientRect(); ok('measure card sits above the chip row, under the header mark, with 44pt Close and Clear inside it', cr.bottom <= bar().top + 1 && cr.top >= hd.bottom && x.width >= 44 && x.height >= 44 && cl.height >= 44 && cl.width >= 44 && inside(x, cr) && inside(cl, cr) && !(x.left < cl.right && cl.left < x.right && x.top < cl.bottom && cl.top < x.bottom), `${Math.round(cr.top)} to ${Math.round(cr.bottom)}; clear ${Math.round(cl.width)}×${Math.round(cl.height)}`); }
    click('card-close'); ok('closing the measure card keeps the measures', $('#card').hidden && st.measures.length === 3); click('menu'); click('tape'); ok('Tape measure on again shows the kept measures', st.tape && $('#panel').hidden && !$('#card').hidden && $('#card').dataset.kind === 'tape' && $$('#tapeList dd').length === 3); }
  click('tape-clear'); ok('Clear clears every measure', st.measures.length === 0 && st.tapePts.length === 0 && tapeGroup.children.length === 0 && $('#card').hidden);
  click('menu'); ok('tape off', st.tape === false); ok('Measuring: the button reopens the panel (now reading Close) and switches the mode off', !$('#panel').hidden && page === 'menu' && $('#menuLabel').textContent === 'Close' && $('#tape').getAttribute('aria-checked') === 'false');
  go('overview'); await wait(60); { const [sx, sy] = scr(7800, 9000, -100); tapAt(sx, sy); ok('tapping the picture shuts the panel and opens nothing', $('#panel').hidden && $('#card').hidden);
    const h = pick(sx, sy); ok('tap finds the pool', h && h.object.userData.info && /pool/i.test(h.object.userData.info.name), h ? h.object.name : 'none');
    tapAt(sx, sy); await wait(40); const c = $('#card'), cr = c.getBoundingClientRect(), h2 = cs($('#card h2')), x = $('#closeCard').getBoundingClientRect();
    ok('tap card opens on a tap: above the chip row, under the header mark, 366 wide at most', !c.hidden && c.dataset.kind === 'info' && cr.bottom <= bar().top + 1 && bar().top - cr.bottom <= 12 && cr.top >= hd.bottom && cr.left >= 0 && cr.right <= innerWidth && cr.width <= 366.5, `${Math.round(cr.left)},${Math.round(cr.top)} to ${Math.round(cr.right)},${Math.round(cr.bottom)}`);
    ok('info card shows name, status, sizes', /Measured/.test(c.textContent) && /4,430/.test(c.textContent));
    ok('tap card: one title leads (22px, 500, -0.03em), then 14px facts with grey labels', $$('#card h2').length === 1 && h2.fontSize === '22px' && h2.fontWeight === '500' && Math.abs(parseFloat(h2.letterSpacing) + 0.66) < 0.01 && [...c.querySelectorAll('dt, dd, p')].every((e) => cs(e).fontSize === '14px' && cs(e).fontWeight === '400') && cs($('#card dt')).color === cs($('#card .x')).color && cs($('#card dt')).color !== cs($('#card dd')).color, `${h2.fontSize} ${h2.fontWeight} ${h2.letterSpacing}`);
    ok('tap card close target is 44 by 44, inside the card', x.width >= 44 && x.height >= 44 && inside(x, cr), `${x.width}×${x.height}`);
    ok('tap card shows the level with the facts, after status and brief section', /^Top [\d,]+mm (above|below) the pool beam/.test($('#card [data-level]').textContent) && $$('#card dt').map((d) => d.textContent).join() === 'Status,Brief,Level,Sizes', $('#card dl').textContent);
    ok('the pool card shows every row without scrolling', $('#card .cb').scrollHeight <= $('#card .cb').clientHeight + 1 && $$('#card dd div').length === 6 && !c.classList.contains('more'), `${$('#card .cb').scrollHeight} in ${$('#card .cb').clientHeight}`);
    click('menu'); ok('opening the menu puts the card away', c.hidden && !$('#panel').hidden); click('menu'); tapAt(sx, sy); click('card-close'); ok('card closes', c.hidden);
    showCard({ object: root.getObjectByName('deck'), point: V(9000, 16000, 150) }); ok('deck level 150 above the pool beam, not a placeholder', /^Top 150mm above the pool beam$/.test($('#card [data-level]').textContent), $('#card [data-level]').textContent);
    showCard({ object: root.getObjectByName('travIn'), point: V(5000, 6000, 30) }); ok('travertine level is marked placeholder', /^Top 30mm above the pool beam \(placeholder/.test($('#card [data-level]').textContent), $('#card [data-level]').textContent);
    for (const n of ['hardstand', 'deck', 'cladding']) { showCard({ object: root.getObjectByName(n), point: V(0, 0, 0), face: { normal: { y: 1 } } }); await wait(40); const cb = $('#card .cb').getBoundingClientRect(), k = $('#card').getBoundingClientRect(), cut = [...$('#card .cb').querySelectorAll('[data-ln]')].filter((b) => { const r = b.getBoundingClientRect(); return r.bottom > cb.bottom + 1 && cb.bottom - r.top > 13; });
      ok('tap card never slices a line: ' + n, !cut.length && $$('#card [data-ln]').length >= 4 && k.top >= hd.bottom && k.bottom <= bar().top + 1 && cb.bottom <= k.bottom, cut.map((b) => b.textContent.slice(0, 30)).join(' | ')); }
    showCard({ object: root.getObjectByName('lid'), point: V(0, 0, 0) }); ok('tap card sizes carry mm, joined', $('#card').textContent.includes('5,010mm × 276mm') && $('#card').textContent.includes('500mm back') && !/\d mm/.test($('#card').textContent), $('#card').textContent.slice(0, 200));
    ok('mm is not added to other units', withMm('About 40 m deep, 67m², 1,800, steps 900 toward, 967.5 centre') === 'About 40 m deep, 67m², 1,800mm, steps 900mm toward, 967.5mm centre', withMm('About 40 m deep, 67m², 1,800, steps 900 toward, 967.5 centre')); hideCard(); }
  { navigator.share = undefined; const n0 = st.saved.length, d0 = delivered; open('menu'); click('save'); const said = $('#toast').textContent === 'Saving…' && $('#toast').style.display === 'block'; await wait(400); ok('Save this view answers at once with "Saving…"', said, $('#toast').textContent);
    { const c = $('#card'), cr = c.getBoundingClientRect(), b = $('#savedCopy'), x = $('#closeCard').getBoundingClientRect(), ps = [...c.querySelectorAll('.cb p')];
      ok('after the save the Saved card shows above the chip row: a title, two 14px lines, one quiet button, a 44pt close', !c.hidden && c.dataset.kind === 'saved' && $('#card h2').textContent === 'Saved' && ps.length === 2 && ps.every((p) => cs(p).fontSize === '14px') && /standing/.test(ps[0].textContent) && /ChatGPT/.test(ps[1].textContent) && /White/.test(ps[1].textContent) && !!b && b.textContent === 'Copy ChatGPT prompt' && cs(b).backgroundColor === 'rgba(0, 0, 0, 0)' && b.getBoundingClientRect().height >= 44 && x.width >= 44 && x.height >= 44 && cr.bottom <= bar().top + 1 && cr.top >= hd.bottom && $('#toast').style.display === 'none', `${c.dataset.kind} ${Math.round(cr.top)} to ${Math.round(cr.bottom)}, bar ${Math.round(bar().top)}`);
      if (b) { b.click(); await wait(400); ok('the card button copies the ChatGPT prompt, then reads Copied', b.textContent === 'Copied', b.textContent); } }
    const px = st.saved.length ? st.saved[st.saved.length - 1].px.split(' × ').map(Number) : [0];
    ok('Save this view is a row on the first page; it saves and shuts the panel', st.saved.length === n0 + 1 && $('#panel').hidden && !!$('.pg[data-page="menu"] #save')); ok('save view makes a high-resolution picture', Math.max(...px) >= 3000, px.join('×')); ok('save view delivers a file', delivered > d0);
    open('saved'); await wait(); ok('saved views: the count on its row, Save again and Save as sheet on each', $('[data-val="saved"]').textContent === String(st.saved.length) && $$('[data-t="save-again"]').length === st.saved.length && $$('[data-t="saved-sheet"]').length === st.saved.length, $('[data-val="saved"]').textContent);
    const d1 = delivered; click('save-again'); ok('Save again delivers the same file', delivered > d1);
    ok('saved view has a Copy ChatGPT prompt button', !!$('.pg[data-page="share"] [data-t="copy-prompt"]')); click('copy-prompt'); await wait(400); ok('Copy ChatGPT prompt says "Prompt copied"', $('#toast').textContent === 'Prompt copied' && $('#toast').style.display === 'block' && $('#toast').getBoundingClientRect().bottom <= $('#panel').getBoundingClientRect().top && $('#toast').getBoundingClientRect().top >= 0, $('#toast').textContent);
    ok('prompt text exact', CHATGPT_PROMPT === 'Make this photorealistic. Do not move, resize, add or remove anything. Keep every edge, proportion and position exactly as shown. Only add realistic materials, lighting, planting texture and sky.' && $('#savedList').textContent.includes(CHATGPT_PROMPT)); }
  { navigator.share = undefined; const d0 = delivered; open('share'); go('overview'); await wait(60); const el = click('sheet'); await wait(); const s = makeSheet(), kinds = new Set(s.rows.map((r) => r.status));
    ok('save as sheet delivers a file', delivered > d0 && el && el.getBoundingClientRect().height >= 44); ok('sheet made: 3,508 wide with rows', s.canvas.width >= 3000 && s.canvas.height === 2480 && s.rows.length > 0, `${s.canvas.width}×${s.canvas.height}, ${s.rows.length} rows`);
    ok('every sheet tag sits on its own feature', s.rows.every(seen)); ok('sheet rows carry sizes, status and brief section', s.rows.every((r) => r.status && r.sec && r.sizes.length) && kinds.size > 1, [...kinds].join(','));
    ok('every sheet size equals the built shape', s.rows.every((r) => r.sizes.every((z) => z.printed.length === z.measured.length && z.printed.every((n, i) => z.measured[i] === null || Math.abs(n - z.measured[i]) <= 0.5))), JSON.stringify(s.rows.flatMap((r) => r.sizes).filter((z) => z.printed.some((n, i) => z.measured[i] !== null && !(Math.abs(n - z.measured[i]) <= 0.5))).map((z) => [z.text, z.measured])).slice(0, 300));
    { const all = () => { const F = new Map(), m = measure(root), bad = []; root.traverse((o) => { if (o.userData.info) F.set(fid(o.userData.info), o.userData.info); });
        for (const [id, i] of F) for (const [di, keys] of SIZES[id] || []) { const ks = typeof keys === 'function' ? keys(st.opts) : keys, pr = nums(i.dims[di] || ''); if (pr.length !== ks.length || pr.some((n, k) => ks[k] !== null && !(Math.abs(n - (typeof ks[k] === 'function' ? ks[k](m) : m[ks[k]])) <= 0.5))) bad.push(id + ': ' + i.dims[di]); }
        return { bad, lost: Object.keys(SIZES).filter((k) => !F.has(k)) }; };
      const a = all(); ok('sheet size list matches the model', !a.lost.length, a.lost.join('; ')); ok('every size any sheet can print equals the built shape', !a.bad.length, a.bad.join('; '));
      st.opts = { ...DEFAULTS, sauna: 'tech', fence: 1100, surround: 1880, innerBed: 400, bowl: 1200, paving: 6309, screenEnd: 17248, boards: 3000, posts: 1200 }; rebuild(); const b = all(); st.opts = { ...DEFAULTS }; rebuild(); ok('and with every option switched', !b.bad.length, b.bad.join('; ')); }
    { const px = s.canvas.getContext('2d').getImageData(8, 8, 1, 1).data; ok('sheet is white paper', px[0] === 255 && px[1] === 255 && px[2] === 255); }
    ok('sheet text is 28px or more on the 3,508 sheet; the name is about 56px', SH.f >= 28 && SH.lh >= SH.f && SH.name >= 54 && SH.name <= 58);
    go('plan'); await wait(60); const p = makeSheet(), k = p.plan.ph / ((ortho.top - ortho.bottom) / ortho.zoom * 1000 * viewRect().h / stage.clientHeight), a = V(G.pool.x0, 9000, 0).project(camera), b = V(G.pool.x1, 9000, 0).project(camera), wpx = Math.abs(b.x - a.x) / 2 * p.plan.pw;
    ok('plan sheet has a scale bar true to the drawing', p.plan.bar && Math.abs(p.plan.bar.px - p.plan.bar.mm * k) < 0.01 && Math.abs(wpx / k - 4430) < 2, `${p.plan.bar && p.plan.bar.mm}mm = ${p.plan.bar && p.plan.bar.px.toFixed(1)}px; pool ${Math.round(wpx / k)}`);
    ok('plan sheet keeps the labels layer as it was', st.layers.labels === false && root.userData.layers.labels.visible === false);
    click('save'); await wait(400); open('saved'); await wait(); ok('saved view row has Save as sheet and uses the stop name', !!document.querySelector('[data-t="saved-sheet"]') && /Plan, White model$/.test(st.saved[st.saved.length - 1].name) && /white-model\.png$/.test(st.saved[st.saved.length - 1].file.name), st.saved[st.saved.length - 1].name);
    { const els = [...$('#savedList').querySelectorAll('button')], rs = els.map((x) => x.getBoundingClientRect()); let bad = rs.some((r) => r.height < 44 || r.width < 44 || r.right > innerWidth); for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) { const a = rs[i], b = rs[j]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) bad = true; } ok('saved view buttons fit and do not overlap', !bad, rs.map((r) => [r.left, r.top, r.width, r.height].map(Math.round).join(',')).join(' ')); }
    { const whole = () => { const P = $('#panel'), bot = P.getBoundingClientRect().bottom, bk = $('.pg.on [data-back]'), top = bk ? bk.getBoundingClientRect().bottom : P.getBoundingClientRect().top, cut = [], nm = (e) => e.dataset.t || e.textContent.trim().slice(0, 18);      // every row or line of text that the panel's top or bottom edge runs through
        for (const e of $('.pg.on').querySelectorAll('.row, .opt, .pad, .saved, .sl, summary')) { if (!e.offsetParent || e.matches('[data-back]') || (e.matches('.opt') && e.querySelector('.row'))) continue; const sg = e.matches('.opt') && e.querySelector(':scope > .seg'), r = sg ? { top: e.getBoundingClientRect().top, bottom: sg.getBoundingClientRect().bottom } : e.getBoundingClientRect(); if (r.top < top - 1.5 && r.bottom > top + 1.5) cut.push('top: ' + nm(e)); if (r.top < bot - 1.5 && r.bottom > bot + 1.5) cut.push('bottom: ' + nm(e)); }
        for (const e of $('.pg.on').querySelectorAll('.note, .nd, details > p, .opt > .sub')) { if (!e.offsetParent) continue; const rg = document.createRange(); rg.selectNodeContents(e); for (const l of rg.getClientRects()) { if (l.height < 4) continue; if (l.top < top - 4.5 && l.bottom > top + 4.5) cut.push('top line: ' + nm(e)); if (l.top < bot - 4.5 && l.bottom > bot + 4.5) cut.push('bottom line: ' + nm(e)); } }
        return cut; };
      for (const k of ['options', 'saved', 'notdrawn']) { open(k); await wait(200); const P = $('#panel'), a = whole(), tall = P.scrollHeight > P.clientHeight + 1; P.scrollTop = 150; P.dispatchEvent(new Event('scroll')); await wait(300); const b = whole(), mid = P.scrollTop; P.scrollTop = P.scrollHeight; P.dispatchEvent(new Event('scroll')); await wait(300); const c = whole(), last = $('.pg.on').getBoundingClientRect().bottom - P.getBoundingClientRect().bottom;
        ok(`page ${k}: the panel shows whole rows only: at rest, scrolled part way, and at the end (a page that fits the taller panel whole needs no scroll)`, (tall ? mid > 0 : P.scrollHeight <= P.clientHeight + 1) && !a.length && !b.length && !c.length && last <= 1 && P.getBoundingClientRect().height <= CAP(), [...a, ...b, ...c].slice(0, 4).join(' | ') + ` (${Math.round(P.getBoundingClientRect().height)} tall, scrolled ${mid}, tall ${tall}, end ${last.toFixed(1)}, ${P.scrollTop}/${P.scrollHeight}/${P.clientHeight})`); }
      open('saved'); await wait(); }
    { const d2 = delivered; click('saved-sheet'); await wait(); ok('Save as sheet on a saved view delivers a sheet', delivered > d2); }
    ok('sheet note tells which picture goes to ChatGPT', $('.pg[data-page="share"]').textContent.includes('Send ChatGPT the clean picture, not the sheet') && /numbered list of sizes/.test($('#sheetBtn').textContent)); }
  if (innerWidth < 900) { click('menu'); go('overview'); stop(2); await wait(60); camera.updateMatrixWorld(); const big = renderBig(3072), R = viewRect(), v = V(G.pool.x0 + 2215, 8848, 0).project(camera), fy = (1 - v.y) / 2, fx = (v.x + 1) / 2;
    ok('phone: a saved picture is the whole screen, 3,000px or more', $('#panel').hidden && R.x === 0 && R.y === 0 && R.w === innerWidth && R.h === innerHeight && Math.abs(big.width / big.height - innerWidth / innerHeight) < 0.01 && Math.max(big.width, big.height) >= 3000, `${big.width}×${big.height}`);
    ok('phone: the pool sits in the middle of the saved Overview', fy > 0.2 && fy < 0.8 && fx > 0.2 && fx < 0.8, `${fx.toFixed(2)}, ${fy.toFixed(2)}`);
    { const c = big.getContext('2d'), w = big.width, h = big.height, px = c.getImageData(Math.round(fx * w), Math.round(fy * h), 1, 1).data; ok('phone: and the saved pixels there are pool, not blank ground', px[2] > px[0] + 15, [...px].join(',')); }
    go('plan'); await wait(60); camera.updateMatrixWorld(); const pb = renderBig(1500), v2 = V(G.pool.x0 + 2215, 8848, 0).project(camera), py = (1 - v2.y) / 2; ok('phone: the saved Plan is the whole screen too, pool in the middle', Math.abs(pb.width / pb.height - innerWidth / innerHeight) < 0.01 && py > 0.2 && py < 0.8 && (!ortho.view || !ortho.view.enabled), `${py.toFixed(2)}`); go('overview'); stop(0); }
  { const near = (a, b) => a.distanceTo(b) < 0.001, cam = () => ({ p: camera.position.clone(), t: orbit.target.clone(), q: camera.quaternion.clone(), z: ortho.zoom, f: persp.fov });
    go('overview'); persp.position.add(V(1234.5, -876.5, 432.1)); orbit.target.add(V(321, 654, 0)); orbit.update(); click('opt-fence-1100'); click('layer-sauna'); click('layer-labels'); stop(1); await wait();
    const c1 = cam(), l1 = click('copy-link') && st.link; go('plan'); stop(3); click('opt-fence-970'); click('layer-sauna'); click('layer-labels'); applyLink(l1); const c2 = cam(); await wait(400); ok('Copy link says "Link copied"', $('#toast').textContent === 'Link copied' && $('#toast').style.display === 'block', $('#toast').textContent);
    ok('copy link round trip: turn-around view', st.mode === 'orbit' && near(c1.p, c2.p) && near(c1.t, c2.t), l1); ok('copy link round trip: stop, options, layers', st.look === 'flat' && st.opts.fence === 1100 && st.layers.sauna === false && st.layers.labels === true && root.getObjectByName('glassMain') && Math.abs(measure(root)['fence.offset'] - 1100) < 0.5 && $('[data-t="opt-fence-1100"]').getAttribute('aria-pressed') === 'true');
    click('opt-fence-970'); click('layer-sauna'); click('layer-labels'); stop(0);
    go('alfresco'); st.yaw += 0.31; st.pitch -= 0.12; walkCam(); st.lens = 31; st.eye = 1540; persp.position.copy(V(st.pos[0], st.pos[1], st.pos[2] + st.eye)); applyLens(); camera.updateMatrixWorld(); const w1 = cam(), l2 = viewLink(); go('overview'); applyLink(l2); camera.updateMatrixWorld(); const w2 = cam();
    ok('copy link round trip: standing view', st.mode === 'walk' && near(w1.p, w2.p) && w1.q.angleTo(w2.q) < 1e-5 && Math.abs(w1.f - w2.f) < 1e-6 && st.lens === 31 && st.eye === 1540, l2);
    go('plan'); ortho.zoom = 2.345; ortho.updateProjectionMatrix(); planCtl.target.add(V(1500, -2500, 0)); ortho.position.add(V(1500, -2500, 0)); planCtl.update(); const p1 = cam(), l3 = viewLink(); go('overview'); applyLink(l3); const p2 = cam();
    ok('copy link round trip: plan', st.mode === 'plan' && near(p1.p, p2.p) && Math.abs(p1.z - p2.z) < 1e-4, l3);
    ok('link carries camera, stop, options and layers', /[?&]at=o,/.test(l1) && /look=flat/.test(l1) && /opt=fence:1100/.test(l1) && /hide=sauna/.test(l1) && /labels=1/.test(l1) && /at=w,/.test(l2) && /at=p,/.test(l3));
    st.eye = 1600; $('#eye').value = 1600; $('#eyeOut').textContent = '1,600mm'; go('overview'); await wait(60);
    st.names = true; notes(); const t = nameTags(), big = renderBig(1200); ok('names switch labels the main parts', t.length >= 8 && ['Pool', 'Sauna', 'Lawn', 'Rear deck 3,200', 'Screen 2,940 high'].every((n) => t.some((x) => x.text === n)) && noteGroup.children.length > 0, t.map((x) => x.text).join(' | '));
    st.names = false; notes(); ok('names off by default', nameTags().length > 0 && noteGroup.children.length === 0 && !qs.get('names')); }
  ok('sun is locked at start', st.sun === null && !$('#sunLocked').hidden && $('[data-val="sun"]').textContent === 'Locked'); open('sun'); click('sun-unlock'); ok('sun unlocks only by his own compass', st.sun && !$('#sunOpen').hidden && $('[data-val="sun"]').textContent === 'Set'); await wait(); ok('option choices carry units', $('[data-t="opt-fence-970"]').textContent === '970mm' && $('[data-t="opt-boards-2700"] .n').textContent === '2,700mm from 300mm up' && $('[data-t="opt-boards-2700"] .sub').textContent === 'Current planning intention' && $('[data-t="opt-sauna-adv"]').textContent === 'Advertised');
  ok('compass picker is 44 tall', $('#bearing').getBoundingClientRect().height >= 43.5, `${$('#bearing').getBoundingClientRect().height}`);
  { go('plan'); closePanel(); click('layer-labels'); await wait(60); tick(); const L = root.userData.layers.labels.children.filter((g) => g.userData.label), px = (g) => { const d = g.userData.label, a = d.text.position.clone().project(camera), b = d.text.position.clone().add(new THREE.Vector3(0, 0, -d.em * d.text.scale.x)).project(camera); return Math.abs(a.y - b.y) / 2 * canvas.getBoundingClientRect().height; };
    const apart = () => { const R = L.filter((g) => g.visible).map((g) => g.userData.label.rect), ch = [document.querySelector('header'), $('#bar'), $('#panel'), $('#card')].filter((e) => !e.hidden).map((e) => { const q = e.getBoundingClientRect(); return [q.left, q.top, q.right, q.bottom]; }), x = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3]; let bad = 0; R.forEach((a, i) => { if (ch.some((c) => x(a, c))) bad++; R.forEach((b, j) => { if (j > i && x(a, b)) bad++; }); }); return bad; };
    ok('plan: no label touches another label, the header mark, the view chips or the Menu button', apart() === 0, `${apart()} touching`);
    const on = L.filter((g) => g.visible), n0 = on.length; ok('labels on screen are 14px or more', n0 > 0 && n0 < L.length && on.every((g) => px(g) >= 13.9), `${n0} of ${L.length} shown, smallest ${Math.min(...on.map(px)).toFixed(1)}px`);
    open('menu'); await wait(60); tick(); ok('plan: with the panel open, no label sits under it', apart() === 0 && !$('#panel').hidden, `${apart()} touching`); closePanel();
    ortho.zoom *= 5; { const q = on[0].userData.label.text.position; planCtl.target.set(q.x, 0, q.z); ortho.position.set(q.x, 90, q.z); planCtl.update(); } ortho.updateProjectionMatrix(); await wait(60); tick(); const on2 = L.filter((g) => g.visible); ok('zoomed in: still no label touching', apart() === 0, `${apart()} touching`); ok('zooming in keeps labels 14px or more', on2.length > 0 && on2.every((g) => px(g) >= 13.9), `${on2.length} of ${L.length}`);
    go('overview'); await wait(60); tick(); const ov = L.filter((g) => g.visible); ok('overview: main labels show at 14px or more, none touching', ov.length >= 3 && ov.every((g) => g.userData.label.px >= 13.9) && apart() === 0, `${ov.length} shown, ${apart()} touching`); click('layer-labels'); }
  ok('no line of the Options page can start or end with a bare dot', !/[·]/.test($('#optList').textContent) && cs($('#optList .sub')).display === 'block'); ok('Options row counts the options', $('[data-val="options"]').textContent === String(OPTIONS.length) && $$('#optList .opt').length === OPTIONS.length);
  { const s = solar(12, 15.5); ok('Perth sun, Dec 3:30pm: about 44° up, due west', Math.abs(s.alt - 44) < 3 && Math.abs(s.az - 269) < 4, `${s.alt.toFixed(1)}°, ${s.az.toFixed(1)}°`); const n = solar(6, 12.3); ok('Perth sun, June noon: about 35° up, north', Math.abs(n.alt - 34.6) < 2 && (n.az < 8 || n.az > 352), `${n.alt.toFixed(1)}°, ${n.az.toFixed(1)}°`); }
  click('sun-lock'); ok('Lock again locks the sun', st.sun === null && !$('#sunLocked').hidden && $('#sunOpen').hidden); click('sun-unlock');
  open('numbers'); { const d0 = delivered; click('csv'); const n = csv(); ok('numbers download', delivered >= d0 + 2 && n > REGISTER.length); click('print'); ok('Print the numbers fills the print page and prints', printed === 1 && $('#print').querySelectorAll('tr').length >= REGISTER.length + MODEL_ONLY.length + QUESTIONS.length); fillPrint(); ok('printable version has every row', $('#print').querySelectorAll('tr').length >= REGISTER.length + MODEL_ONLY.length + QUESTIONS.length); }
  ok('page name comes from the one constant, in capitals everywhere; the header shows the cut-out mark alone', $('header h1').textContent === NAME && $('#print .pn').textContent === NAME && !$('#hs').textContent.includes(NAME) && !$('#hs img') && $('header h1').getBoundingClientRect().width <= 1 && /mark-cutout\.svg$/.test($('header img').getAttribute('src')) && $('header img').alt === NAME && Math.round($('header img').getBoundingClientRect().width) === 30 && NAME === 'THROSSELL HQ' && NAME === NAME.toUpperCase() && !document.body.innerHTML.split(NAME).join('').toLowerCase().includes(NAME.toLowerCase()) && !/dad.s yard/i.test(document.body.innerHTML));
  open('questions'); ok('questions panel lists every question', $('#qList').querySelectorAll('details').length === QUESTIONS.length && $('[data-val="questions"]').textContent === String(QUESTIONS.length)); { const d = $('#qList details'); d.querySelector('summary').click(); await wait(); ok('a question opens in place', d.open && d.querySelector('p').getBoundingClientRect().height > 0); d.querySelector('summary').click(); await wait(100);
    const d2 = $$('#qList details')[1], s2 = d2.querySelector('summary'); $('#panel').scrollTop = 30; s2.click(); await wait(250); const bk = $('.pg.on [data-back]').getBoundingClientRect(), sr = s2.getBoundingClientRect(), pr = $('#panel').getBoundingClientRect();
    ok('an opened question puts its heading whole, just under the Back row', d2.open && Math.abs(sr.top - bk.bottom) <= 1.5 && sr.bottom <= pr.bottom + 1 && Math.abs(bk.top - pr.top) <= 2, `heading ${sr.top.toFixed(1)}, Back row ends ${bk.bottom.toFixed(1)}`); s2.click(); await wait(100); }
  open('notdrawn'); ok('In the brief, not drawn lists every number with its reason', $$('#ndList .nd').length === REGISTER.filter((r) => r.nd).length && $$('#ndList .nd').length > 0 && !!$('#ndList').closest('#p-numbers'));
  closePanel(); hideCard(); go('overview'); window.print = origPrint;
  // part 5d: glass cards, edge to edge, one mark position, the save-it sheet
  { go('overview'); closePanel(); await wait(60); const [sx, sy] = scr(7800, 9000, -100); tapAt(sx, sy); await wait(40); const c = $('#card'), k = cs(c), bg = k.backgroundColor.match(/[\d.]+/g).map(Number), bf = k.backdropFilter || k.webkitBackdropFilter || '';
    ok('the tap-for-sizes card is the same pale glass as the panel (see-through, backdrop blur, radius 16)', !c.hidden && bg.length === 4 && bg[3] > 0.3 && bg[3] < 0.9 && /blur\(28px\)/.test(bf) && k.borderTopLeftRadius === '16px' && k.backgroundColor === cs($('#panel')).backgroundColor, `${k.backgroundColor} ${bf}`); hideCard(); }
  ok('status bar meta is black-translucent, so the yard runs up behind the clock', (document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]') || {}).content === 'black-translucent' && /viewport-fit=cover/.test(document.querySelector('meta[name="viewport"]').content));
  { const r = document.querySelector('header img').getBoundingClientRect(), p = document.createElement('div'); p.style.cssText = 'position:fixed;top:0;height:env(safe-area-inset-top)'; document.body.appendChild(p); const sT = p.getBoundingClientRect().height; p.remove();
    ok('opening mark and in-app mark at the same place and size, so nothing moves when the opening ends; both clear the clock', !!mk0 && Math.abs(r.left - mk0.left) < 0.6 && Math.abs(r.top - mk0.top) < 0.6 && Math.abs(r.width - mk0.width) < 0.6 && r.top >= sT + 15.5 && /mark-cutout\.svg$/.test(document.querySelector('header img').getAttribute('src')), `${r.left},${r.top} ${r.width} vs ${mk0 && mk0.left},${mk0 && mk0.top} ${mk0 && mk0.width}`); }
  if (HS) { const hs = $('#hs'), keep = {}; for (const [s, kk] of [[localStorage, 'hs-off'], [localStorage, 'hs-installed'], [sessionStorage, 'hs-closed']]) { try { keep[kk] = s.getItem(kk); s.removeItem(kk); } catch (e) { /* no storage */ } }
    const vis = (e) => !!e && e.getClientRects().length > 0 && cs(e).display !== 'none', near = (a, b, t = 1) => Math.abs(a - b) <= t;
    ok('save-it sheet: shows on a visit when not saved and not turned off', HS.want() === true);
    for (const as of ['phone', 'desk']) { HS.show(true, as); await wait(320); const r = hs.getBoundingClientRect(), k = cs(hs), bg = k.backgroundColor.match(/[\d.]+/g).map(Number), bf = k.backdropFilter || k.webkitBackdropFilter || '', d = hs.dataset.d, box = d === 'desk' ? hs.querySelector('.desk') : hs.querySelector('.phone'), lead = box.querySelector('.lead'), ok1 = hs.querySelector('.ok').getBoundingClientRect(), nv = hs.querySelector('.never').getBoundingClientRect();
      const last = [...box.querySelectorAll('p, li')].filter(vis).pop(), rg = document.createRange(); rg.selectNodeContents(last); const lr = [...rg.getClientRects()].pop();
      const big = [...hs.querySelectorAll('*')].filter((e) => vis(e) && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && parseFloat(cs(e).fontSize) > 17.5);
      ok('save-it sheet: pale glass (see-through, backdrop blur), radius 28, padding 28 / 20 / 12', vis(hs) && bg.length === 4 && bg[3] < 0.9 && /blur\(28px\)/.test(bf) && k.borderTopLeftRadius === '28px' && Math.abs(lead.getBoundingClientRect().top - r.top - 28) < 0.6 && k.paddingLeft === '20px' && k.paddingBottom === '12px', `${k.backgroundColor} ${bf} ${k.borderTopLeftRadius} ${(lead.getBoundingClientRect().top - r.top).toFixed(1)}/${k.paddingLeft}/${k.paddingBottom}`);
      ok('save-it sheet: no big title; it leads with a 17px 500 line and a grey line under it', !big.length && cs(lead).fontSize === '17px' && cs(lead).fontWeight === '500' && cs(lead.nextElementSibling).color !== cs(lead).color, big.map((e) => e.textContent.slice(0, 20)).join(' | '));
      ok('save-it sheet: 32px from the last line of text to Got it (48 tall, black pill); Don\'t show again 44 tall, 4px under it', near(ok1.top - last.getBoundingClientRect().bottom, 32, 0.6) && near(ok1.height, 48, 0.6) && cs(hs.querySelector('.ok')).borderTopLeftRadius !== '0px' && near(nv.height, 44, 0.6) && near(nv.top - ok1.bottom, 4, 0.6) && near(r.bottom - nv.bottom, 12, 0.6), `${(ok1.top - last.getBoundingClientRect().bottom).toFixed(1)} (text ${(ok1.top - lr.bottom).toFixed(1)}) / ${ok1.height} / ${nv.height} / ${(nv.top - ok1.bottom).toFixed(1)}`);
      if (d === 'desk') ok('save-it sheet on a computer: "Bookmark this page", bottom right 36px in, 380 wide (a window under 520 wide gets the phone placement)', lead.textContent === 'Bookmark this page' && (innerWidth >= 520 ? near(innerWidth - r.right, 36) && near(innerHeight - r.bottom, 36) && near(r.width, 380) : near(r.left, Math.max(8, (innerWidth - 420) / 2)) && near(innerWidth - r.right, Math.max(8, (innerWidth - 420) / 2))), `${Math.round(r.left)},${Math.round(r.top)} ${Math.round(r.width)}`);
      else { const hn = hs.querySelector('.hn'), ios = [...hs.querySelectorAll('.hst[data-os="ios"] li')].map((l) => l.querySelector('b').textContent + ' ' + l.querySelector('span').textContent.replace(/\s+/g, ' ').trim()).join(' / ');
        ok('save-it sheet on a phone: rises from the bottom, 8px in from each side and from the bottom safe area (bottom right on a screen 900 wide or more)', lead.textContent === 'Save it to your home screen' && (innerWidth >= 900 ? near(innerWidth - r.right, 36) && near(innerHeight - r.bottom, 36) && near(r.width, 380) : near(r.left, Math.max(8, (innerWidth - 420) / 2)) && near(innerWidth - r.right, Math.max(8, (innerWidth - 420) / 2)) && innerHeight - r.bottom >= 7.5), `${Math.round(r.left)},${Math.round(r.top)} to ${Math.round(r.right)},${Math.round(r.bottom)}`);
        ok('save-it sheet: the steps read as before', ios === '1 Tap next to the web address / 2 Tap Share, then View More / 3 Tap Add to Home Screen', ios);
        ok('save-it sheet: the "Opened this from a message?" note wraps normally across the full width (not balanced)', !/balance|pretty/.test(cs(hn).textWrap || cs(hn).textWrapStyle || '') && near(hn.getBoundingClientRect().width, r.width - 40, 1), `${cs(hn).textWrap} ${hn.getBoundingClientRect().width} of ${r.width - 40}`); }
      ok('save-it sheet: the controls step back, the cut-out mark stays at the top left', cs($('#bar')).visibility === 'hidden' && document.body.classList.contains('hs') && cs(document.querySelector('header')).visibility === 'visible' && document.querySelector('header').getBoundingClientRect().top < hs.getBoundingClientRect().top && /mark-cutout\.svg$/.test(document.querySelector('header img').getAttribute('src')), `${cs($('#bar')).visibility} ${cs(document.querySelector('header')).visibility}`); HS.shut(); await wait(320); }
    HS.show(true); await wait(320); click('hs-ok'); await wait(320); let lsOff = null, ssC = null; try { lsOff = localStorage.getItem('hs-off'); ssC = sessionStorage.getItem('hs-closed'); } catch (e) { /* no storage */ }
    ok('Got it shuts the sheet for this visit only: it comes back next visit', !hs.classList.contains('in') && !document.body.classList.contains('hs') && !lsOff && ssC === '1', `off ${lsOff}, closed ${ssC}`);
    try { sessionStorage.removeItem('hs-closed'); } catch (e) { /* no storage */ }
    HS.show(true); await wait(60); click('hs-never'); await wait(320); try { lsOff = localStorage.getItem('hs-off'); } catch (e) { /* no storage */ }
    ok('Don\'t show again shuts it and keeps it away on later visits', !hs.classList.contains('in') && lsOff === '1' && (qs.get('pop') || HS.want() === false), `off ${lsOff}`);
    for (const [s, kk] of [[localStorage, 'hs-off'], [localStorage, 'hs-installed'], [sessionStorage, 'hs-closed']]) { try { if (keep[kk] === null || keep[kk] === undefined) s.removeItem(kk); else s.setItem(kk, keep[kk]); } catch (e) { /* no storage */ } } }
  // part 5f: the how-it-works cards (his words, CARDS in data.js), and the phone save line
  if (TOUR) { const T = $('#tour'), near = (a, b, t = 0.6) => Math.abs(a - b) <= t, vis = (e) => !!e && e.getClientRects().length > 0 && cs(e).display !== 'none' && cs(e).visibility !== 'hidden';
    let keepSeen = null; try { keepSeen = localStorage.getItem('cards-seen'); localStorage.removeItem('cards-seen'); } catch (e) { /* no storage */ }
    const hsKeep = {}; for (const [s, kk] of [[localStorage, 'hs-off'], [localStorage, 'hs-installed'], [sessionStorage, 'hs-closed']]) { try { hsKeep[kk] = s.getItem(kk); s.removeItem(kk); } catch (e) { /* no storage */ } }
    const hsIn = () => $('#hs').classList.contains('in') || $('#hs').classList.contains('on');
    const shown = qs.get('at') || qs.get('cam') ? null : TOUR.want(); ok('cards: wanted on a first visit (no seen flag, no shared link)', shown === true || shown === null, `${shown}`);
    TOUR.land(0); await wait(120); let seen = null; try { seen = localStorage.getItem('cards-seen'); } catch (e) { /* no storage */ }
    ok('cards: on a first visit the cards open after the landing, and the seen flag is set', TOUR.on() && T.classList.contains('in') && seen === '1' && TOUR.want() === (qs.get('cards') === '1'), `on ${TOUR.on()}, seen ${seen}`);
    ok('cards and the save-it sheet are never both open: on the first visit the sheet stays away', !hsIn() && HS.want() === true, `hs ${$('#hs').className}`);
    HS.show(true); await wait(60); ok('cards and the save-it sheet are never both open: the sheet will not open over the cards', !hsIn() && TOUR.on(), $('#hs').className);
    const words = [], nexts = [], bad = []; let backOk = true, dotsOk = true;
    for (let i = 0; i < CARDS.length; i++) { words.push([$('#tour-h').textContent, $('#tour-b').textContent, $('#tour-n').textContent]); nexts.push(T.querySelector('.next').getBoundingClientRect().top);
      const back = T.querySelector('.back'); if ((i === 0) === vis(back)) backOk = false;
      if ($$('#tour-dots i').length !== CARDS.length || $$('#tour-dots i.on').length !== 1 || $$('#tour-dots i')[i] !== $('#tour-dots i.on')) dotsOk = false;
      for (const e of T.querySelectorAll('*')) { if (!vis(e) || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue; const s = cs(e); if (parseFloat(s.fontSize) < 14 || (parseFloat(s.letterSpacing) || 0) > 0 || s.textTransform !== 'none' || /small-caps/.test(s.fontVariantCaps) || (s.textShadow && s.textShadow !== 'none')) bad.push(`${i + 1} ${e.tagName}.${e.className} ${s.fontSize} ${s.letterSpacing}`); }
      if (i < CARDS.length - 1) click('tour-next'); }
    ok('cards: seven, each with the exact words from data.js, and "n of 7" above', CARDS.length === 7 && words.length === 7 && words.every((w, i) => w[0] === CARDS[i][0] && w[1] === CARDS[i][1] && w[2] === `${i + 1} of 7`), words.map((w, i) => w[0] === CARDS[i][0] && w[1] === CARDS[i][1] && w[2] === `${i + 1} of 7` ? 'ok' : 'card ' + (i + 1)).join(' '));
    ok('cards: Back is hidden on card 1 and shown from card 2', backOk); ok('cards: seven dots, the current one marked', dotsOk);
    ok('cards: the buttons do not move from card to card', nexts.every((y) => near(y, nexts[0], 0.6)), nexts.map((y) => y.toFixed(1)).join(' '));
    ok('cards: text 14px or more, no positive tracking, no capitals styling, no glow', !bad.length, bad.slice(0, 4).join(' | '));
    { const n = $('#tour-n'), h = $('#tour-h'), b = $('#tour-b'), r0 = T.getBoundingClientRect(), dy = cs(T).transform === 'none' ? 0 : new DOMMatrix(cs(T).transform).m42, r = { left: r0.left, right: r0.right, width: r0.width, top: r0.top - dy, bottom: r0.bottom - dy }, k = cs(T), bg = k.backgroundColor.match(/[\d.]+/g).map(Number), bf = k.backdropFilter || k.webkitBackdropFilter || '';
      ok('cards: "n of 7" 14px grey; title 28px 500 at -0.04em; text 17px at 1.5', cs(n).fontSize === '14px' && cs(n).color === cs($('#hs .sub')).color && cs(h).fontSize === '28px' && cs(h).fontWeight === '500' && near(parseFloat(cs(h).letterSpacing), -1.12, 0.05) && cs(b).fontSize === '17px' && near(parseFloat(cs(b).lineHeight), 25.5, 0.1), `${cs(n).fontSize} ${cs(h).fontSize}/${cs(h).fontWeight}/${cs(h).letterSpacing} ${cs(b).fontSize}/${cs(b).lineHeight}`);
      ok('cards: the save-it sheet\'s pale glass (see-through, backdrop blur), radius 28, padding 28 / 20 / 12', bg.length === 4 && bg[3] < 0.9 && /blur\(28px\)/.test(bf) && k.borderTopLeftRadius === '28px' && near(n.getBoundingClientRect().top - r0.top, 28) && k.paddingLeft === '20px' && k.paddingRight === '20px' && k.paddingBottom === '12px', `${k.backgroundColor} ${bf} ${k.borderTopLeftRadius} ${k.padding}`);
      ok('cards: placed like the save-it sheet (8px in and above the bottom safe area on a phone, bottom right 36px in and 380 wide at 900 or more)', innerWidth >= 900 ? near(innerWidth - r.right, 36) && near(innerHeight - r.bottom, 36) && near(r.width, 380) : near(r.left, Math.max(8, (innerWidth - 420) / 2)) && near(innerWidth - r.right, Math.max(8, (innerWidth - 420) / 2)) && innerHeight - r.bottom >= 7.5 && r.top > document.querySelector('header').getBoundingClientRect().bottom, `${Math.round(r.left)},${Math.round(r.top)} to ${Math.round(r.right)},${Math.round(r.bottom)}`); }
    { const nx = T.querySelector('.next'), hr = nx.getBoundingClientRect(), pts = [[hr.left + 4, hr.top + 4], [hr.right - 4, hr.top + 4], [hr.left + 4, hr.bottom - 4], [hr.right - 4, hr.bottom - 4], [hr.left + hr.width / 2, hr.top + hr.height / 2]], hits = pts.map(([x, y]) => { const e = document.elementFromPoint(x, y); return !!e && (e === nx || nx.contains(e)); });
      ok('cards: the whole Next button takes a tap: its four corners (4px in) and its centre all land on it', hits.every(Boolean) && near(hr.height, 48), hits.map((v, k) => v ? 'ok' : (document.elementFromPoint(...pts[k]) || {}).tagName).join(' ') + ` ${hr.height}`); }
    ok('cards: the last card reads "Let\'s go" and has no Skip', T.querySelector('.next').textContent === 'Let\'s go' && TOUR.i === 6 && !vis(T.querySelector('.skip')), `${T.querySelector('.next').textContent} ${TOUR.i}`);
    click('tour-next'); await wait(320); ok('cards: Let\'s go shuts the cards and leaves the yard with its controls', !TOUR.on() && !T.classList.contains('in') && $('#panel').hidden && cs($('#bar')).visibility === 'visible', T.className);
    ok('cards: after the cards shut on the first visit the save-it sheet still stays away', !hsIn(), $('#hs').className);
    TOUR.open(0, true); await wait(60); ok('cards: Skip shows on card 1', vis(T.querySelector('.skip')) && T.querySelector('.next').textContent === 'Next'); click('tour-skip'); await wait(320); ok('cards: Skip shuts the cards', !TOUR.on() && !T.classList.contains('in'), T.className);
    TOUR.open(1, true); await wait(60); { const bk = T.querySelector('.back'), nx = T.querySelector('.next'), a = bk.getBoundingClientRect(), z = nx.getBoundingClientRect();
      ok('cards: Back is a light grey pill, 20px of side padding, 48 tall, 8px left of the black Next pill', cs(bk).paddingLeft === '20px' && cs(bk).paddingRight === '20px' && near(a.height, 48) && near(z.left - a.right, 8) && cs(bk, '::before').backgroundColor !== cs(nx, '::before').backgroundColor && a.width >= 44, `${cs(bk).paddingLeft} ${a.width}×${a.height} gap ${(z.left - a.right).toFixed(1)}`); }
    TOUR.shut(); await wait(320);
    HS.show(true); await wait(320); TOUR.open(2, true); await wait(320); ok('cards and the save-it sheet are never both open: opening the cards shuts the sheet', TOUR.on() && !hsIn(), $('#hs').className); TOUR.shut(); await wait(320);
    open('more'); await wait(); const row = $('#tourBtn'); ok('More has a "How it works" row', !!row && row.textContent.trim() === 'How it works' && !!row.closest('.pg[data-page="more"]'));
    click('tour-open'); await wait(120); ok('How it works opens the cards at card 1 and shuts the menu', TOUR.on() && TOUR.i === 0 && $('#tour-n').textContent === '1 of 7' && $('#tour-h').textContent === CARDS[0][0] && $('#panel').hidden && !vis(T.querySelector('.back')), `${TOUR.i} ${$('#tour-n').textContent}`);
    TOUR.shut(); await wait(320);
    try { if (keepSeen === null) localStorage.removeItem('cards-seen'); else localStorage.setItem('cards-seen', keepSeen); } catch (e) { /* no storage */ }
    for (const [s, kk] of [[localStorage, 'hs-off'], [localStorage, 'hs-installed'], [sessionStorage, 'hs-closed']]) { try { if (hsKeep[kk] === null || hsKeep[kk] === undefined) s.removeItem(kk); else s.setItem(kk, hsKeep[kk]); } catch (e) { /* no storage */ } } }
  else ok('cards: the cards\' controls are there', false);
  // the camera button (8 Dec, items 29 + round 3): a round thin glass button above the view words (phone, iPad); on a computer with a mouse a word in the bottom row, left of Menu; one tap = Save this view
  { const cam = $('#cam'), cb = $('#camBar'), desk = matchMedia('(hover:hover) and (pointer:fine) and (min-width:900px)').matches, settle = () => cam.getAnimations().forEach((a) => a.finish()), gone = () => { settle(); const c = cs(cam); return c.display === 'none' || (c.visibility === 'hidden' && c.pointerEvents === 'none'); }, there = () => { settle(); const c = cs(cam); return c.display !== 'none' && c.visibility === 'visible' && c.pointerEvents !== 'none' && c.opacity === '1'; }, lap = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    go('overview'); closePanel(); hideCard(); toastOff(); await wait(300);
    const saves = async (t, label) => { navigator.share = undefined; const n0 = st.saved.length, d0 = delivered; click(t); const said = $('#toast').textContent === 'Saving…' && $('#toast').style.display === 'block'; await wait(300);
      for (let i = 0; i < 100 && $('#card').hidden; i++) await wait(50); await wait(300);
      ok(label + ': one tap starts the same save as Save this view: "Saving…", a picture handed over, then the Saved card', said && st.saved.length === n0 + 1 && delivered > d0 && !$('#card').hidden && $('#card').dataset.kind === 'saved', `said ${said}, saved ${st.saved.length - n0}, delivered ${delivered - d0}, card ${$('#card').dataset.kind} ${!$('#card').hidden}`); };
    if (!cam || !cb) ok('camera button: both forms exist (round and in the bar)', false);
    else if (desk) {
      const r = cb.getBoundingClientRect(), m = $('#menu').getBoundingClientRect(), ch = $('#chips').getBoundingClientRect(), c = cs(cb), sv = cb.querySelector('svg').getBoundingClientRect(), dv = cs(cb, '::before');
      ok('computer: the round camera button is not shown', cs(cam).display === 'none', cs(cam).display);
      ok('computer: the camera is in the bottom row as an 18px camera and "Save picture" (15px, 500, ink), labelled "Save picture"', c.display === 'flex' && cb.textContent.trim() === 'Save picture' && cb.getAttribute('aria-label') === 'Save picture' && Math.abs(sv.width - 18) < 0.6 && c.fontSize === '15px' && c.fontWeight === '500' && c.color === cs($('#chips [aria-current="true"]')).color, `${c.display} "${cb.textContent.trim()}" ${sv.width} ${c.fontSize} ${c.fontWeight} ${c.color}`);
      ok('computer: it sits just left of Menu, on the same row, 44 to the thumb, with the same thin rule on its left as Menu', Math.abs(r.right - m.left) < 1 && Math.abs((r.top + r.bottom) / 2 - (m.top + m.bottom) / 2) < 1 && r.height >= 44 && r.width >= 44 && dv.width === '1px' && dv.backgroundColor === cs($('#menu'), '::before').backgroundColor && dv.top === cs($('#menu'), '::before').top, `cam ${Math.round(r.left)}–${Math.round(r.right)}, menu from ${Math.round(m.left)}; ${r.width}×${r.height}; rule ${dv.width} ${dv.backgroundColor}`);
      ok('computer: it does not overlap the view words; the words fade out before it', ch.right <= r.left + 1 && !lap(r, ch), `words end ${Math.round(ch.right)}, cam from ${Math.round(r.left)}`);
      const ctr = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); ok('computer: a click on it lands on it', !!ctr && (ctr === cb || cb.contains(ctr)), ctr && ctr.tagName);
      click('menu'); await wait(300); const inMenu = cs(cb).visibility === 'visible' && cs(cb).display === 'flex'; click('menu'); await wait(100);
      ok('computer: it stays in the row while the Menu panel is open (like Menu itself)', inMenu, `${inMenu}`);
      await saves('cam-bar', 'computer: the camera in the bar'); hideCard(); await wait(300); }
    else {
      const r = cam.getBoundingClientRect(), b = bar(), ch = $('#chips').getBoundingClientRect(), m = $('#menu').getBoundingClientRect(), h = document.querySelector('header').getBoundingClientRect(), c = cs(cam), bf = c.backdropFilter || c.webkitBackdropFilter || '', bg = (c.backgroundColor.match(/[\d.]+/g) || []).map(Number);
      ok('camera button: the bar form is not shown on a phone or a tablet', cs(cb).display === 'none', cs(cb).display);
      ok('camera button: there on the main screen, labelled "Save picture", 56 round, at least 44×44 to the thumb', there() && cam.getAttribute('aria-label') === 'Save picture' && r.width >= 44 && r.height >= 44 && Math.abs(r.width - 56) < 1 && Math.abs(r.height - 56) < 1 && c.borderTopLeftRadius === '50%' && !!cam.querySelector('svg'), `${Math.round(r.width)}×${Math.round(r.height)} ${c.visibility} ${c.opacity}`);
      const dark = matchMedia('(prefers-color-scheme: dark)').matches;
      ok('camera button: thin glass, no white rim (see-through, blur 20, one soft shadow, no inset line)', bg.length === 4 && (dark || Math.abs(bg[3] - 0.34) < 0.01) && /blur\(2[08]px\)/.test(bf) && /saturate/.test(bf) && !/inset/.test(c.boxShadow) && /28px/.test(c.boxShadow), `${c.backgroundColor} ${bf} ${c.boxShadow}`);
      ok('camera button: 16px above the view words, right of where the words fade out, ' + (innerWidth >= 900 ? 36 : 16) + 'px from the right', r.bottom <= b.top + 0.5 && Math.abs(b.top - r.bottom - 16) < 1 && r.left >= ch.right - 36 && Math.abs(innerWidth - r.right - (innerWidth >= 900 ? 36 : 16)) < 1, `cam ${Math.round(r.left)}–${Math.round(r.right)}, bottom ${Math.round(r.bottom)}; bar top ${Math.round(b.top)}; words fade from ${Math.round(ch.right - 36)}`);
      ok('camera button: covers neither Menu nor the mark', !lap(r, m) && !lap(r, h) && !lap(r, ch), `menu ${Math.round(m.left)},${Math.round(m.top)}; mark ${Math.round(h.right)},${Math.round(h.bottom)}`);
      const ctr = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); ok('camera button: a tap on it lands on it', !!ctr && (ctr === cam || cam.contains(ctr)), ctr && ctr.tagName);
      click('menu'); await wait(300); const inMenu = gone(); click('menu'); await wait(300);
      ok('camera button: hidden while the Menu panel is open, back when it shuts', inMenu && $('#panel').hidden && there(), `${inMenu} ${cs(cam).visibility}`);
      showCard({ object: root.getObjectByName('deck'), point: V(9000, 16000, 150) }); await wait(300); const inCard = gone(); hideCard(); await wait(300);
      ok('camera button: hidden while a card is open, back when it shuts', inCard && there(), `${inCard} ${cs(cam).visibility}`);
      await saves('cam', 'camera button'); ok('camera button: hidden while the Saved card is up', gone(), cs(cam).visibility);
      hideCard(); await wait(300); ok('camera button: back once the Saved card shuts', there(), cs(cam).visibility); } }
  { const ocs = navigator.canShare; let sheetOpen = false, release = null; navigator.canShare = () => true; navigator.share = () => new Promise((r) => { sheetOpen = true; release = r; }); st.forceShare = true; go('overview'); closePanel(); hideCard();
    const pr = saveView(); for (let i = 0; i < 200 && !sheetOpen; i++) await wait(50); const t = $('#toast'), r = t.getBoundingClientRect(), txt = t.textContent, on = t.style.display === 'block'; await wait(260); $('#cam').getAnimations().forEach((a) => a.finish()); const camOff = cs($('#cam')).visibility === 'hidden';
    await wait(2700); const still = t.style.display === 'block' && t.textContent === PHONE_SAVE; if (release) release(); await pr; await wait(60);
    ok('phone save: while the share sheet is open a line at the top says "Tap Save Image to keep it, or tap ChatGPT to send it straight there", and it stays', sheetOpen && on && txt === 'Tap Save Image to keep it, or tap ChatGPT to send it straight there' && r.top < innerHeight / 3 && r.top > document.querySelector('header').getBoundingClientRect().bottom - 1 && still && parseFloat(cs(t).fontSize) >= 14, `${sheetOpen} ${on} "${txt}" top ${Math.round(r.top)} still ${still}`);
    ok('phone save: the line goes when the share sheet shuts, and the Saved card follows as before', t.style.display === 'none' && !$('#card').hidden && $('#card').dataset.kind === 'saved', `${t.style.display} ${$('#card').dataset.kind}`);
    ok('phone save: the camera button is hidden while the share-sheet line shows', camOff || cs($('#cam')).display === 'none', `${camOff}`);
    hideCard(); st.forceShare = false; navigator.canShare = ocs; }
  // part 6d: tap to glide (always on) and the cards stay shut from the home screen
  { const glideFor = async (ms) => { for (let t = 0; t < ms; t += 50) { await wait(50); walkStep(); } };      // the page's own frames may not run in a hidden test tab, so the walk is stepped by hand
    go('alfresco'); closePanel(); hideCard(); await wait(300); walkStep(); const p0 = st.pos.slice(), pb = new THREE.Box3().setFromObject(root.getObjectByName('poolWater')), inPool = (p) => p[0] * M >= pb.min.x && p[0] * M <= pb.max.x && -p[1] * M >= pb.min.z && -p[1] * M <= pb.max.z;
    const scr = (x, y, z) => { persp.updateMatrixWorld(); const v = V(x, y, z).project(persp), r = canvas.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height]; };
    const tx = [p0[0], p0[1] + 2500, (wkGround(p0[0], p0[1] + 2500, p0[2]) || { z: 150 }).z], [sx, sy] = scr(...tx); walkStep(); const took = wkGlideTap(sx, sy); await glideFor(2800);      // part 7a: tx is aimed at the real floor height there, and scr uses the camera as it is, not its last drawn frame
    ok('glide: tapping the paving ahead glides the camera there at eye height', took && Math.hypot(st.pos[0] - tx[0], st.pos[1] - tx[1]) < 250 && Math.abs(persp.position.y / M - (st.pos[2] + st.eye)) < 40, `took ${took}, now ${st.pos.map(Math.round)}, aim ${tx}`);
    const [qx, qy] = scr((pb.min.x + pb.max.x) / 2 / M, -(pb.min.z + pb.max.z) / 2 / M, 0); ok('glide: a tap on the pool water is not a glide', !wkGlideTap(qx, qy) || !wk.glide, 'water tap took');
    wk.glide = null; go('alfresco'); await wait(200); walkStep(); wk.glide = { x: (pb.min.x + pb.max.x) / 2 / M, y: -(pb.min.z + pb.max.z) / 2 / M }; for (let t = 0; t < 20000 && wk.glide; t += 500) await glideFor(500); await glideFor(1500);      // part 10drag: nothing blocks the glide now
    { const wz = wkWater(st.pos[0], st.pos[1]); ok('glide: aimed at the middle of the pool, you glide into it and stand in the water with your head out (eyes 350 above it)', !wk.glide && inPool(st.pos) && wz != null && Math.abs(persp.position.y / M - (wz + WK.HEAD)) < 30, `now ${st.pos.map(Math.round)}, glide ${!!wk.glide}, water ${wz && Math.round(wz)}, eye ${Math.round(persp.position.y / M)}`); }
    wk.glide = null; go('alfresco'); closePanel(); hideCard(); await wait(200); walkStep(); { const [cx, cy] = scr(p0[0], p0[1] + 2500, 150), pe = (type, dx, b) => canvas.dispatchEvent(new PointerEvent(type, { pointerId: 7, clientX: cx + dx, clientY: cy, buttons: b, bubbles: true }));
      pe('pointerdown', 0, 1); pe('pointermove', 30, 1); pe('pointerup', 30, 0); const afterDrag = wk.glide; await wait(60); pe('pointerdown', 0, 1); pe('pointerup', 0, 0); await wait(60);
      ok('glide: a drag (30px) never counts as a tap; a clean tap on the floor does; no thumb pad', !afterDrag && !!wk.glide && !$('#pad'), `drag ${JSON.stringify(afterDrag)}, tap ${JSON.stringify(wk.glide)}, mode ${st.mode}, panel ${!$('#panel').hidden}, at ${cx|0},${cy|0}, hit ${!!wkFloorHit(cx, cy)}`); wk.glide = null; }
  // part 10drag: one finger drags to walk, two fingers twist to turn, nothing blocks you, the pool lets you in and out. The stick is off.
  { const stepFor = async (ms) => { for (let t = 0; t < ms; t += 50) { await wait(50); walkStep(); } }, t0 = touchUI, vis = () => cs(stickEl).display !== 'none' && stickEl.getBoundingClientRect().width > 0;
    const tpe = (type, id, x, y) => canvas.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: id === 31, clientX: x, clientY: y, buttons: type === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true }));
    const cv = canvas.getBoundingClientRect(), cx = cv.left + cv.width / 2, cy = cv.top + cv.height * 0.55, sp = () => Math.hypot(...wk.v);
    wk.glide = null; touchUI = true; go('alfresco'); closePanel(); hideCard(); await wait(100); walkStep();
    ok('drag: the walk stick is gone, even on a touch screen in the standing view', !vis() && !document.body.classList.contains('stickon'), `shown ${vis()}`);
    const gy = cv.top + cv.height * 0.72, flat = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);      // part 10map: one finger grabs the ground like a map
    const stroke = async (x0, y0, ddx, ddy, n, hold = 0, lift = true) => { tpe('pointerdown', 31, x0, y0); for (let k = 1; k <= n; k++) { await wait(16); tpe('pointermove', 31, x0 + ddx * k, y0 + ddy * k); walkStep(); } for (let t = 0; t < hold; t += 50) { await wait(50); walkStep(); } if (lift) tpe('pointerup', 31, x0 + ddx * n, y0 + ddy * n); };
    st.yaw = 0; st.pitch = -0.3; walkCam(); walkStep(); await stepFor(300); const p0 = st.pos.slice(), gA = drGround(cx, gy); await stroke(cx, gy, 0, 10, 8, 0, false); const p1 = st.pos.slice(), gB = drGround(cx, gy + 80);
    ok('drag: one finger slid down moves you forward the way you face, and the ground under the finger stays under it (within 0.1m)', p1[1] - p0[1] > 200 && Math.abs(p1[0] - p0[0]) < (p1[1] - p0[1]) * 0.1 && !!gA && !!gB && flat(gA, gB) < 100 && st.yaw === 0, `moved ${Math.round(p1[0] - p0[0])},${Math.round(p1[1] - p0[1])}, ground slipped ${gA && gB ? Math.round(flat(gA, gB)) : 'n/a'}mm`);
    await stepFor(500); const p2 = st.pos.slice(); tpe('pointerup', 31, cx, gy + 80); await stepFor(800); const p3 = st.pos.slice();
    ok('drag: the finger stops and you stop; lifting a still finger is no flick (no coast, no tap)', flat(p1, p2) < 1 && flat(p2, p3) < 1 && sp() === 0 && !wk.coast && !wk.glide && $('#card').hidden, `drift while held ${flat(p1, p2).toFixed(1)}mm, after lift ${flat(p2, p3).toFixed(1)}mm, speed ${Math.round(sp())}`);
    const p4 = st.pos.slice(); await stroke(cx, gy, -10, 0, 6, 100); await stepFor(300); const p5 = st.pos.slice();
    ok('drag: one finger slid left moves you right, as on a map, facing the same way', p5[0] - p4[0] > 100 && Math.abs(p5[1] - p4[1]) < (p5[0] - p4[0]) * 0.35 && st.yaw === 0, `moved ${Math.round(p5[0] - p4[0])},${Math.round(p5[1] - p4[1])}`);
    await stroke(cx, gy, 0, 15, 5); const pf = st.pos.slice(), vf = sp(), coasting = wk.coast; await stepFor(3000); const pg = st.pos.slice(); await stepFor(300);
    ok('drag: a quick flick then lift coasts on forward and eases to a stop', coasting && vf > 150 && pg[1] - pf[1] > 100 && sp() === 0 && flat(pg, st.pos) < 1, `speed at lift ${Math.round(vf)}mm/s, coasted ${Math.round(pg[1] - pf[1])}mm, speed now ${Math.round(sp())}`);
    st.pitch = 0; walkCam();
    const dial = (a) => [[cx - 60 * Math.cos(a), cy - 60 * Math.sin(a)], [cx + 60 * Math.cos(a), cy + 60 * Math.sin(a)]], y0 = st.yaw;
    tpe('pointerdown', 31, ...dial(0)[0]); tpe('pointerdown', 32, ...dial(0)[1]); for (let k = 1; k <= 6; k++) { const [a, b] = dial(0.05 * k); tpe('pointermove', 31, ...a); tpe('pointermove', 32, ...b); } await stepFor(150); const right = st.yaw - y0, stood = dr.f === 0 && dr.s === 0;
    for (let k = 5; k >= -6; k--) { const [a, b] = dial(0.05 * k); tpe('pointermove', 31, ...a); tpe('pointermove', 32, ...b); } const left = st.yaw - y0;
    ok('twist: like rotating Google Maps, the world turns with the fingers: clockwise turns you left, anticlockwise turns you right; no walking while twisting', right > 0.25 && right < 0.35 && left < -0.25 && left > -0.35 && stood, `clockwise ${right.toFixed(3)} rad, anticlockwise ${left.toFixed(3)} rad, push ${dr.f},${dr.s}`);
    const pt0 = st.pitch, [a6, b6] = dial(-0.3); for (let k = 1; k <= 4; k++) { tpe('pointermove', 31, a6[0], a6[1] + 15 * k); tpe('pointermove', 32, b6[0], b6[1] + 15 * k); } const pt1 = st.pitch;
    tpe('pointerup', 32, b6[0], b6[1] + 60); tpe('pointerup', 31, a6[0], a6[1] + 60); await stepFor(300);
    ok('twist: two fingers slid down together tilt the view up; lifting them is never a tap and never a walk', pt1 - pt0 > 0.05 && !wk.glide && $('#card').hidden && sp() === 0 && Math.abs(st.yaw - y0 - left) < 1e-9, `pitch ${pt0.toFixed(3)} -> ${pt1.toFixed(3)}, glide ${!!wk.glide}, speed ${Math.round(sp())}`);
    // part 11test: twist, lift one finger, slide the other a little: you move only as far as that slide carries the ground (the old bug lurched you up to 2.5m)
    { go('alfresco'); closePanel(); hideCard(); await wait(100); st.yaw = 0; st.pitch = -0.3; walkCam(); walkStep(); await stepFor(200);
      const dl = (a) => [[cx - 100 * Math.cos(a), gy - 100 * Math.sin(a)], [cx + 100 * Math.cos(a), gy + 100 * Math.sin(a)]];
      tpe('pointerdown', 31, ...dl(0)[0]); tpe('pointerdown', 32, ...dl(0)[1]); for (let k = 1; k <= 10; k++) { const [a, b] = dl(-0.06 * k); tpe('pointermove', 31, ...a); tpe('pointermove', 32, ...b); } await stepFor(100);
      const [fa, fb] = dl(-0.6); tpe('pointerup', 32, ...fb); await stepFor(100); const q0 = st.pos.slice(), gS = drGround(fa[0], fa[1]), gE = drGround(fa[0], fa[1] + 20), want = gS && gE ? flat(gS, gE) : NaN;
      for (let k = 1; k <= 4; k++) { await wait(16); tpe('pointermove', 31, fa[0], fa[1] + 5 * k); walkStep(); } const q1 = st.pos.slice(), got = flat(q0, q1); tpe('pointerup', 31, fa[0], fa[1] + 20); await stepFor(300);
      ok('twist then lift one finger: the other finger walks on from where it is, with no lurch (a 20px slide moves you no further than the ground it carries)', Number.isFinite(want) && want > 10 && got <= want * 1.2 + 30 && got < 500, `slide carries ${Math.round(want)}mm, moved ${Math.round(got)}mm`);
      st.pitch = 0; walkCam(); }
    go('alfresco'); closePanel(); hideCard(); await wait(200); walkStep(); const fl = scr(st.pos[0], st.pos[1] + 2500, (wkGround(st.pos[0], st.pos[1] + 2500, st.pos[2]) || { z: 150 }).z);      // the same spot on the paving the mouse glide test uses
    tpe('pointerdown', 31, fl[0], fl[1]); tpe('pointermove', 31, fl[0] + 30, fl[1]); tpe('pointerup', 31, fl[0] + 30, fl[1]); await wait(60); const afterDrag = !!wk.glide;
    tpe('pointerdown', 31, fl[0], fl[1]); tpe('pointerup', 31, fl[0], fl[1]); await wait(60); const tapGlide = !!wk.glide; wk.glide = null; await stepFor(1500);
    ok('drag: a drag never counts as a tap; a clean one-finger tap on the floor still glides there', !afterDrag && tapGlide, `after drag ${afterDrag}, tap ${tapGlide}, at ${fl.map(Math.round)}`);
    // the pool: walk in from the side, stand with your head out, walk back out. Nothing blocks you; the eye height moves no faster than RISE.
    const pb = new THREE.Box3().setFromObject(root.getObjectByName('poolWater')), xr = [pb.min.x / M, pb.max.x / M], yr = [-pb.max.z / M, -pb.min.z / M], mid = [(xr[0] + xr[1]) / 2, (yr[0] + yr[1]) / 2], wz = wkWater(...mid), across = xr[1] - xr[0] < yr[1] - yr[0];
    const start = across ? [xr[0] - 1500, mid[1]] : [mid[0], yr[0] - 1500], g0 = wkGround(start[0], start[1], wz) || { z: wz }; st.yaw = across ? -Math.PI / 2 : 0; st.pitch = -0.3;
    st.pos = [start[0], start[1], g0.z]; wk.g = null; wk.wz = null; wk.v = [0, 0]; walkCam(); walkStep(); const eye = () => persp.position.y / M;
    const walkFor = async (cond) => { const log = [[performance.now(), eye()]], step = async () => { await wait(50); walkStep(); log.push([performance.now(), eye()]); }; let extra = 3;      // part 10map: map-grab strokes (finger slides down) until cond, then three more, then 2s to settle
      for (let n = 0; n < 60 && extra > 0; n++) { if (cond()) extra--; tpe('pointerdown', 31, cx, gy); for (let k = 1; k <= 6; k++) { await wait(16); tpe('pointermove', 31, cx, gy + 10 * k); walkStep(); log.push([performance.now(), eye()]); } await step(); tpe('pointerup', 31, cx, gy + 60); await step(); }
      for (let t = 0; t < 2000; t += 50) await step();
      const e0 = log[0][1], e1 = log[log.length - 1][1], a = log.find((q) => Math.abs(q[1] - e0) > 20), b = log.find((q) => Math.abs(q[1] - e1) < 20); return a && b ? Math.round(b[0] - a[0]) : -1; };      // how long the eye took to sink (or rise): a jump would be about 0
    const eOut = eye(), j1 = await walkFor(() => wkWater(st.pos[0], st.pos[1]) != null), inW = wkWater(st.pos[0], st.pos[1]), eIn = eye();
    ok('pool: walk in from the side; you stand in the water with your eyes 350 above it, and sink in smoothly over more than half a second (no jump)', inW != null && Math.abs(eIn - (inW + WK.HEAD)) < 30 && j1 >= 600, `start eye ${Math.round(eOut)}, water ${inW && Math.round(inW)}, eye ${Math.round(eIn)}, sink took ${j1}ms, at ${st.pos.map(Math.round)}`);
    st.yaw += Math.PI; walkCam(); const j2 = await walkFor(() => wkWater(st.pos[0], st.pos[1]) == null), g2 = wkGround(st.pos[0], st.pos[1], wz);
    ok('pool: turn round and walk back out; you are on the paving at full eye height again, rising smoothly over more than half a second', wkWater(st.pos[0], st.pos[1]) == null && !!g2 && Math.abs(eye() - (g2.z + st.eye)) < 40 && j2 >= 600, `eye ${Math.round(eye())}, ground ${g2 && Math.round(g2.z)}, rise took ${j2}ms, at ${st.pos.map(Math.round)}`);
    st.pitch = 0; touchUI = t0; drClear(); go('alfresco'); walkStep(); }
  // part 12nav: touch in Overview (the view the page opens on) moves like a zoomed photo: one finger keeps the ground under it, two fingers twist to turn, pinch to zoom, slide together to tilt
  { const tpe = (type, id, x, y) => canvas.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: id === 41, clientX: x, clientY: y, buttons: type === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true }));
    const az = () => { const o = persp.position.clone().sub(orbit.target); return Math.atan2(o.x, o.z); }, pol = () => { const o = persp.position.clone().sub(orbit.target); return Math.acos(o.y / o.length()); }, dist = () => persp.position.distanceTo(orbit.target);
    const r = canvas.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.6; ot.v = null; go('overview'); closePanel(); hideCard(); await wait(100); orbit.update();
    const a0 = az(), p0 = pol(), g = otGround(cx, cy); tpe('pointerdown', 41, cx, cy); for (let k = 1; k <= 8; k++) tpe('pointermove', 41, cx + 6 * k, cy + 5 * k); const h = otGround(cx + 48, cy + 40); await wait(150); tpe('pointerup', 41, cx + 48, cy + 40); await wait(60);
    ok('overview, one finger: the drag moves the view, not spins it; the ground under the finger stays under it (within 0.05m)', !!g && !!h && g.distanceTo(h) < 0.05 && Math.abs(az() - a0) < 1e-6 && Math.abs(pol() - p0) < 1e-6 && $('#card').hidden && st.mode === 'orbit', `off ${g && h ? g.distanceTo(h).toFixed(3) : 'none'}m, turned ${(az() - a0).toFixed(4)}, card ${!$('#card').hidden}`);
    const ring = (ang, rad) => [[cx - Math.cos(ang) * rad, cy - Math.sin(ang) * rad], [cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad]], twist = async (pts) => { tpe('pointerdown', 41, ...pts[0][0]); tpe('pointerdown', 42, ...pts[0][1]); for (const [a, b] of pts.slice(1)) { tpe('pointermove', 41, ...a); tpe('pointermove', 42, ...b); } const e = pts[pts.length - 1]; tpe('pointerup', 42, ...e[1]); tpe('pointerup', 41, ...e[0]); await wait(60); };
    const a1 = az(), gm = otGround(cx, cy); await twist([0, 1, 2, 3, 4, 5, 6].map((k) => ring(0.05 * k, 80))); const turned = az() - a1, gm2 = otGround(cx, cy);
    ok('overview, two fingers: a clockwise twist turns the yard clockwise with them (0.3 rad), the ground between the fingers stays put, and it is never a tap', Math.abs(turned - 0.3) < 0.02 && !!gm && !!gm2 && gm.distanceTo(gm2) < 0.05 && $('#card').hidden, `turned ${turned.toFixed(3)}, moved ${gm && gm2 ? gm.distanceTo(gm2).toFixed(3) : 'none'}m`);
    const d0 = dist(); await twist([1, 1.2, 1.4, 1.6, 1.8, 2].map((s) => ring(0.3, 60 * s))); const d1 = dist(); ok('overview, pinch: spreading two fingers to twice as far apart zooms in to half the distance', Math.abs(d1 / d0 - 0.5) < 0.02, `${d0.toFixed(2)} to ${d1.toFixed(2)}m`);
    const p1 = pol(); await twist([0, 1, 2, 3, 4, 5].map((k) => [[cx - 50, cy - 100 + 12 * k], [cx + 50, cy - 100 + 12 * k]])); ok('overview, two fingers slid down together tilt the view to look more straight down', pol() < p1 - 0.05, `${p1.toFixed(3)} to ${pol().toFixed(3)}`);
    // 12 Dec part 12 tilt: a real thumb-and-finger slide is not perfect. Fingers 90px apart slide up 150px; both drift 20px sideways, the spacing opens 15px and one finger lags a little. It must still tilt.
    const p2 = pol(), d2 = dist(); await twist([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((k) => [[cx - 45 + 2 * k, cy + 60 - 15 * k], [cx + 45 + 3.5 * k, cy + 60 - 12 * k]]));
    ok('overview, an imperfect two-finger slide up (20px sideways drift, spacing 15px wider, one finger lagging) still tilts the view toward the horizon, with no zoom', pol() > p2 + 0.1 && Math.abs(dist() / d2 - 1) < 0.01, `tilt ${p2.toFixed(3)} to ${pol().toFixed(3)}, distance ${d2.toFixed(2)} to ${dist().toFixed(2)}m`);
    const p3 = pol(), d3 = dist(); await twist([0, 1, 2, 3, 4, 5, 6].map((k) => [[cx - 40 - 10 * k, cy + k], [cx + 40 + 10 * k, cy + 2 * k]]));
    ok('overview, a clear pinch (fingers 80px to 200px apart, drifting 6-12px down) zooms and does not tilt', Math.abs(pol() - p3) < 1e-6 && d3 / dist() > 2, `tilt ${p3.toFixed(3)} to ${pol().toFixed(3)}, distance ${d3.toFixed(2)} to ${dist().toFixed(2)}m`);
    go('overview'); }
    go('overview'); await wait(100);
    let nav = Object.getOwnPropertyDescriptor(navigator, 'standalone'), seen0 = null; try { seen0 = localStorage.getItem('cards-seen'); localStorage.removeItem('cards-seen'); } catch (e) { /* no storage */ }
    const wasForced = qs.get('cards') === '1'; Object.defineProperty(navigator, 'standalone', { value: true, configurable: true });
    ok('cards: from the home screen (standalone) they are not wanted on a first visit, and TOUR.land opens nothing', (wasForced || TOUR.want() === false) && (TOUR.shut(), TOUR.land(0), await wait(200), !TOUR.on()), `want ${TOUR.want()}, on ${TOUR.on()}`);
    TOUR.open(0, true); await wait(100); ok('cards: still open from Menu while standalone', TOUR.on(), `${TOUR.on()}`); TOUR.shut(); await wait(320);
    if (nav) Object.defineProperty(navigator, 'standalone', nav); else delete navigator.standalone;
    try { if (seen0 === null) localStorage.removeItem('cards-seen'); else localStorage.setItem('cards-seen', seen0); } catch (e) { /* no storage */ } }
  navigator.share = origShare; URL.createObjectURL = origCreate; HTMLAnchorElement.prototype.click = origA;
  return { pass: R.every((r) => r.pass), total: R.length, failed: R.filter((r) => !r.pass), all: R.map((r) => r.name), width: innerWidth, height: innerHeight, people: window.__peopleInfo };
}
let HS = null;      // the save-it sheet's controls, for the self-test
let TOUR = null;    // the how-it-works cards' controls, for the Menu row and the self-test
if (qs.get('check') || qs.get('shot')) checks().catch((e) => { $('#check-out').textContent = JSON.stringify({ error: String(e && e.stack || e) }); document.title = 'CHECKDONE'; });

// ---------- opening screen, fly-in, home-screen card ----------
{ const sp = $('#splash'), hs = $('#hs'), quick = qs.get('check') || qs.get('shot'), LS = (s, k, v) => { try { return v === undefined ? s.getItem(k) : s.setItem(k, v); } catch (e) { return null; } };
  // The save-it sheet (6 Dec, round 2). Phone: add to the home screen. Computer (no coarse pointer, or 900 wide or more): bookmark it.
  // It shows on every visit until the page runs from the home screen (or was installed) or Don't show again was pressed. Got it shuts it for this visit only.
  // ?pop=ios|android|desk shows it whatever the flags say (for checking).
  const ua = navigator.userAgent, q = qs.get('pop'), os = q === 'android' ? 'android' : q === 'ios' ? 'ios' : /Android/.test(ua) ? 'android' : 'ios';
  const standalone = () => !!navigator.standalone || matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches;
  const desk = () => q === 'desk' || (q !== 'ios' && q !== 'android' && (!matchMedia('(pointer:coarse)').matches || innerWidth >= 900));
  const want = () => !!q || (!standalone() && !LS(localStorage, 'hs-installed') && !LS(localStorage, 'hs-off') && !LS(sessionStorage, 'hs-closed'));
  let dp = null; addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); dp = e; hs.classList.add('can'); }); addEventListener('appinstalled', () => { LS(localStorage, 'hs-installed', '1'); shut(); });
  function shut() { hs.classList.remove('in'); document.body.classList.remove('hs'); setTimeout(() => { if (!hs.classList.contains('in')) hs.classList.remove('on'); }, 280); }
  function show(now, as) { const d = as ? as === 'desk' : desk();      // as: 'phone' or 'desk' forces the version (self-test)
    hs.dataset.d = d ? 'desk' : 'phone'; hs.dataset.os = os; hs.setAttribute('aria-labelledby', d ? 'hs-hd' : 'hs-h');
    const go = () => { if (tour.classList.contains('on')) return;      // never over the how-it-works cards
      document.body.classList.add('hs'); hs.classList.add('on'); if (now) hs.classList.add('in'); else requestAnimationFrame(() => requestAnimationFrame(() => hs.classList.add('in'))); };
    if (now) go(); else setTimeout(go, 2600); }
  hs.querySelector('.ok').onclick = () => { if (dp) { dp.prompt(); dp.userChoice.then((c) => { if (c.outcome === 'accepted') LS(localStorage, 'hs-installed', '1'); }); } LS(sessionStorage, 'hs-closed', '1'); shut(); };      // this visit only
  hs.querySelector('.never').onclick = () => { LS(localStorage, 'hs-off', '1'); shut(); };
  HS = { show, shut, want, desk };
  const homeCard = () => { if (want()) show(); };
  // The how-it-works cards (6 Dec): Benjamin's words (CARDS in data.js) on the same pale glass as the save-it sheet. First visit only, once the colour has spread and the controls are in.
  // That visit the save-it sheet stays away; its own rules apply from the next visit. Menu, More, How it works opens them again at card 1. ?cards=1 forces them on.
  // Shared links (at, cam), ?check and ?shot never open them by themselves. Let's go and Skip both shut them and leave Dad in the yard.
  const tour = $('#tour'), tN = $('#tour-n'), tH = $('#tour-h'), tB = $('#tour-b'), tX = tour.querySelector('.tx'), tD = $('#tour-dots'), tBack = tour.querySelector('.back'), tNext = tour.querySelector('.next'), tSkip = tour.querySelector('.skip');
  let ti = 0;
  const tourOn = () => tour.classList.contains('on');
  const tourWant = () => qs.get('cards') === '1' || (!standalone() && !qs.get('at') && !qs.get('cam') && !LS(localStorage, 'cards-seen'));      // never by themselves from the iPhone home screen (standalone); Menu still opens them
  function tourDraw() { const last = ti === CARDS.length - 1; tN.textContent = `${ti + 1} of ${CARDS.length}`; tH.textContent = CARDS[ti][0]; tB.textContent = CARDS[ti][1];
    tD.innerHTML = CARDS.map((_, k) => `<i class="${k === ti ? 'on' : ''}"></i>`).join(''); tNext.textContent = last ? 'Let\'s go' : 'Next'; tBack.hidden = !ti; tSkip.style.visibility = last ? 'hidden' : 'visible'; }
  function tourFit() {             // the title and text block takes the height of the tallest card at this width, so Back, Next and Skip stay put
    if (!tourOn()) return; tX.style.minHeight = ''; let m = 0; const keep = ti;
    for (ti = 0; ti < CARDS.length; ti++) { tH.textContent = CARDS[ti][0]; tB.textContent = CARDS[ti][1]; m = Math.max(m, tX.getBoundingClientRect().height); }
    ti = keep; tourDraw(); tX.style.minHeight = Math.ceil(m) + 'px'; }
  function tourOpen(k = 0, now) { shut(); closePanel(); hideCard(); toastOff(); ti = k; LS(localStorage, 'cards-seen', '1');
    tour.classList.add('on'); document.body.classList.add('tour'); tourDraw(); tourFit(); const rise = () => { if (tour.classList.contains('on')) tour.classList.add('in'); };
    if (now) rise(); else { void tour.offsetHeight; requestAnimationFrame(() => requestAnimationFrame(rise)); setTimeout(rise, 80); } }      // frames can stall in a hidden tab: the timer makes sure it rises
  function tourShut() { tour.classList.remove('in'); document.body.classList.remove('tour'); setTimeout(() => { if (!tour.classList.contains('in')) tour.classList.remove('on'); }, 280); }
  tNext.onclick = () => { if (ti < CARDS.length - 1) { ti++; tourDraw(); } else tourShut(); };
  tBack.onclick = () => { if (ti) { ti--; tourDraw(); } };
  tSkip.onclick = tourShut;
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && tour.classList.contains('in')) tourShut(); });
  addEventListener('resize', tourFit); if (document.fonts) document.fonts.ready.then(tourFit);
  function afterLanding(ms = 0) { if (tourWant()) setTimeout(() => tourOpen(0), ms); else homeCard(); }      // on a first visit the cards come instead of the save-it sheet
  TOUR = { open: tourOpen, shut: tourShut, want: tourWant, on: tourOn, land: afterLanding, get i() { return ti; } };
  // The opening (6 Dec, his pick "fine"): the live yard greyed out, the dog mark, one button. Loading pulses until the yard is ready, then Enter.
  // Enter: the button fades (0.4s) and colour spreads out from the button's centre in ~7px square cells with a ragged front, 3s, then the controls fade in. The camera does not move.
  // The grey is a CSS filter on the yard while it loads, then a grey copy of a rendered frame on #greyc (made again on resize); Enter punches cells out of that copy.
  const ov = $('#greyc'), og = ov && ov.getContext('2d', { willReadFrequently: true });
  const landed = () => { if (ov) ov.remove(); document.body.classList.remove('pre', 'grabbed'); orbit.enabled = st.mode === 'orbit'; if (sp) { if (quick && qs.get('check') !== 'selftest') sp.remove(); else { sp.classList.add('gone'); setTimeout(() => sp.remove(), 260); } } if (!quick) afterLanding(700); };
  if ((quick && qs.get('check') !== 'selftest') || !sp) landed();      // the self-test runs the opening itself; the other checks and ?shot skip it
  else { const t0 = performance.now(), b = $('#enter');
    const grab = () => { renderer.render(scene, camera); const w = canvas.width, h = canvas.height; ov.width = w; ov.height = h; og.globalCompositeOperation = 'source-over'; og.drawImage(canvas, 0, 0);      // read in the same task as the render, so the drawing buffer is still there
      const d = og.getImageData(0, 0, w, h), p = d.data;
      for (let i = 0; i < p.length; i += 4) { let y = 0.2126 * p[i] + 0.7152 * p[i + 1] + 0.0722 * p[i + 2]; y = (y - 127.5) * 0.62 + 127.5; y = Math.min(255, Math.max(0, y * 1.24)); p[i] = p[i + 1] = p[i + 2] = y; p[i + 3] = 255; }      // the same sums as the CSS filter, so the swap does not show
      og.putImageData(d, 0, 0); document.body.classList.add('grabbed'); };
    const regrab = () => requestAnimationFrame(() => { if (!sp.dataset.go && sp.classList.contains('ready')) grab(); });
    b.dataset.first = b.textContent + '|' + getComputedStyle(b).animationName;      // what the button showed at the very start, for the self-test
    let readied = false; const ready = () => { if (readied) return; readied = true; setTimeout(() => { try { grab(); } catch (e) { b.dataset.err = String(e); }      // if the copy fails the yard stays greyed by the CSS filter and Enter still works
      b.textContent = 'Enter'; b.removeAttribute('aria-busy'); sp.classList.add('ready'); addEventListener('resize', regrab); if (sp.dataset.want) { delete sp.dataset.want; setTimeout(() => b.click(), 30); } }, Math.max(0, 1100 - (performance.now() - t0))); };      // the button reads Loading and pulses until here; a press while loading is kept and acted on now
    requestAnimationFrame(() => requestAnimationFrame(ready)); setTimeout(ready, 1500);      // frames can stall in a hidden tab: the timer makes sure it comes
    if (qs.get('auto')) setTimeout(() => b.click(), +qs.get('auto'));      // test switch: press Enter by itself after this many ms
    // value noise and fbm for the ragged front (from the mock-up show/minimal-opening/?s=fine)
    const R = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
    const N = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), a = R(xi, yi), c1 = R(xi + 1, yi), c2 = R(xi, yi + 1), c3 = R(xi + 1, yi + 1); return a + (c1 - a) * u + (c2 - a) * v + (a - c1 - c2 + c3) * u * v; };
    const F = (x, y) => N(x, y) * 0.5 + N(x * 2.1, y * 2.1) * 0.27 + N(x * 4.3, y * 4.3) * 0.15 + N(x * 8.7, y * 8.7) * 0.08;
    const ease = (t) => t * t;      // creeps out, then speeds up to the edges: no slow tail on the last cells (his note, 6 Dec)
    b.onclick = () => { if (sp.dataset.go) return; if (!sp.classList.contains('ready')) { sp.dataset.want = '1'; return; } sp.dataset.go = '1'; removeEventListener('resize', regrab); sp.classList.add('go'); b.blur();
      if (matchMedia('(prefers-reduced-motion: reduce)').matches || st.mode !== 'orbit' || qs.get('at') || qs.get('cam')) { ov.style.transition = 'opacity .4s ease'; ov.style.opacity = '0'; setTimeout(landed, 420); return; }      // reduced motion, a shared link, or a standing or plan view: a plain 0.4s fade from grey to colour
      const r = b.getBoundingClientRect(), cols = Math.max(2, Math.round(innerWidth / 7)), rows = Math.max(2, Math.round(cols * innerHeight / innerWidth)), cx = (r.left + r.width / 2) / innerWidth * cols, cy = (r.top + r.height / 2) / innerHeight * rows, sc = 6 / cols, vals = new Float32Array(cols * rows); let lo = 1e9, hi = -1e9; sp.dataset.from = Math.round(r.left + r.width / 2) + ',' + Math.round(r.top + r.height / 2);      // where the colour starts, for the self-test
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const v = Math.hypot(x - cx, y - cy) / cols + (F(x * sc * 1.5, y * sc * 1.5) - 0.5) * 0.5 + (R(x, y) - 0.5) * 0.35; vals[y * cols + x] = v; if (v < lo) lo = v; if (v > hi) hi = v; }
      for (let i = 0; i < vals.length; i++) vals[i] = (vals[i] - lo) / (hi - lo);
      // each cell's reveal order is worked out once; each frame clears only the cells newly due, on whole device pixels (no seams), and the 3D render waits (the camera is still)
      const order = Array.from(vals.keys()).sort((p, q) => vals[p] - vals[q]), W = ov.width, H = ov.height, xs = new Int32Array(cols + 1), ys = new Int32Array(rows + 1), T = 3000, s0 = performance.now(); let k = 0, done = false;
      for (let x = 0; x <= cols; x++) xs[x] = Math.round(x * W / cols); for (let y = 0; y <= rows; y++) ys[y] = Math.round(y * H / rows);
      holdRender = true; window.__spread = { frames: [] };
      const end = () => { if (done) return; done = true; holdRender = false; landed(); };
      const step = (now) => { if (done) return; window.__spread.frames.push(now); const t = Math.min(1, (now - s0) / T), prog = t >= 1 ? 2 : ease(t);
        while (k < order.length && vals[order[k]] < prog) { const i = order[k++], x = i % cols, y = (i - x) / cols; og.clearRect(xs[x], ys[y], xs[x + 1] - xs[x], ys[y + 1] - ys[y]); }
        if (t < 1) requestAnimationFrame(step); else end(); };
      requestAnimationFrame(step); setTimeout(end, T + 500); }; } }      // frames can stall in a hidden tab: the timer still lands it
