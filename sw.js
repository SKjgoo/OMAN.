/* Service worker: يتيح استخدام الموقع دون إنترنت بعد أول زيارة */
const VER = 'oman-v180';
const CORE = ["./", "about.html", "community.html", "js/community.js", "account.html", "js/account.js", "adventure.html", "chat.html", "crafts.html", "destination.html", "destinations.html", "eco.html", "governorates.html", "history.html", "index.html", "map.html", "plan.html", "planner.html", "plus.html", "js/plus.js", "js/plus-core.js", "js/social.js", "js/reviews.js", "js/dest-extras.js", "js/wx-i18n.js", "partners.html", "hospitals.html", "fun.html", "ferry.html", "offline.html", "js/offline.js", "access.html", "js/access.js", "js/access-data.js", "js/fun.js", "js/fun-data.js", "js/hospitals.js", "js/hospitals-data.js", "js/partners.js", "js/planner.js", "safety.html", "sos.html", "trip.html", "vr.html", "css/style.css", "favicon.svg", "manifest.webmanifest", "apple-touch-icon.png", "images/icon-192.png", "images/home-bg.jpg", "images/hero.jpg", "images/sultanate.jpg", "images/governorates-map.jpg", "images/musandam-fjords.jpg", "images/destinations-bg.jpg", "images/trip-bg.jpg", "images/adventure-bg.jpg", "images/eco-bg.jpg", "images/safety-bg.jpg", "images/vr-bg.jpg", "images/plan-bg.jpg", "images/sos-bg.jpg", "images/crafts-bg.jpg", "images/intro.gif", "images/intro-wide.gif", "js/intro.js", "images/customer-service.png", "js/about.js", "js/adventure-data.js", "js/adventure.js", "js/chat-kb.js", "js/chat.js", "js/common.js", "js/appfx.js", "settings.html", "js/settings.js", "js/craft3d.js", "js/khanjar-view.js", "images/khanjar/k0.webp", "images/khanjar/k1.webp", "images/khanjar/k2.webp", "images/khanjar/k3.webp", "images/khanjar/k4.webp", "images/khanjar/k5.webp", "images/khanjar/k6.webp", "images/khanjar/k7.webp", "images/khanjar/k8.webp", "js/crafts-data.js", "js/crafts-extra.js", "js/crafts.js", "js/data.js", "js/dest-apply.js", "js/text-edits.js", "data/text-edits.js", "data/dest-extra.js", "js/emergency.js", "programs.html", "js/programs.js", "js/community-programs.js", "js/currency.js", "js/destination.js", "js/destinations.js", "js/eco.js", "js/exif.js", "js/gallery-data.js", "js/gov-details.js", "js/governorates.js", "js/history-data.js", "js/history.js", "js/home.js", "js/i18n.js", "js/i18n-menu.js", "js/i18n-en.js", "js/i18n-de.js", "js/i18n-fr.js", "js/i18n-hi.js", "js/i18n-ru.js", "js/i18n-ur.js", "js/i18n-zh-CN.js", "js/i18n-es.js", "js/i18n-it.js", "js/i18n-tr.js", "js/i18n-id.js", "js/i18n-ja.js", "js/i18n-ko.js", "js/i18n-bn.js", "js/i18n-ml.js", "js/i18n-fa.js", "js/lodging-data.js", "js/map.js", "js/mapcore.js", "js/places.js", "js/qr.js", "js/risk.js", "js/safety-data.js", "js/safety.js", "js/site-config.js", "js/sos.js", "js/sources.js", "js/trip-plan.js", "js/trip.js", "js/voice.js", "js/vr.js"];
const TILES = 'oman-tiles';
const CDN = /^https:\/\/(unpkg\.com|cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com)\//;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VER).then((c) => Promise.all(CORE.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VER && k !== TILES).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

async function networkFirst(req) {
  const c = await caches.open(VER);
  try { const r = await fetch(req); if (r && r.ok) c.put(req, r.clone()); return r; }
  catch (e) {
    return (await c.match(req, { ignoreSearch: true })) || (req.mode === 'navigate' ? await c.match('index.html') : Response.error());
  }
}
async function cacheFirst(req) {
  const c = await caches.open(VER);
  const hit = await c.match(req);
  if (hit) return hit;
  try { const r = await fetch(req); if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; } catch (e) { return Response.error(); }
}
async function staleWhileRevalidate(req) {
  const c = await caches.open(VER);
  const hit = await c.match(req);
  const net = fetch(req).then((r) => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()); return r; }).catch(() => hit);
  return hit || net;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    if (/\/osm\//.test(url.pathname)) return e.respondWith(caches.open(TILES).then((c) => c.match(req)).then((h) => h || fetch(req))); /* بلاطات الخرائط المحفوظة للاستخدام دون إنترنت */
    if (/\/videos\//.test(url.pathname)) return; /* الفيديو يحتاج Range: نتركه للمتصفح */
    if (/\/images\//.test(url.pathname)) return e.respondWith(cacheFirst(req));
    return e.respondWith(networkFirst(req));
  }
  if (CDN.test(req.url)) return e.respondWith(staleWhileRevalidate(req));
});

/* رسالة من الصفحة: جهّز صور الوجهات للاستخدام دون إنترنت */
self.addEventListener('message', async (e) => {
  if (!e.data || e.data.type !== 'precache') return;
  const c = await caches.open(VER);
  let done = 0;
  for (const u of e.data.urls) {
    try { if (!(await c.match(u))) { const r = await fetch(u); if (r.ok) await c.put(u, r); } } catch (x) { /* تجاهل */ }
    done++;
    if (e.source) e.source.postMessage({ type: 'progress', done, total: e.data.urls.length });
  }
});
