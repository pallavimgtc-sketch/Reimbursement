// Malani Operations: lets Android install the app. Always loads the newest version when online.
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r).then(res=>{if(r.mode==='navigate'){const c=res.clone();caches.open('malani').then(x=>x.put('./',c))}return res}).catch(()=>caches.match(r.mode==='navigate'?'./':r)))});
