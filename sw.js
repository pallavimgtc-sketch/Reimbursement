// Malani Operations: lets Android install the app, and rings lock-screen alerts. Always loads the newest version when online.
const ACK='https://kgdfrniuyjrrvsbqfwim.supabase.co/functions/v1/push-ack';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(fetch(r).then(res=>{if(r.mode==='navigate'){const c=res.clone();caches.open('malani').then(x=>x.put('./',c))}return res}).catch(()=>caches.match(r.mode==='navigate'?'./':r)))});
self.addEventListener('push',e=>{let d={};try{d=e.data?e.data.json():{}}catch{d={body:e.data&&e.data.text()}}
 const ring=!!d.ring,title=(ring?'🔔 ':'')+(d.title||'Malani');
 e.waitUntil(Promise.all([
  self.registration.showNotification(title,{body:(d.body||'')+(ring&&d.round>1?` (reminder ${d.round})`:''),icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||'malani',renotify:true,requireInteraction:true,silent:false,
   vibrate:ring?[1200,400,1200,400,1200,400,1200,400,1200]:[400,150,400],actions:ring?[{action:'come',title:'🏃 I am coming'}]:[],data:{url:d.url||'./',tag:d.tag||'',ring}}),
  self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>L.forEach(c=>c.postMessage({type:'malani-ring',title:d.title,body:d.body,url:d.url,tag:d.tag,ring})))]))});
self.addEventListener('notificationclick',e=>{e.notification.close();const dt=e.notification.data||{},come=dt.ring&&dt.tag&&(e.action==='come'||!e.action)&&/^#today/.test(dt.url||''),u=new URL(come?'#come-'+dt.tag:(dt.url||'./'),self.registration.scope).href;
 const ack=Promise.resolve(); // the alert keeps ringing until the sales executive and reception both confirm in the app
 e.waitUntil(Promise.all([ack,self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{for(const c of L){if(come)c.postMessage({type:'malani-come',tag:dt.tag});if('focus'in c){c.navigate&&c.navigate(u).catch(()=>{});return c.focus()}}return self.clients.openWindow(u)})]))});
