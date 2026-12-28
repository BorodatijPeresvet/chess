// Кабинет: награда за бой, покупка, сброс, сохранение в браузере и облаке (облако подменено)
const {chromium,devices}=require('playwright'),out=require('os').tmpdir()+'/chess-',url='file://'+require('path').resolve(__dirname,'../index.html')+'#game';
const ok=(n,c)=>{console.log(c?'ok  ':'FAIL',n);if(!c)process.exitCode=1};
(async()=>{const b=await chromium.launch();
const open=async(o,stub)=>{const c=await b.newContext(o),p=await c.newPage();p.on('pageerror',e=>ok(e.stack,false));if(stub!==undefined)await p.addInitScript(s=>{window.store=s;window.sets=0;window.claude={use:async n=>n=='user'?{id:async()=>'u1'}:{doc:()=>({get:async()=>({exists:!!s,data:()=>s,metadata:{fromCache:false}}),set:async d=>{window.store=d;window.sets++}})}}},stub);await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForTimeout(400);return p};
let p=await open({viewport:{width:1200,height:850}},null);
await p.evaluate(()=>{P.q={day:today(),n:{}};P.qw={day:monday(),n:{}};P.qm={day:month(),n:{}};G.b[36]={t:'q',c:'w',h:1,m:1};G.b[27]={t:'b',c:'b',h:1,m:1};play(36,27)});await p.click('#cb button');await p.waitForFunction(()=>F&&F.wait<=0);await p.evaluate(()=>{F.f[1].hp=0;F.win=0});await p.waitForFunction(()=>!F);
ok('бой оплачен: 10 монет',await p.evaluate(()=>P.coins==10&&P.st.fw==1&&G.fights==1));
await p.evaluate(()=>{clearTimeout(timer);G=fresh();G.fights=3;G.b=G.b.map((q,i)=>q&&q.t=='k'&&q.c=='b'?null:q);G.last=[];next()});await p.screenshot({path:out+'win.png'});
ok('победа: 60+50+50',await p.evaluate(()=>P.coins==170&&P.day&&P.ach.first==1&&G.over));
await p.evaluate(()=>$('card').hidden=true);await p.click('#mopen');await p.click('#tohome');await p.click('#opencab');await p.click('[data-tab="2"]');await p.click('[data-u="p1"]');
ok('покупка силы пешки',await p.evaluate(()=>P.coins==130&&P.up.p[1]==1));
ok('прокачка действует только на игрока',await p.evaluate(()=>{const F=newFight({t:'p',c:'w',h:1},{t:'p',c:'b',h:1},0,easy());return F.f[0].pow==1.05&&F.f[1].pow==1}));
ok('вдвоём прокачки нет',await p.evaluate(()=>{G.mode='two';const e=easy();G.mode='ai';return e===null}));
await p.waitForTimeout(100);ok('облако получило профиль',await p.evaluate(()=>store.coins==130));await p.screenshot({path:out+'cab.png',fullPage:true});
ok('второй приём: покупка и бой',await p.evaluate(()=>{P.coins=1000;showP();document.querySelector('[data-s=n]').click();const F=newFight({t:'n',c:'w',h:1},{t:'n',c:'b',h:1},0,easy());return P.coins==800&&skOf(F.f[0])[0]=='Ураган'&&skOf(F.f[1])[0]=='Прыжок'}));
ok('облик: покупка',await p.evaluate(()=>{document.querySelector('[data-skin=g]').click();return P.coins==200&&P.skin=='g'&&PIC.pw=='pieces/gp.webp'&&norm(JSON.parse(localStorage['kletka-profile'])).skin=='g'}));
ok('кампания: звёзды и открытие уровня',await p.evaluate(()=>{const n=()=>document.querySelectorAll('#levels [data-l]:not([data-why])').length,a=n();startLevel(0);G.b=G.b.map(q=>q?.c=='b'&&q.t=='k'?null:q);const c=P.coins;next();const w=P.coins-c;startLevel(0);G.b=G.b.map(q=>q?.c=='b'&&q.t=='k'?null:q);next();const again=P.coins-c-w;reset();return a==3&&n()==6&&P.camp[0]==3&&w==90&&!again}));
await p.evaluate(()=>{P.coins=130;keep();location.hash='cabinet'});
await p.click('#refund');await p.click('#refund');ok('сброс вернул монеты',await p.evaluate(()=>P.coins==170&&P.up.p[1]==0));
await p.fill('#nick','<b>Тест</b>');await p.click('#back');await p.reload();ok('профиль пережил перезагрузку',await p.evaluate(()=>P.coins==170&&P.name=='<b>Тест</b>'));
p=await open({},{coins:500,earned:900,name:'Облако',up:{q:[2,9,'x']}});ok('облачный профиль загружен и проверен',await p.evaluate(()=>P.coins==500&&P.up.q.join()=='2,5,0'&&sets==0));
p=await open(devices['iPhone SE']);await p.evaluate(()=>{P.coins=90;showP();location.hash='cabinet'});await p.waitForTimeout(300);ok('нет горизонтальной прокрутки',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:out+'cabm.png'});
await p.evaluate(()=>{location.hash='game';G.b[36]={t:'q',c:'w',h:1,m:1};G.b[27]={t:'b',c:'b',h:1,m:1};play(36,27)});await p.waitForTimeout(500);await p.screenshot({path:out+'cardm.png'});
await b.close()})()
