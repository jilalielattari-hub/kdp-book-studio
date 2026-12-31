const CACHE='kdp-studio-v13';
const ASSETS=['./','./index.html','./privacy.html','./manifest.webmanifest','./creator.js','./icons/icon-192.png?v=10','./icons/icon-512.png?v=10','./icons/maskable-512.png?v=10','./assets/dino-world-cover.webp','./assets/dino-world-coloring-page.webp','./assets/ocean-animals-coloring-page.webp','./assets/farm-animals-coloring-page.webp','./assets/space-planets-coloring-page.webp','./assets/mandala-coloring-page.webp'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  // Only handle same-origin GET; never intercept cross-origin, POST, or credentials-bearing requests.
  if(e.request.method!=='GET'||url.origin!==self.location.origin)return;
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).then(r=>{
      // Cache only successful app-shell navigations, under their own path (privacy must not overwrite index).
      if(r.ok&&(url.pathname.endsWith('/')||url.pathname.endsWith('/index.html'))){
        const c=r.clone();caches.open(CACHE).then(x=>x.put('./index.html',c));
      }
      return r;
    }).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(resp=>{
    if(resp.ok&&resp.type==='basic'){const c=resp.clone();caches.open(CACHE).then(x=>x.put(e.request,c));}
    return resp;
  })));
});
