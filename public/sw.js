// Yalnız oflayn səhifəsi və ikonlar keşlənir — qiymət və sifarişlər həmişə serverdən gəlir
const C='ga-v1',F=['/offline.html','/icons/icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
 if(q.mode==='navigate')e.respondWith(fetch(q).catch(()=>caches.match('/offline.html')));
 else if(u.origin===location.origin&&F.includes(u.pathname))e.respondWith(caches.match(q).then(r=>r||fetch(q)))});
