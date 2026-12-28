// Часы на ход в сетевой игре. Время вышло: за опоздавшего доигрывает самый слабый бот.
// Бота ведёт телефон того, кто ждёт, поэтому неважно, спит ли телефон опоздавшего.
// Ходы бота лежат в sig/<ждущий>: take {on, a:{полуход: действие}}; они главнее записей в acts.
Object.assign(Net,{limit:60,take:null,taken:null,late:false,own:{}});
{const now=()=>performance.now(),foe=()=>Net.me=='w'?'b':'w',ok=t=>t&&typeof t=='object'&&t.a&&typeof t.a=='object'?t:null,read=s=>{try{return ok(JSON.parse(s)?.take)}catch{return null}};
let key='',t0=0,warned=false,busyTake=false,think1=0,dirty=false,shown='';
Net.idle=()=>!!(Net.on&&(Net.late||Net.taken?.on));
Net.act=n=>Net.take?.a[n]??Net.taken?.a[n]??Net.room?.acts?.[n];
Net.fresh=()=>{Net.take=Net.taken=null;Net.late=false;Net.own={};key='';busyTake=dirty=false;clearTimeout(think1)};
// После перезагрузки ждущий продолжает вести бота
Net.load=r=>{if(!Net.take)Net.take=read(r.sig?.[Net.me]);const was=Net.taken?.on;Net.taken=read(r.sig?.[foe()]);if(Net.taken?.on)Net.late=false;if(was&&!Net.taken?.on)key='';if(dirty)push()};
const push=async()=>{dirty=true;if(await Live.resend())dirty=false};
const drop=()=>{F=null;rnd=Math.random;busy=false;Live.clear();sel=from=-1;spell='';G.pend=null;$('arena').hidden=$('card').hidden=true;$('pad').classList.remove('on')};Net.drop=drop;
Net.log=a=>{Net.take.a[G.ply]=a;push()};
const same=(a,b)=>['f','t','w','k','i'].every(k=>a[k]===b[k]);
// true: дальше обрабатывать не надо
Net.auto=begin=>{const T=Net.taken,mine=G.turn==Net.me;
 if(T&&Object.keys(Net.own).some(n=>T.a[n]&&!same(T.a[n],Net.own[n]))){Net.own={};Net.out=null;drop();begin();return true}
 if(T&&Net.out&&(T.on||T.a[Net.out[0]]))Net.out=null;
 if(mine&&T?.a[G.ply]){if(F||busy)drop();const q=Net.perform(T.a[G.ply]);draw();if(q)setTimeout(Net.tick,500);return true}
 if(mine&&Net.idle()){if(F||busy){drop();draw()}return true}
 if(!mine&&Net.take?.on){move();return true}return false};
function move(){if(F||busy||think1)return;think1=setTimeout(()=>{think1=0;if(!Net.on||G.mode!='net'||G.over||F||busy||!Net.take?.on||G.turn==Net.me||Net.act(G.ply))return;const m=think(G.b,G.turn,0);if(!m)return;const[f,t]=m,a=G.b[f],d=G.b[t];
 if(!d){Net.log({f,t});return play(f,t)}
 busy=true;G.pend=[f,t];G.last=[f,t];sel=-1;draw();const pic=p=>`<span><img alt="" src="${PIC[p.t+p.c]}">${U[p.t].n}</span>`;
 card(tl('На вас нападает компьютер'),pic(a)+`<span>${tl`против`}</span>`+pic(d),tl`Он играет за соперника. Арена: ${ARN[arenaOf(t)].join(', ')}.`,[[tl('Защищаться'),()=>{fight(a,d,t);F.mine=true},1],[tl('Решить без меня'),()=>settle(sim(a,d,t))]])},900)}
async function takeOver(){if(busyTake)return;busyTake=true;const k=key;try{await Net.pull();if(k!=key||!Net.on||Net.lost||G.over||Net.act(G.ply)||Net.taken?.on)return;Net.take={on:true,a:Net.take?.a||{}};drop();push();toast(tl('Время соперника вышло: за него играет компьютер'));draw();Net.tick()}finally{busyTake=false}}
Net.release=()=>{if(!Net.take?.on)return;Net.take.on=false;key='';push();toast(tl('Соперник вернулся в игру'));draw()};
Net.back=()=>{if(Net.late&&!Net.taken?.on){Net.late=false;key='';draw();return}Net.tellBack().then(()=>toast(tl('Возвращаемся в игру…'))).catch(()=>toast(tl('Нет связи, попробуйте ещё раз')))};
Net.sec=()=>{const c=$('clock');let s='';if(Net.on&&G.mode=='net'&&!G.over&&!F&&!Net.idle()&&!Net.take?.on){const n=Math.max(0,Math.ceil(Net.limit-(now()-t0)/1000));s=`${n/60|0}:${String(n%60).padStart(2,'0')}`;c.className=n<=10?'hot':''}if(s!=shown)c.textContent=shown=s};
setInterval(()=>{if(document.readyState=='loading')return;if(!Net.on||G.mode!='net'||G.over||Net.quiet)return Net.sec();const du=Net.room?.duel?.[G.ply],mine=G.turn==Net.me,k=[Net.code,G.ply,!!du,du?.g].join();if(k!=key){key=k;t0=now();warned=false;if(Net.late&&!Net.taken?.on){Net.late=false;draw()}}
 // Бой в счёт не идёт, пока он виден
 if(F&&!F.lagging)t0=now();const el=(now()-t0)/1000,L=Net.limit,A=Live.atk;
 if(A?.wait&&now()-A.at>20000){Live.nowait();return}
 if(mine){if(Net.taken?.on||F||A?.wait)return Net.sec();if(el>L-10&&L>20&&!warned){warned=true;toast(tl('Осталось 10 секунд'));beep(700,.2,'triangle',.08,.8);try{navigator.vibrate?.(80)}catch{}}
  if(el>L&&!Net.late&&!Net.lost){Net.late=true;drop();draw();Net.pull()}else if(el>L+12&&Net.late){Net.late=false;key='';draw()}}
 else if(!Net.take?.on&&!Net.lost&&el>(F?.lagging?10:du?.g?L+30:L+2))takeOver();Net.sec()},300)}
