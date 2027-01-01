const V='camissio-7a3fb896',L=["./","style.css?v=7a3fb896","app.js?v=7a3fb896","manifest.webmanifest","a/bebas.woff2","a/icon-180.png","a/icon-192.png","a/icon-512.png","a/klang.mp3","a/marker.woff2","a/nunito.woff2","a/paar.webp"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(L.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('camissio-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(e.request.mode==='navigate'?fetch(e.request).catch(()=>caches.match('./')):caches.match(e.request).then(r=>r||fetch(e.request)))});
