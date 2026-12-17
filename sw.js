/* Service Worker: hält die App und die Karte offline verfügbar. Bei Änderungen VERSION erhöhen. */
const VERSION='rdr-v22';
const CORE=['./','index.html','config.js','geo.js','map.json','orte.json','manifest.webmanifest','lib/leaflet.js','lib/leaflet.css','lib/supabase.js','lib/qrcode.js','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
 if(u.origin===location.origin){
  // Seite, Konfiguration und Orte-Datei: erst Netz, dann Cache (damit Änderungen schnell ankommen)
  if(r.mode==='navigate'||/(config\.js|orte\.json|index\.html)$/.test(u.pathname)){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('index.html'))));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp));return res})));return}
 if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp));return res})))}
});
