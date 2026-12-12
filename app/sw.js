importScripts('./assets.js')
const prefix='ev-web-'+self.registration.scope
const key=prefix+version
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(cache=>cache.addAll(assets))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==key)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 e.respondWith(caches.open(key).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
})
