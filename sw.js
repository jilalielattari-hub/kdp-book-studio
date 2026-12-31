const CACHE='kdp-studio-v10';
const ASSETS=['./','./index.html','./privacy.html','./manifest.webmanifest','./icons/icon-192.png?v=10','./icons/icon-512.png?v=10','./icons/maskable-512.png?v=10','./assets/dino-world-cover.webp','./assets/dino-world-coloring-page.webp','./assets/ocean-animals-coloring-page.webp','./assets/farm-animals-coloring-page.webp','./assets/space-planets-coloring-page.webp','./assets/mandala-coloring-page.webp'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.mode==='navigate'){e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put('./index.html',c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));return}
e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
