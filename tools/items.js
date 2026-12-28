// Предметы на арене: появление, честность места, действие каждого, повторяемость, интерес бота
const {chromium}=require('playwright');const ok=(n,c)=>{console.log(c?'ok  ':'FAIL',n);if(!c)process.exitCode=1};
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>ok(e.stack,false));await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'#game',{waitUntil:'domcontentloaded'});
const r=await p.evaluate(()=>{const P=(t,c)=>({t,c,h:1}),still=[{mx:0,my:0},{mx:0,my:0}],o={};
 {const F=newFight(P('q','w'),P('q','b'),0);let first=0;while(!F.it&&F.t<9){step(F,still,1/60);first=F.t}o.first=first}
 // место: не в колонне и не в лаве, разница расстояний небольшая
 let bad=0,diff=0,N=400;for(let i=0;i<N;i++){const F=newFight(P('p','w'),P('p','b'),[0,27,8,16][i%4]);for(const e of F.f){e.x=60+Math.random()*480;e.y=100+Math.random()*440}drop(F);const I=F.it;if(F.pil.some(q=>Math.hypot(q.x-I.x,q.y-I.y)<q.r+20)||F.lava.some(([x,y,r])=>Math.hypot(x-I.x,y-I.y)<r+20)||I.x<50||I.x>550||I.y<100||I.y>550)bad++;diff+=Math.abs(Math.hypot(F.f[0].x-I.x,F.f[0].y-I.y)-Math.hypot(F.f[1].x-I.x,F.f[1].y-I.y))}o.bad=bad;o.diff=diff/N;
 const get=k=>{const F=newFight(P('p','w'),P('p','b'),0);F.f[0].hp=F.f[0].max/2;F.it={x:F.f[0].x,y:F.f[0].y,k};step(F,still,1/60);return F};
 let F=get('h');o.h=F.f[0].hp/F.f[0].max;o.gone=!F.it&&F.itT>5.9;
 F=get('g');{const h=F.f[0].hp;hurt(F,0,20);o.g=F.f[0].hp==h}
 const run=k=>{const F=k?get(k):newFight(P('p','w'),P('p','b'),0),x=F.f[0].x;for(let i=0;i<20;i++)step(F,[{mx:0,my:1},{mx:0,my:0}],1/60);return F.f[0].y-300};o.s=run('s')/run();
 const hit=fury=>{let s=0;for(let i=0;i<300;i++){const F=newFight(P('p','w'),P('p','b'),0);if(fury)F.f[0].fury=5;hurt(F,1,5);s+=F.f[1].max-F.f[1].hp}return s};o.d=hit(1)/hit(0);
 const play=()=>{rnd=seeded(77);const F=autoFight(P('q','w'),P('r','b'),27);rnd=Math.random;return JSON.stringify([F.win,F.t,F.f.map(e=>e.hp)])};o.same=play()==play();
 let took=0,fights=0;for(let i=0;i<150;i++){const F=newFight(P('q','w'),P('r','b'),0);while(F.win<0){step(F,[bot(F,0,3,1/60),bot(F,1,3,1/60)],1/60);took+=F.ev.filter(e=>e.k=='item').length;F.ev=[]}fights++}o.took=took/fights;return o});
console.log(JSON.stringify(r));ok('первый предмет через 4 секунды',Math.abs(r.first-4)<.1);ok('место всегда свободное',!r.bad);ok('до предмета обоим почти одинаково',r.diff<45);ok('аптечка: +25%',Math.abs(r.h-.75)<.01);ok('предмет исчезает после подбора',r.gone);ok('щит закрывает от удара',r.g);ok('молния ускоряет',r.s>1.3&&r.s<1.5);ok('меч усиливает урон',r.d>1.35&&r.d<1.65);ok('повтор боя с предметами одинаков',r.same);ok('боты дерутся за предметы',r.took>.4);
await b.close()})()
