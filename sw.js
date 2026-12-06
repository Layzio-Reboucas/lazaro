// Oakley CO — versão 20261206-1221
const CACHE='oak-20261206-1221';
const ARQ=['./','index.html','manifest.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQ)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('oak-')&&k!==CACHE&&k!=='oak-mapa').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(u.origin===location.origin){ // app: rede primeiro (pega a atualização do dia), cache se estiver sem internet
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));return}
  if(/basemaps\.cartocdn\.com|tile\.openstreetmap\.org|arcgisonline\.com/.test(u.hostname)){ // fundo do mapa: guarda o que já foi visto para usar offline
    e.respondWith(caches.open('oak-mapa').then(c=>c.match(e.request).then(h=>h||fetch(e.request).then(r=>{if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r}))))}
});
