// Prima la rete, così l'app è sempre aggiornata; senza rete usa l'ultima copia dei file del sito.
// Non salva mai dati degli utenti: Supabase è su un altro indirizzo e non passa da qui.
const CACHE = 'stadium-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', event => event.waitUntil((async () => {
  for(const name of await caches.keys()) if(name !== CACHE) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const {request} = event;
  const url = new URL(request.url);
  if(request.method !== 'GET' || url.origin !== location.origin) return;
  const key = url.origin + (url.pathname === '/index.html' ? '/' : url.pathname);
  event.respondWith((async () => {
    try {
      const response = await fetch(request);
      if(response.ok && !response.redirected && response.type === 'basic'){
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE).then(cache => cache.put(key, copy)).catch(() => {}));
      }
      return response;
    } catch(error) {
      const saved = await caches.match(key);
      if(saved) return saved;
      throw error;
    }
  })());
});
