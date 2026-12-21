// ATWork: Offline-Speicher der App-Dateien.
// WICHTIG: Der Speicher ist fest. Die App-Dateien werden nur beim ersten Mal geladen
// und danach NIE von selbst erneuert. Eine neue Version kommt nur, wenn der Nutzer
// unter Mehr → Updates auf „Jetzt laden“ tippt (die App leert dann den Speicher).
// Darum die Zahl bei CACHE bei neuen Versionen NICHT mehr erhöhen.
const CACHE = 'atwork-fest';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'logo-start.png'];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(async c => {
      // Nur holen, was noch fehlt. Schon gespeicherte Dateien bleiben, wie sie sind.
      for (const f of FILES) {
        if (!(await c.match(f))) {
          const res = await fetch(new Request(f, { cache: 'reload' }));
          if (!res.ok) throw new Error('laden fehlgeschlagen: ' + f);
          await c.put(f, res);
        }
      }
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Immer zuerst aus dem Speicher, keine Erneuerung im Hintergrund.
// Nur was noch nicht im Speicher ist, geht ins Netz.
// version.json (Update-Prüfung) und Anfragen mit cache 'no-store' gehen immer direkt ins Netz.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return; // Anfragen an den Server der Sicherung gehen direkt ins Netz
  if (url.pathname.endsWith('/version.json') || e.request.cache === 'no-store' || e.request.cache === 'reload') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit => {
      if (hit) return hit;
      return fetch(e.request).then(res => {
        if (res && res.ok && !url.search) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      });
    })
  );
});
