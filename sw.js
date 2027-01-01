/* Pearly: virker uten nett, og tilbyr ny versjon når VERSION endres (kjør tools/stamp.sh før push) */
const VERSION='a6f3a111a6';
const FILES=['./','app.css','data.js','nosleep.js','core.js','app.js','studio.js','bead.js','library.json','manifest.webmanifest','fonts/fredoka.woff2','fonts/robotoflex.woff2','icons/icon-192.png','icons/icon-512.png'];
addEventListener('install',e=>e.waitUntil(caches.open('pearly-'+VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('pearly-')&&k!=='pearly-'+VERSION)await caches.delete(k);await clients.claim()})()));
addEventListener('message',e=>{if(e.data==='oppdater')skipWaiting()});
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(u.origin!==location.origin)return;
 if(e.request.method==='POST'&&u.pathname.endsWith('/del-bilde')){e.respondWith((async()=>{const f=(await e.request.formData()).get('bilde');if(f)await(await caches.open('delt')).put('bilde',new Response(f,{headers:{'content-type':f.type}}));return Response.redirect('./#delt',303)})());return}
 if(e.request.method!=='GET')return;
 e.respondWith((async()=>{const c=await caches.open('pearly-'+VERSION),r=await c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true});return r||fetch(e.request)})())});
