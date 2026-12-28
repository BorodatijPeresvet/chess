// Болото и ветер: где лежат, как действуют, честность, боты не застревают
const {chromium}=require('playwright');const ok=(n,c)=>{console.log(c?'ok  ':'FAIL',n);if(!c)process.exitCode=1};
(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>ok(e.stack,false));await p.goto('file://'+require('path').resolve(__dirname,'../index.html')+'#game',{waitUntil:'domcontentloaded'});
const r=await p.evaluate(()=>{const P=(t,c)=>({t,c,h:1}),o={map:[...Array(64)].map((_,i)=>arenaOf(i)).join('')};
 const run=(sq,x,y,mx,my,n)=>{const F=newFight(P('p','w'),P('p','b'),sq);F.pil=[];F.itT=99;const e=F.f[0];e.x=x;e.y=y;for(let i=0;i<n;i++)step(F,[{mx,my},{mx:0,my:0}],1/60);return[e.x-x,e.y-y]};
 o.mud=run(16,300,280,1,0,12)[0]/run(0,300,280,1,0,12)[0];
 let max=0;for(let i=0;i<40;i++){const F=newFight(P('r','w'),P('r','b'),24);F.pil=[];F.itT=99;F.f[1].y=560;F.sh.push({x:120,y:300,vx:390,vy:0,r:14,o:0,h:0,d:0,l:2.2});const s=F.sh[0];while(F.sh.includes(s))step(F,[{mx:0,my:0},{mx:0,my:0}],1/60);max=Math.max(max,Math.abs(s.y-300))}o.shift=max;
 o.fair={};o.time={};o.shoot={};for(const[n,q]of[['болото',[16,17]],['ветер',[24,25]]]){let w=0,N=0,t=0;for(const k in U)for(let i=0;i<100;i++){const F=autoFight(P(k,'w'),P(k,'b'),q[i%2]);w+=F.win==0;t+=F.t;N++}o.fair[n]=w/N;o.time[n]=t/N}
 const wr=(a,b,q)=>{let w=0;for(let i=0;i<300;i++)w+=autoFight(P(a,'w'),P(b,'b'),q[i%2]).win==0;return w/300};for(const[a,b]of[['b','n'],['r','k'],['q','p']])o.shoot[a+b]=[wr(a,b,[0,1]),wr(a,b,[24,25]),wr(a,b,[16,17])];return o});
console.log(JSON.stringify(r));ok('карта арен симметрична',r.map==[...r.map].reverse().join('')&&r.map.slice(16,32)=='bbiiiibbwwsllsww');ok('в трясине вдвое медленнее',Math.abs(r.mud-.5)<.05);ok('ветер сносит снаряды',r.shift>25&&r.shift<140);for(const n in r.fair){ok(`${n}: равные бойцы равны (${r.fair[n].toFixed(2)})`,Math.abs(r.fair[n]-.5)<.08);ok(`${n}: бой ${r.time[n].toFixed(1)} с`,r.time[n]>5&&r.time[n]<17)}
// Настоящий бой со звуком и рисованием на каждой арене
await p.evaluate(()=>{localStorage.setItem('kletka-seen','1');$('card').hidden=true;sound=2});for(const[n,q]of[['замок',0],['лес',8],['лёд',18],['лава',27],['болото',16],['ветер',24]]){await p.evaluate(q=>{F=null;busy=false;fight({t:'r',c:'w',h:1},{t:'q',c:'b',h:1},q);F.wait=0;F.wp=1.2;F.f[0].hp=F.f[0].max;F.f[1].hp=F.f[1].max},q);await p.waitForTimeout(700);await p.locator('#stage').screenshot({path:require('os').tmpdir()+`/chess-ar${q}.png`});ok(n+': бой рисуется',await p.evaluate(()=>F&&F.t>.3))}
await b.close()})()
