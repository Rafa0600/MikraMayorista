// Mikra Mayorista — service worker (para instalarla como app)
// La página SIEMPRE se baja de internet (nunca queda vieja); la copia guardada
// se usa solo sin conexión. El catálogo (workers.dev) y las fotos van directo.
const CACHE = (self.location.pathname.includes("/MikraMayorista/") || /mikra\.com\.ar$/.test(self.location.hostname)) ? "mikra-mayorista-clave-v1" : "mikra-mayorista-v1";
const ARCHIVOS = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mikra-mayorista') && k !== CACHE).map(k => caches.delete(k))))   // solo las suyas: en rafa0600.github.io viven otras apps
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-store' }).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
