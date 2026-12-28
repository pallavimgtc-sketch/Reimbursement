// Malani Operations: lets Android install the app, and shows lock-screen notifications. Always loads the newest version when online.
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r).then(res=>{if(r.mode==='navigate'){const c=res.clone();caches.open('malani').then(x=>x.put('./',c))}return res}).catch(()=>caches.match(r.mode==='navigate'?'./':r)))});
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch{d={body:e.data&&e.data.text()}}
 e.waitUntil(self.registration.showNotification(d.title||'Malani',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||'malani',renotify:true,requireInteraction:true,vibrate:[300,120,300,120,300],data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL(e.notification.data&&e.notification.data.url||'./',self.registration.scope).href;
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{for(const c of L){if('focus'in c){c.navigate&&c.navigate(u);return c.focus()}}return self.clients.openWindow(u)}))});
