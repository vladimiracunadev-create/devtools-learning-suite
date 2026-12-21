// Red primero con respaldo en caché: nunca deja contenido obsoleto cuando hay servidor.
const CACHE = 'sat-0.2.0';
const SHELL = ['./', 'index.html', 'assets/styles.css', 'js/app.js', 'js/engine.js', 'js/store.js', 'js/data.js', 'js/diagram.js', 'js/ui.js',
  'js/exam.js', 'js/views-learn.js', 'manifest.webmanifest', 'js/views-study.js', 'js/views-content.js', 'js/views-lab.js', 'data/index.json'];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const index = await (await fetch('data/index.json', { cache: 'no-store' })).json();
    await cache.addAll([...SHELL, ...index.offline]);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('sat-') && key !== CACHE) await caches.delete(key);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      // Revalida siempre con el servidor: evita mezclar versiones por la caché HTTP.
      const response = await fetch(new Request(event.request, { cache: 'no-cache' }));
      if (response.ok) cache.put(event.request, response.clone());
      return response;
    } catch (error) {
      const hit = await cache.match(event.request, { ignoreSearch: true });
      if (hit) return hit;
      throw error;
    }
  })());
});
