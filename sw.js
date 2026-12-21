const CACHE='troggoth-pwa-v18-db1';
const CORE=['index.html','units_de.json'];
const ASSETS=['manifest.webmanifest','icon-192.png','icon-512.png'];
const absolute=path=>new URL(path,self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(CORE.map(path=>new Request(absolute(path),{cache:'reload'})));
 // The existing icon and manifest files are optional for an update package.
 await Promise.allSettled(ASSETS.map(path=>cache.add(new Request(absolute(path),{cache:'reload'}))));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys();
 await Promise.all(keys.filter(k=>k.startsWith('troggoth-pwa-')&&k!==CACHE).map(k=>caches.delete(k)));
 await self.clients.claim();
})()));
async function networkFirst(req,key){
 const cache=await caches.open(CACHE);
 try{
  const response=await fetch(req,{cache:'no-store'});
  if(!response.ok)throw Error('HTTP '+response.status);
  await cache.put(key,response.clone());
  return response;
 }catch(error){return (await cache.match(key))||Response.error();}
}
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(self.registration.scope))return;
 if(req.mode==='navigate'){
  event.respondWith(networkFirst(req,absolute('index.html')));return;
 }
 if(u.pathname===new URL(absolute('units_de.json')).pathname){
  event.respondWith(networkFirst(req,absolute('units_de.json')));return;
 }
 if(ASSETS.some(path=>u.pathname===new URL(absolute(path)).pathname)){
  event.respondWith(caches.open(CACHE).then(async cache=>(await cache.match(req))||fetch(req))); 
 }
});
