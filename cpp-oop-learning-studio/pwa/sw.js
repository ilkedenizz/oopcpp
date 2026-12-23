// Service Worker: siteyi cihazda saklar, böylece internet yokken de açılır.
// SURUM ve DOSYALAR derleme sırasında build.mjs tarafından doldurulur.
const SURUM = '__SURUM__';
const DOSYALAR = __DOSYALAR__;
const AD = 'cpp-oop-' + SURUM;

self.addEventListener('install', e => e.waitUntil(
  caches.open(AD).then(c => c.addAll(DOSYALAR.map(u => new Request(u, { cache: 'reload' }))))
));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('cpp-oop-') && k !== AD) await caches.delete(k);
  await self.clients.claim();
})()));
// Yeni sürüm, kullanıcı "Yenile" deyince veya bütün sekmeler kapanınca devreye girer
self.addEventListener('message', e => { if (e.data === 'gec') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const kok = new URL('./', self.registration.scope).pathname;
  const ad = u.pathname === kok || u.pathname === kok + 'index.html' ? './' : u.pathname.startsWith(kok) ? u.pathname.slice(kok.length) : null;
  // Derleyicinin 25 MB'lık parçaları listede yoktur; onları derle.js kendisi saklar
  if (ad === null || !DOSYALAR.includes(ad)) return;
  e.respondWith(caches.open(AD).then(c => c.match(new URL(ad, self.registration.scope))).then(r => r || fetch(e.request)));
});
