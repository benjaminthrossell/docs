// Travel subs offline copy + kill switch. Claude's code, 3 Dec 2026 (PART 6). build_c.py fills 8d6ee92fd7, ["./img/0hZboUNuogA.jpg", "./img/2OaqZ-QAiYw.jpg", "./img/2PK6sh1Id5Q.jpg", "./img/2fmxGGtdbog.jpg", "./img/2wxdLcxQjHI.jpg", "./img/4-qkLYDckys.jpg", "./img/4m2L2dcmol8.jpg", "./img/4p1rlb91fuY.jpg", "./img/5dOcHKTIWzY.jpg", "./img/71C5HH3dKVE.jpg", "./img/7eAkXP5pr_I.jpg", "./img/7oRwqK6sfdk.jpg", "./img/8GVCO0oklnI.jpg", "./img/9ATyxEznRRk.jpg", "./img/9XyOPyMot3c.jpg", "./img/9yoySai9DuI.jpg", "./img/C3rOt9IP7ic.jpg", "./img/CGklM00rO9o.jpg", "./img/DXgoWK1pSwg.jpg", "./img/FNSdxuQrUGg.jpg", "./img/GNuJJxTZEHg.jpg", "./img/GrQ7Sf82epQ.jpg", "./img/Hzhyjhq9tQo.jpg", "./img/I5IPPlLtNo0.jpg", "./img/Jc_1JUhvZlo.jpg", "./img/KKewLL_8lzM.jpg", "./img/LtTcXXgeRYo.jpg", "./img/Oi8Ww1liTdo.jpg", "./img/Ok-QVFatuk8.jpg", "./img/Pa8Mls8saXc.jpg", "./img/PnCtfRqmeS4.jpg", "./img/Q6PHAI7rb4g.jpg", "./img/QtoZv3ILJLs.jpg", "./img/QzAd83sWNAg.jpg", "./img/So0SvqXjpUc.jpg", "./img/U9M8dsoRYzU.jpg", "./img/UaOihwxIaKw.jpg", "./img/V5z2ZAavcXw.jpg", "./img/Wl0tJmZ1ulo.jpg", "./img/XARFPzMnEJU.jpg", "./img/_FfCWr4B6z8.jpg", "./img/am9l0Ew2sQ4.jpg", "./img/bgtbw_BPYOg.jpg", "./img/c1M3cz35q9o.jpg", "./img/ckOKTSnOCx0.jpg", "./img/eJpP15auXiM.jpg", "./img/fpPkZxEDL1U.jpg", "./img/gfEyrmxbCbw.jpg", "./img/hRKlB9QTmIo.jpg", "./img/iT_oaf3k0Xw.jpg", "./img/j0VBFFNsTBw.jpg", "./img/lKEtVTmvFCE.jpg", "./img/q3mPrNeYwg8.jpg", "./img/qLM-1hpi-BY.jpg", "./img/r7ezSWy69Hc.jpg", "./img/rR1efh-33AQ.jpg", "./img/rihH-UI1zDM.jpg", "./img/sVFoWiE7CW8.jpg", "./img/toHfpKStJ48.jpg", "./img/w0V16aFZVSE.jpg", "./img/wIPJvBQs7RA.jpg", "./img/woN65rSgFPI.jpg", "./img/xemypUWoZlk.jpg"] and ./ (./c-nike.html here; ./ when deployed as index.html) into sw.js.
// Page: network first. Online = live page. Live page gone (404/410) = saved copy wiped, gone page shown. Offline = saved copy.
// Stills and icons: saved copy first.
var V = 'travel-subs-8d6ee92fd7';
var PAGE = new URL('./', self.registration.scope).href;
var KEEP = ['./', './manifest.json', './app/app-icon-180.png', './app/app-icon-192.png', './app/app-icon-512.png', './app/app-icon-512-maskable.png'].concat(["./img/0hZboUNuogA.jpg", "./img/2OaqZ-QAiYw.jpg", "./img/2PK6sh1Id5Q.jpg", "./img/2fmxGGtdbog.jpg", "./img/2wxdLcxQjHI.jpg", "./img/4-qkLYDckys.jpg", "./img/4m2L2dcmol8.jpg", "./img/4p1rlb91fuY.jpg", "./img/5dOcHKTIWzY.jpg", "./img/71C5HH3dKVE.jpg", "./img/7eAkXP5pr_I.jpg", "./img/7oRwqK6sfdk.jpg", "./img/8GVCO0oklnI.jpg", "./img/9ATyxEznRRk.jpg", "./img/9XyOPyMot3c.jpg", "./img/9yoySai9DuI.jpg", "./img/C3rOt9IP7ic.jpg", "./img/CGklM00rO9o.jpg", "./img/DXgoWK1pSwg.jpg", "./img/FNSdxuQrUGg.jpg", "./img/GNuJJxTZEHg.jpg", "./img/GrQ7Sf82epQ.jpg", "./img/Hzhyjhq9tQo.jpg", "./img/I5IPPlLtNo0.jpg", "./img/Jc_1JUhvZlo.jpg", "./img/KKewLL_8lzM.jpg", "./img/LtTcXXgeRYo.jpg", "./img/Oi8Ww1liTdo.jpg", "./img/Ok-QVFatuk8.jpg", "./img/Pa8Mls8saXc.jpg", "./img/PnCtfRqmeS4.jpg", "./img/Q6PHAI7rb4g.jpg", "./img/QtoZv3ILJLs.jpg", "./img/QzAd83sWNAg.jpg", "./img/So0SvqXjpUc.jpg", "./img/U9M8dsoRYzU.jpg", "./img/UaOihwxIaKw.jpg", "./img/V5z2ZAavcXw.jpg", "./img/Wl0tJmZ1ulo.jpg", "./img/XARFPzMnEJU.jpg", "./img/_FfCWr4B6z8.jpg", "./img/am9l0Ew2sQ4.jpg", "./img/bgtbw_BPYOg.jpg", "./img/c1M3cz35q9o.jpg", "./img/ckOKTSnOCx0.jpg", "./img/eJpP15auXiM.jpg", "./img/fpPkZxEDL1U.jpg", "./img/gfEyrmxbCbw.jpg", "./img/hRKlB9QTmIo.jpg", "./img/iT_oaf3k0Xw.jpg", "./img/j0VBFFNsTBw.jpg", "./img/lKEtVTmvFCE.jpg", "./img/q3mPrNeYwg8.jpg", "./img/qLM-1hpi-BY.jpg", "./img/r7ezSWy69Hc.jpg", "./img/rR1efh-33AQ.jpg", "./img/rihH-UI1zDM.jpg", "./img/sVFoWiE7CW8.jpg", "./img/toHfpKStJ48.jpg", "./img/w0V16aFZVSE.jpg", "./img/wIPJvBQs7RA.jpg", "./img/woN65rSgFPI.jpg", "./img/xemypUWoZlk.jpg"]);
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return Promise.all(KEEP.map(function (u) { return c.add(u).catch(function () {}); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('travel-subs-') === 0 && k !== V; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
function gone() {
  return caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('travel-subs-') === 0; }).map(function (k) { return caches.delete(k); })); })
    .then(function () { return self.registration.unregister(); });
}
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(function (res) {
      var u = r.url.split(/[?#]/)[0];
      if ((res.status === 404 || res.status === 410) && (u === PAGE || u === self.registration.scope)) { e.waitUntil(gone()); return res; }
      if (res.ok) { var copy = res.clone(); e.waitUntil(caches.open(V).then(function (c) { return c.put(r.url === PAGE ? PAGE : r.url, copy); })); }
      return res;
    }).catch(function () { return caches.match(r, {ignoreSearch: true}).then(function (m) { return m || caches.match(PAGE); }).then(function (m) { return m || Response.error(); }); }));
    return;
  }
  e.respondWith(caches.match(r).then(function (m) { return m || fetch(r); }));
});
