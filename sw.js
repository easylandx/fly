// FlySim2 service worker: network first, cached copy when offline.
const PREFIX='flysim2-', CACHE=PREFIX+'347b58dc';
const FILES=["./", "index.html", "manifest.webmanifest", "cover.jpg", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "favicon-32.png"];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  // only remove FlySim2's own old caches: other apps share this domain
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET'||!url.href.startsWith(self.registration.scope))return;
  e.respondWith(fetch(e.request).then(res=>{
    if(res.ok){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(e.request,copy)));}
    return res;
  }).catch(async()=>{
    const c=await caches.open(CACHE);
    return (await c.match(e.request,{ignoreSearch:true}))||(e.request.mode==='navigate'?c.match('./'):Response.error());
  }));
});
