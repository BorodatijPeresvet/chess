// Выживание: одна фигура против соперников подряд, здоровье переходит из боя в бой. Партия на это время откладывается.
// Монеты только за соперников сверх своего рекорда этой фигурой, поэтому накрутить их нельзя.
const Run={on:null,HEAL:.3,LAP:6,PAY:10,SQ:[0,9,18,27,16,24]};
{const ORD='pnbrqk';
// Каждый круг из шести соперников сложнее прошлого, с четвёртого круга у них больше здоровья
Run.lvl=n=>Math.min(2,n/Run.LAP|0);
Run.foe=n=>({t:ORD[n%6],c:'b',h:1,...(n>=Run.LAP*3?{boss:1}:{})});
const pic=(p,s='')=>`<span><img alt="" src="${PIC[p.t+p.c]}">${U[p.t].n}${s}</span>`;
const clean=Run.clean=()=>{F=null;rnd=Math.random;$('arena').hidden=$('card').hidden=true;$('pad').classList.remove('on')};
Run.start=(t,race)=>{if(!race&&Race.on)Race.leave();Learn.end();if(!train&&(F||busy))return toast(tl('Сначала закончите бой в партии'));if(net()&&!G.over)return toast(tl('Сначала закончите сетевую партию'));if(net()){const g=stored(false);reset(null,true);if(g)put(g)}
 clearTimeout(timer);clean();Run.on={t,n:0,h:1,best:P.run[t],pay:0,race};train=t;busy=true;spell='';from=sel=-1;go('game');next()};
const next=()=>{const R=Run.on;draw();fight({t:R.t,c:'w',h:R.h,o:Gear.first(R.t)},Run.foe(R.n),R.race?Race.sq(R.n):Run.SQ[Math.random()*6|0])};
Run.fought=f=>{const R=Run.on;let gain='';if(f.win)return R.race?Race.over(f.f[1].hp/f.f[1].max):Run.over();clean();R.n++;R.h=Math.min(1,Math.max(0,f.f[0].hp/f.f[0].max)+Run.HEAL);if(R.n>P.run[R.t]){P.run[R.t]=R.n;P.coins+=Run.PAY;P.earned+=Run.PAY;R.pay+=Run.PAY;keep();gain=tl('Новый рекорд!')+' '+tl`Монеты: +${Run.PAY}`+'. '}
 if(R.race&&Race.won(R.n,R.h))return;const d=Run.foe(R.n);draw();card(tl`Побед подряд: ${R.n}`,pic({t:R.t,c:'w'})+`<span>${tl`против`}</span>`+pic(d),gain+(R.n%Run.LAP?'':R.n<Run.LAP*3?tl('Новый круг, соперники сильнее.')+' ':R.n==Run.LAP*3?tl('Новый круг, у соперников больше здоровья.')+' ':'')+tl`Вы подлечились, здоровье ${Math.round(R.h*100)}%.`,[[tl('Дальше'),next,1],[tl('Закончить'),Run.over]])};
Run.over=()=>{const R=Run.on;if(!R)return;if(R.race)return Race.over(1);clean();draw();card(R.n>R.best?tl('Новый рекорд!'):tl('Выживание закончено'),pic({t:R.t,c:'w'}),tl`Побед подряд: ${R.n}`+'. '+tl`Рекорд: ${P.run[R.t]}`+'.'+(R.pay?' '+tl`Монеты: +${R.pay}`+'.':''),[[tl('Ещё раз'),()=>Run.start(R.t),1],[tl('Другая фигура'),()=>{Run.drop();go('quick')}]])};
// Прервать без итога: рекорд уже записан после каждой победы
Run.drop=()=>{if(!Run.on)return;if(Run.on.race)Race.leave();Run.on=null;train=null;clean();busy=false;draw();cpu()};
Run.show=()=>{const L=$('runs');if(L)L.innerHTML=[...ORD].map(t=>`<button class="btn" data-run="${t}"><img alt="" src="${PIC[t+'w']}"><b>${U[t].n}</b><small>${P.run[t]?tl`Рекорд: ${P.run[t]}`:tl('Рекорда нет')}</small></button>`).join('');$('rungo').hidden=!Run.on};
Run.ui=()=>{$('runs').onclick=e=>{const t=e.target.closest('[data-run]')?.dataset.run;if(t)Run.start(t)};$('rungo').onclick=()=>go('game');Run.show()}}
