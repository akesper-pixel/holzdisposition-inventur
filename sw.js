/* MaterialControl Mobile V4.6.0 TEST – Offline */
const CACHE = 'holzdisposition-mobile-v4-6-0-materialcontrol-icon2-test';
const scope = new URL(self.registration.scope);
const page = new URL('index.html', scope).href;
const assets = ['manifest.webmanifest','icon-192.png','icon-512.png'].map(p=>new URL(p,scope).href);
self.addEventListener('install', event => {
  event.waitUntil((async()=>{
    const cache = await caches.open(CACHE);
    await cache.add(new Request(page,{cache:'reload'}));
    await Promise.allSettled(assets.map(p=>cache.add(new Request(p,{cache:'reload'}))));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async()=>{
    await Promise.all((await caches.keys()).filter(k=>k.startsWith('holzdisposition-mobile-') && k!==CACHE).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req=event.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.origin!==scope.origin) return;
  if(req.mode==='navigate' && (url.pathname===scope.pathname || url.pathname===new URL(page).pathname)) {
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try {
        const response=await fetch(req,{cache:'no-store'});
        if(!response.ok) throw Error('HTTP '+response.status);
        if(response.type==='basic') await cache.put(page,response.clone());
        return response;
      } catch {return (await cache.match(page)) || Response.error();}
    })());
  } else if(assets.includes(url.href)) {
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      const cached=await cache.match(req);
      if(cached) return cached;
      try {const response=await fetch(req);if(response.ok && response.type==='basic') await cache.put(req,response.clone());return response;} catch {return Response.error();}
    })());
  }
});

// V4.6.0
