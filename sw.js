// Zeiterfassung: Offline-Speicher der App-Dateien.
// Bei einer neuen App-Version die Zahl bei CACHE erhöhen.
const CACHE = 'zeiterfassung-v53';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'logo-start.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Erst aus dem Speicher, im Hintergrund erneuern. So startet die App ohne Netz,
// und eine neue Version gilt beim nächsten Öffnen.
// version.json (Update-Prüfung) und Anfragen mit cache 'no-store' gehen immer direkt ins Netz.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // Anfragen an den Server der Sicherung gehen direkt ins Netz
  if (url.pathname.endsWith('/version.json') || e.request.cache === 'no-store' || e.request.cache === 'reload') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => {
      const net = fetch(url.href, { cache: 'no-cache' }).then(res => {
        if (res && res.ok && url.origin === location.origin && !url.search) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
