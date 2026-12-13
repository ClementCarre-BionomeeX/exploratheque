// SPDX-License-Identifier: LGPL-3.0-or-later
// Service worker de L'Exploratheque : « le réseau d'abord ».
// À chaque chargement, on redemande les fichiers au serveur (sans le cache de 10 minutes de GitHub Pages),
// donc une correction mise en ligne se voit tout de suite. Sans Internet, on se sert de la copie gardée.
const CACHE = 'exploratheque-v2'; // changer le numéro quand on veut que les appareils reprennent tout
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const nom of await caches.keys()) if (nom !== CACHE) await caches.delete(nom);
  await self.clients.claim();
})()));
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    try {
      const rep = await fetch(req, { cache: 'no-cache' });
      if (rep.ok) { const c = await caches.open(CACHE); c.put(req, rep.clone()); }
      return rep;
    } catch {
      const copie = await caches.match(req);
      if (copie) return copie;
      throw new Error('hors ligne');
    }
  })());
});
