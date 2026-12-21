const CACHE='troggoth-pwa-v19';
const FILES=['index.html','data.js'];
const ASSETS=['manifest.webmanifest','icon-192.png','icon-512.png'];
const absolute=path=>new URL(path,self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(FILES.map(path=>new Request(absolute(path),{cache:'reload'})));
 await Promise.allSettled(ASSETS.map(path=>cache.add(new Request(absolute(path),{cache:'reload'}))));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith('troggoth-pwa-')&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'){
  event.respondWith((async()=>{
   try{const response=await fetch(req,{cache:'reload'});if(response.ok)return response;throw Error('navigation failed')}
   catch(err){return (await caches.match(new URL('./index.html', self.registration.scope)))||Response.error()}
  })());return;
 }
 if([...FILES,...ASSETS].some(path=>u.pathname===new URL(absolute(path)).pathname)){
  event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(absolute(u.pathname.split('/').pop())))||fetch(req)));
 }
});
