// Точки силы, день и ночь, заклинания, задания дня, тренировка
const {chromium,devices}=require('playwright'),out=require('os').tmpdir()+'/chess-',url='file://'+require('path').resolve(__dirname,'../index.html')+'#game';
const ok=(n,c)=>{console.log(c?'ok  ':'FAIL',n);if(!c)process.exitCode=1};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:850}});p.on('pageerror',e=>ok(e.stack,false));await p.goto(url,{waitUntil:'domcontentloaded'});await p.waitForTimeout(400);
ok('новичку предлагают обучение',(await p.textContent('#cb')).includes('Обучение'));await p.click('#cb button:last-child');await p.evaluate(()=>practice('p'));await p.waitForFunction(()=>F&&train=='p');ok('пробный бой запускается',true);await p.evaluate(()=>{$('mode').value='ai';reset()});
const sq=i=>p.click(`#board button[data-i="${i}"]`);
await p.click('#mopen');await p.click('#tohome');await p.click('#openquick');await p.click('[data-for=mode] button:nth-child(2)');await p.click('#new');
await p.click('[data-k=t]');await sq(57);await sq(40);ok('перенос коня b1 → a3',await p.evaluate(()=>G.b[40]?.t=='n'&&!G.b[57]&&G.turn=='b'&&!G.mag.w.t&&G.mag.b.t==1));
await p.click('[data-k=i]');await sq(59);ok('оковы: ферзь белых не ходит',await p.evaluate(()=>G.b[59].fz==2&&!moves(G.b,59).length&&G.turn=='w'));
await p.screenshot({path:out+'board.png'});
await sq(52);await sq(36);await sq(8);await sq(16);await sq(55);await sq(47);ok('оковы спали через 2 хода',await p.evaluate(()=>!G.b[59].fz&&moves(G.b,59).length>0));
ok('новая партия просит подтверждения',await p.evaluate(()=>{const x=G;$('new').click();const kept=G===x;$('new').click();return kept&&G!==x&&G.ply==0}));
ok('шансы видны до хода и совпадают с карточкой',await p.evaluate(()=>{$('mode').value='ai';reset();G.b[36]={t:'q',c:'w',h:1,m:1};G.b[27]={t:'b',c:'b',h:1,m:1};sel=36;draw();const x=$('board').children[27].querySelector('em').textContent;play(36,27);const same=$('cp').textContent.includes(x);$('mode').value='two';reset();return same}));
ok('ночь меняет цвет точек',await p.evaluate(()=>{const a=sqCol(26);G.ply=7;next();const c=sqCol(26);return a=='w'&&c=='b'&&night}));
ok('победа по точкам',await p.evaluate(()=>{reset();for(const i of PT)G.b[i]={t:'n',c:'w',h:1,m:1};next();const early=G.over;next();return!early&&G.over.includes('точки силы')&&G.over.startsWith('Белые')}));
await p.evaluate(()=>{$('card').hidden=true;$('mode').value='ai';reset()});
ok('задания: три, стабильны, платят один раз',await p.evaluate(()=>{const k=Object.keys(quests());P.qw={day:monday(),n:{}};P.qm={day:month(),n:{}};const q=k[0],c=P.coins;prog(q,99);prog(q,99);return k.length==3&&P.coins==c+QS[q][2]&&Object.keys(dayQuests(today()).n).join()==k.join()}));
ok('задания пережили сохранение',await p.evaluate(()=>JSON.stringify(norm(JSON.parse(localStorage['kletka-profile'])).q)==JSON.stringify(P.q)));
await p.evaluate(()=>location.hash='cabinet');await p.waitForTimeout(150);const before=await p.evaluate(()=>JSON.stringify([G.b,P.coins,P.st]));
await p.screenshot({path:out+'cab2.png'});await p.click('[data-tab="2"]');await p.click('[data-t=k]');await p.waitForFunction(()=>F&&F.wait<=0);await p.evaluate(()=>{F.f[1].hp=0;F.win=0});await p.waitForFunction(()=>!F);
await p.click('#cb button:last-child');ok('тренировка не трогает партию и монеты',before==await p.evaluate(()=>JSON.stringify([G.b,P.coins,P.st]))&&await p.evaluate(()=>!busy&&!train));
const q=await(await b.newContext(devices['iPhone SE'])).newPage();await q.goto(url,{waitUntil:'domcontentloaded'});for(const h of['game','cabinet']){await q.evaluate(h=>location.hash=h,h);await q.waitForTimeout(200);ok('телефон без прокрутки вбок: '+h,await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}await q.screenshot({path:out+'cabm2.png'});
await b.close()})()
