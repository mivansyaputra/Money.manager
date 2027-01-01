// Naikkan VERSI setiap kali ada file yang diubah
const VERSI = 'dompetku-v7';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'anim.js', 'gsap.min.js', 'ScrollTrigger.min.js', 'motion.js', 'lenis.min.js', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSI).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('dompetku-') && n !== VERSI).map(n => caches.delete(n)))).then(() => clients.claim())));
self.addEventListener('message', e => { if (e.data === 'update') skipWaiting(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(VERSI).then(c => c.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request))));
});
