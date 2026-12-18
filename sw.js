// FinanzNavigator: Die App startet immer die zuletzt bestätigte Version aus dem Speicher des Geräts.
// Eine neue Version lädt sie erst nach „Jetzt laden“ (Adresse mit ?v=…). Notausgang: Adresse mit ?neu.
// Nur die App-Seite selbst wird gespeichert; Daten, version.json und alles andere gehen unverändert durchs Netz.
const CACHE = 'finanznavigator-app';
const KEY = new URL('__app', self.registration.scope).href;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || req.mode !== 'navigate') return;
  const url = new URL(req.url);
  const scope = new URL(self.registration.scope);
  if (url.origin !== scope.origin || (url.pathname !== scope.pathname && url.pathname !== scope.pathname + 'index.html')) return;
  e.respondWith(serve(url));
});

async function fresh() {
  const r = await fetch(self.registration.scope, { cache: 'no-store' });
  if (r.ok) await (await caches.open(CACHE)).put(KEY, r.clone());
  return r;
}

async function serve(url) {
  const cache = await caches.open(CACHE);
  const wanted = url.searchParams.has('v') || url.searchParams.has('neu');
  if (!wanted) {
    const hit = await cache.match(KEY);
    if (hit) return hit;
  }
  try {
    return await fresh();
  } catch {
    return (await cache.match(KEY)) || Response.error();
  }
}
