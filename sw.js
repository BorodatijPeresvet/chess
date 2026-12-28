// Игра без интернета. Код берём из сети, чтобы обновления приходили сразу, а без сети из запаса.
// Картинки и шрифты сначала из запаса. Запросы к Firebase не трогаем.
// Если меняются сами картинки, увеличьте номер.
const V='kletka-4',CODE=['./','i18n.js','net.js','wire.js','live.js','clock.js','fx.js','learn.js','save.js','gear.js','pose.js','puzzles.js','run.js','race.js','clan.js','net-config.js','manifest.webmanifest'],LANGS=['en','sv','de','es','fr','lv','pt','pl','uk','tr'],PICS=['walls/crowns.webp','icons/icon-192.png','icons/icon-512.png'];
for(const l of LANGS)CODE.push(`lang/${l}.js`,`manifest.${l}.webmanifest`);
for(const c of'wbgij')for(const t of'pnbrqk')PICS.push(`pieces/${c}${t}.webp`);
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll([...CODE,...PICS].map(u=>new Request(u,{cache:'reload'})))))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('kletka-')&&n!=V).map(n=>caches.delete(n)))).then(()=>clients.claim())));
const keep=async(k,r)=>{if(r.ok||r.type=='opaque')await(await caches.open(V)).put(k,r.clone());return r};
const code=async(k,e)=>{const net=fetch(k,{cache:'no-cache'}).then(r=>keep(k,r));e.waitUntil(net.catch(()=>{}));const old=await caches.match(k);if(!old)return net;
 return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(d=>setTimeout(()=>d(old),4000))])};
addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET')return;const base=new URL('./',location),own=u.origin==location.origin&&u.pathname.startsWith(base.pathname);
 if(own&&(q.mode=='navigate'&&[base.pathname,base.pathname+'index.html'].includes(u.pathname)))return e.respondWith(code(base.href,e));
 if(own&&/\.(js|webmanifest)$/.test(u.pathname))return e.respondWith(code(u.origin+u.pathname,e));
 if(own&&/\.(webp|png)$/.test(u.pathname)||/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.match(q).then(r=>r||fetch(q).then(r=>keep(q,r))))});
