/* la página se guarda en el móvil para abrirla sin conexión; los datos los lleva gh.js */
const C='bib-10',F=['./','gh.js','copia.js','manifest.json','icono.png','sala.html','sala.js','habla.js','aparte.js','voz.js','oreja.js','oido.js','oido.wasm'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||/^api\./.test(u.hostname)||u.hostname==='127.0.0.1')return;e.respondWith(caches.open(C).then(async c=>{const g=await c.match(e.request,{ignoreSearch:u.origin===location.origin});if(g&&u.hostname.startsWith('fonts'))return g;try{const r=await(u.origin===location.origin?fetch(u.href,{cache:'no-cache'}):fetch(e.request));if(r.ok||r.type==='opaque')c.put(e.request,r.clone());return r}catch(x){if(g)return g;throw x}}))});
