// Обучение: пять шагов на настоящей доске и настоящей арене. Текущая партия на это время откладывается (Learn.keep).
// В уроке нельзя проиграть, монеты и статистика не трогаются, партия в памяти телефона не перезаписывается.
const Learn={on:false,keep:null,step:0,phase:0,hard:false,still:{mx:0,my:0,atk:0,dash:0,skill:0}};
{const touch=()=>matchMedia('(pointer:coarse)').matches,pic=t=>`<span><img alt="" src="${PIC[t]}"></span>`;let moved=0,hits=0,px=0,py=0,scd=0,gap=0,had=false,wait=0;
// Доска: что подсвечено и что написать
const STEP=[null,
 {from:52,to:36,a:'Нажмите на пешку в рамке.',b:'Точки показывают, куда она может пойти. Нажмите на клетку в рамке.'},
 {from:36,to:27,a:'Рядом враг. Пешка бьёт наискосок. Нажмите на неё.',b:'Число на враге: шанс победить в бою. Нажмите на врага.'},
 null,
 {to:27,a:'Пешка ранена: полоска под ней почти пустая. Нажмите «Лечение».',b:'Теперь нажмите на раненую пешку.'},
 {from:61,to:37,a:'Клетки с кольцами: точки силы. Три уже ваши. Нажмите на ладью.',b:'Займите четвёртую точку.'}];
const setup=(b,ply=0)=>{G={...fresh(),b,mode:'ai',lvl:0,fmt:'full',ar:'s',ply,turn:'w'};sel=from=-1;spell='';busy=false;sync();draw()};
Learn.start=()=>{if(Learn.on)return;if(F||busy)return toast('Сначала закончите бой');if(net()&&!G.over)return toast('Сначала закончите сетевую партию');if(net())Net.quit();clearTimeout(timer);Object.assign(Learn,{on:true,keep:G,step:1,phase:0,hard:false});$('card').hidden=true;location.hash='game';route();setup(fen('4k3/8/8/3p4/8/8/4P3/4K3'))};
Learn.end=()=>{if(!Learn.on)return;clearTimeout(wait);Learn.on=false;F=null;rnd=Math.random;music(false);paused=busy=false;sel=from=-1;spell='';$('arena').hidden=$('card').hidden=$('tip').hidden=true;$('pad').classList.remove('on');aim('');G=Learn.keep.mode=='net'?fresh():Learn.keep;Learn.keep=null;sync();draw();cpu()};
const cur=()=>STEP[Learn.step]||{},second=()=>sel>=0||!!spell;
Learn.aim=i=>Learn.on&&!busy&&!F&&(Learn.step==4?second()&&i==27:i==(second()?cur().to:cur().from));
Learn.key=k=>Learn.step==4&&k=='h'&&!spell;
Learn.title=()=>`Обучение: шаг ${Learn.step} из 5`;
Learn.hint=()=>busy?'':cur()[second()?'b':'a']||'';
Learn.mag=()=>(Learn.step==4?`<button class="btn main${spell?'':' aim'}" data-k="h">Лечение</button>`:'')+'<button class="btn" data-out="1">Закончить обучение</button>';
// После хода или боя
Learn.next=()=>{busy=true;draw();clearTimeout(wait);wait=setTimeout(()=>{if(!Learn.on)return;const s=Learn.step;
 if(s==1){Learn.step=2;setup(G.b)}
 else if(s==3){Learn.step=4;const b=G.b.slice();b[27]={t:'p',c:'w',h:.3,m:1};setup(b,4);busy=true;card('Клетка ваша!',pic('pw'),'Раны остаются и после боя. Если бы победил защитник, вы потеряли бы пешку.',[['Дальше',()=>{busy=false;draw()},1]]);draw()}
 else if(s==4){Learn.step=5;setup(fen('4k3/8/8/2N2B2/2P5/8/8/4KR2'),4)}
 else if(s==5){card('Все четыре точки ваши!',pic('kw'),'Удержите их до своего следующего хода, и это победа. Второй способ победить: побить короля в бою. Шаха и мата здесь нет.',[['Играть',Learn.end,1]])}},750)};
Learn.duel='У вас и у врага полоска здоровья. Чья опустеет, тот и проиграл. Сейчас попробуем все кнопки по очереди.';
// ---------- Бой по заданиям. Враг стоит, пока не дойдёт до последнего ----------
const say=()=>{const t=touch(),me=F.f[0];return[
 t?'Ведите джойстик и подойдите к врагу.':'Подойдите к врагу: WASD или стрелки.',
 t?'Подойдите вплотную и жмите «Удар». Попадите два раза.':'Подойдите вплотную и жмите пробел. Попадите два раза.',
 t?'Нажмите «Рывок»: во время рывка вас нельзя ранить.':'Нажмите Shift, это рывок: во время него вас нельзя ранить.',
 `Нажмите ${t?`«${skOf(me)[0]}»`:'E'}: это приём пешки${t?'':`, «${skOf(me)[0]}»`}. У каждой фигуры он свой.`,
 'Появился меч, он усиливает удар. Подойдите и возьмите.',
 'Теперь враг дерётся по-настоящему. Победите его!'][Learn.phase]};
const aim=id=>{for(const k of['stick','ba','bd','bs'])$(k).classList.toggle('aim',k==id)};
const show=()=>{$('tipt').textContent=say();$('tip').hidden=false;aim(['stick','ba','bd','bs','stick','ba'][Learn.phase])};
Learn.fight=()=>{Object.assign(Learn,{step:3,phase:0,hard:false});moved=hits=gap=0;had=false;px=F.f[0].x;py=F.f[0].y;F.itT=1e9;draw();show()};
const item=()=>{const me=F.f[0],foe=F.f[1],far=(x,y,o)=>Math.hypot(o.x-x,o.y-y);let top=null;for(let x=90;x<=510;x+=42)for(let y=130;y<=410;y+=40){if(F.pil.some(p=>far(x,y,p)<80)||far(x,y,me)<130||far(x,y,foe)<100)continue;const d=far(x,y,me);if(!top||d<top.d)top={d,x,y}}F.it={x:top.x,y:top.y,k:'d'};F.ev.push({k:'drop',x:top.x,y:top.y})};
// Вызывается на каждом шаге боя, после step
Learn.tick=dt=>{const me=F.f[0],foe=F.f[1],p=Learn.phase;F.itT=1e9;if(p==5){me.hp=Math.max(me.hp,me.max*.3);F.t=Math.min(F.t,28);if(F.win==1)F.win=-1;return}
 if(foe.hp<foe.max)hits++;foe.hp=foe.max;me.hp=me.max;F.t=0;moved+=Math.hypot(me.x-px,me.y-py);px=me.x;py=me.y;const cast=me.scd>scd+.5;scd=me.scd;
 if(gap>0){if((gap-=dt)<=0){Learn.phase++;hits=0;if(Learn.phase==3)me.scd=scd=0;if(Learn.phase==2)me.dcd=0;if(Learn.phase==4){item();had=true}if(Learn.phase==5){Learn.hard=true;foe.hp=foe.max*.6}show()}return}
 const done=p==0?moved>90&&Math.hypot(me.x-foe.x,me.y-foe.y)<230:p==1?hits>1:p==2?me.dash>0:p==3?cast:had&&!F.it;
 if(done){gap=.8;$('tipt').textContent='Отлично!';aim('');beep(784,.2,'triangle',.07,1.2)}};
Learn.fought=()=>{$('tip').hidden=true;aim('')};
Learn.ui=()=>{$('tipx').onclick=()=>Learn.end();$('learn').onclick=()=>{$('menu').close();if(Learn.on)Learn.end();else Learn.start()};
// Из меню во время урока можно выбрать что угодно: сначала возвращаем отложенную партию
const out=e=>{if(Learn.on&&e.target.closest('#new,#opencamp,#opennet,#opencab,#mode,#lvl,#fmt'))Learn.end()};for(const m of['menu','home'])$(m).addEventListener('click',e=>e.target.closest('select')||out(e),true);$('menu').addEventListener('change',out,true)}}
