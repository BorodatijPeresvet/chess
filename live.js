// Живые бои. Телефон нападающего считает бой, защитник шлёт нажатия и получает снимки состояния.
// Вызов и согласие идут через базу: duel[n] {f, t, r: 'y'|'n' ответ защитника, g: 'live'|'bot' решение нападающего}.
// Сами кадры идут напрямую между телефонами (WebRTC), а если не вышло, через базу: live/w и live/b.
const Live={atk:null,def:null,rin:null,auth:null,relay:false,dc:null,pc:null,ok:true};
{const now=()=>performance.now(),r1=x=>Math.round(x*10)/10,r2=x=>Math.round(x*100)/100,T=['cd','dash','dcd','lun','scd','guard','rage','slow','air','swing','hitT','burn'];
let last=0,inflight=0,evs=[],evId=0,seen=0,seq=0,hist=[],cnt={d:0,s:0,pd:0,ps:0},used={d:0,s:0},pend={d:0,s:0},queue=[],lastIn=0,lastState=0,sentAt=new Map,rtt=0,asked=0;
const node=p=>`duel/${G.ply}${p?'/'+p:''}`;
Live.clear=()=>{Live.atk=Live.def=Live.rin=Live.auth=null};
Live.close=()=>{Live.clear();Live.dc=null;Live.pc?.close();Live.pc=null;peer=null;tries=0;Live.ok=true};
const fresh0=()=>{last=0;evs=[];seen=0;hist=[];queue=[];cnt={d:0,s:0,pd:0,ps:0};used={d:0,s:0};pend={d:0,s:0};lastIn=lastState=lastDc=now();deaf=-1e9;rtt=0;sentAt.clear();Live.rin=Live.auth=null};
// --- Нападающий
Live.challenge=async(f,t)=>{if(Net.take?.on)return;const n=G.ply;Live.atk={n,f,t,wait:false};if(!Live.ok||Net.room.duel?.[n])return;try{const r=await Net.put(node(),{f,t});if(!r.ok&&r.status!=0&&!(await Net.get(node())).data)Live.ok=false}catch{}if(Live.atk?.n==n){if(!Live.ok&&Live.atk.wait&&!F)return startBot();Net.tick()}};
Live.attack=()=>{const A=Live.atk;if(!A||!Live.ok||Net.take?.on)return startBot();A.wait=true;A.at=now();card('Ждём соперника','','Он управляет защитником. Если не хотите ждать, вместо него сыграет компьютер.',[['Не ждать',()=>startBot(),1]]);Net.tick()};
function pair(){const[f,t]=G.pend;return[G.b[f],G.b[t],t]}
function startBot(){if(Live.atk)Live.atk.wait=false;const weak=!!Net.take?.on;if(Live.ok&&!weak)Net.put(node('g'),'bot').catch(()=>{});$('card').hidden=true;fight(...pair());if(weak)F.weak=F.took=true}
Live.nowait=startBot;
function startLive(){Live.atk.wait=false;$('card').hidden=true;Net.put(node('g'),'live').catch(()=>{});fresh0();fight(...pair());F.live=true;F.wait=1.6}
// Свой ввод слегка задерживаем на половину пути сигнала, чтобы силы были равны
Live.mine=i=>{queue.push(i);const lag=Math.min(6,Math.round((Live.rin?.l||0)/2/16.7));while(queue.length>lag+1)queue.shift();return queue[0]};
Live.remote=(F,dt)=>{const R=Live.rin,gone=now()-lastIn;if(gone>6000){F.live=false;F.took=true;toast('Соперник пропал: защищает компьютер')}
 if(!R||gone>1500)return{mx:0,my:0};for(const k of['d','s']){if(R[k]>used[k]){used[k]=R[k];pend[k]=.25}else pend[k]=Math.max(0,pend[k]-dt)}
 const e=F.f[1],q={mx:R.x/4,my:R.y/4,atk:R.b,dash:pend.d>0,skill:pend.s>0};if(q.dash&&!e.dcd)pend.d=0;if(q.skill&&!e.scd)pend.s=0;return q};
Live.shot=F=>{for(const v of F.ev)evs.push([++evId,{...v,x:r1(v.x),y:r1(v.y),...(v.d?{d:r1(v.d)}:{})}]);evs=evs.slice(-14);
 pump(()=>({n:G.ply,i:pid,z:++seq,q:Live.rin?.q||0,t:r2(F.t),w:r2(F.wait),win:F.win,p:F.pil.length,f:F.f.map(e=>[r1(e.x),r1(e.y),r1(e.hp),r2(e.ang||0),r1(e.tx||0),r1(e.ty||0),...T.map(k=>r2(e[k]||0))]),s:F.sh.map(s=>[r1(s.x),r1(s.y),r1(s.vx),r1(s.vy),s.r,s.o,s.ice?1:0]),e:evs,wy:r1(F.wy),it:F.it?[r1(F.it.x),r1(F.it.y),F.it.k]:0,bf:F.f.map(e=>[r2(e.fast),r2(e.fury)])}))};
// --- Защитник
Live.defend=du=>{const n=G.ply,p=G.b[du.f],d=G.b[du.t];Live.def={n,y:du.r=='y'};G.pend=[du.f,du.t];G.last=[du.f,du.t];sel=-1;busy=true;fresh0();draw();
 const pic=p=>`<span><img alt="" src="${PIC[p.t+p.c]}">${U[p.t].n}</span>`,duel=pic(p)+'<span>против</span>'+pic(d);
 const ready=()=>card('Готовимся к бою',duel,'Бой начнётся, когда соперник будет готов.',[]);if(Live.def.y)return ready();
 const say=(v,then)=>()=>{Net.put(node('r'),v).then(()=>Net.pull()).catch(()=>{});Live.def.y=v=='y';then()};
 card('На вас напали!',duel,`Клетка ${sqName(du.t)} помогает ${sqCol(du.t)=='w'?'белым':'чёрным'}. Арена: ${ARN[arenaOf(du.t)].join(', ')}. Приём: ${SK[d.t][0].toLowerCase()}.`,[['Защищаться',say('y',ready),1],['Пусть решит компьютер',say('n',()=>card('Защищает компьютер',duel,'Ждём, чем закончится бой.',[]))]]);beep(440,.3,'triangle',.1,1.4)};
Live.view=(F,dt)=>{const A=Live.auth,me=F.f[1],foe=F.f[0],i=input(G.me),x=Math.round(Math.max(-1,Math.min(1,i.mx))*4),y=Math.round(Math.max(-1,Math.min(1,i.my))*4);
 if(i.dash&&!cnt.pd)cnt.d++;cnt.pd=i.dash?1:0;if(i.skill&&!cnt.ps)cnt.s++;cnt.ps=i.skill?1:0;seq++;sentAt.set(seq,now());if(sentAt.size>300)sentAt.delete(sentAt.keys().next().value);
 pump(()=>({n:G.ply,i:pid,q:seq,x,y,b:i.atk?1:0,d:cnt.d,s:cnt.s,l:Math.round(rtt)}));
 if(A&&A.z!==F.z){F.z=A.z;F.t=A.t;F.wait=A.w;if(A.win<0)F.end=0;F.win=A.win;if(A.p!=F.pil.length)F.pil=pillars(A.p);
  A.f.forEach((a,k)=>{const e=F.f[k];[e.ax,e.ay,e.hp,e.ang,e.tx,e.ty]=a;T.forEach((n,j)=>e[n]=a[6+j])});A.bf?.forEach((b,k)=>[F.f[k].fast,F.f[k].fury]=b);F.wy=A.wy;F.it=A.it?{x:A.it[0],y:A.it[1],k:A.it[2]}:null;F.sh=A.s.map(([x,y,vx,vy,r,o,ice])=>({x,y,vx,vy,r,o,ice}));
  for(const[id,v]of A.e)if(id>seen){seen=id;F.ev.push(v)}hist=hist.filter(h=>h.q>A.q);const s=sentAt.get(A.q);if(s)rtt+=(Math.min(400,now()-s)-rtt)*.1}
 else{for(const e of F.f)for(const n of[...T,'fast','fury'])e[n]=Math.max(0,e[n]-dt);for(const s of F.sh){s.x+=s.vx*dt;s.y+=s.vy*dt}}
 if(me.ax==null)return;const fixed=me.dash||me.lun||me.air,go=F.wait<=0&&F.win<0&&!fixed&&F.ar!='i';let l=Math.max(4,Math.hypot(x,y)),v=go?U[me.t].sp*(me.rage?1.35:1)*(me.fast?1.4:1)*(inside(me,F.mud)?.5:1)*(me.slow?.5:1)*dt/l:0;
 if(v){me.x+=x*v;me.y+=y*v;hist.push({q:seq,x:x*v,y:y*v})}for(const p of F.pil){const a=me.x-p.x,b=me.y-p.y,q=Math.hypot(a,b)||1,m=p.r+RAD-4;if(q<m&&!me.air){me.x=p.x+a/q*m;me.y=p.y+b/q*m}}
 me.x=Math.min(W-34,Math.max(34,me.x));me.y=Math.min(W-34,Math.max(80,me.y));
 const pull=(e,X,Y,k)=>{const far=Math.hypot(X-e.x,Y-e.y)>110,g=far?1:1-Math.exp(-k*dt);e.x+=(X-e.x)*g;e.y+=(Y-e.y)*g};
 pull(me,me.ax+hist.reduce((s,h)=>s+h.x,0),me.ay+hist.reduce((s,h)=>s+h.y,0),fixed?30:9);pull(foe,foe.ax,foe.ay,22);
 F.lagging=now()-lastState>1200&&F.win<0;for(const e of F.f){e.v.px=e.x;e.v.py=e.y}};
// Бой у защитника кончается, когда пришёл итог
Live.done=F=>{const stale=now()-lastState>1500,a=Net.act(G.ply);if(F.win>=0||stale){if(F.win>=0&&F.end<1.15)return false;if(a){Live.def=null;Net.finish(a);return true}if(now()-asked>1500){asked=now();Net.pull()}}return false};
// --- Сверка с комнатой; true: дальше обрабатывать не надо
Live.tick=r=>{const n=G.ply,a=Net.act(n),du=r.duel?.[n],A=Live.atk,D=Live.def;if(A&&A.n!=n)Live.atk=null;if(D&&D.n!=n)Live.def=null;
 if(Live.atk?.wait&&!F){if(du?.r=='y')startLive();else if(du?.r=='n')startBot();return true}
 if(Live.def){if(F)return true;if(a){Live.def=null;busy=false;$('card').hidden=true;return false}if(du?.g=='bot'&&!Live.def.bot){Live.def.bot=1;card('Защищает компьютер','','Соперник начал бой без вас. Ждём итог.',[])}return true}
 if(F||busy||a||!du)return false;const p=G.b[du.f],q=G.b[du.t];if(p?.c!=G.turn||!q||!moves(G.b,du.f).includes(du.t))return false;
 if(G.turn==Net.me)play(du.f,du.t);else Live.defend(du);return true};
// --- Связь
// Прямой канал может числиться открытым и молчать: тогда шлём сразу двумя путями
// Считаем только то, что пришло по самому каналу; mu: «я тебя напрямую не слышу», тогда и второй шлёт через базу
let last2=0,lastDc=0,deaf=-1e9;function pump(make){const t=now(),d=Live.dc?.readyState=='open'&&!Live.relay,still=t-lastDc>1200,mute=d&&(still||t-deaf<2500);if(t-last<(d?30:80)||!d&&inflight>3)return;last=t;const m=JSON.stringify(d&&still?{...make(),mu:1}:make());
 if(d){if(Live.dc.bufferedAmount<20000)Live.dc.send(m);if(!mute||t-last2<80||inflight>3)return;last2=t}inflight++;Net.put('live/'+Net.me,m,3000).catch(()=>{}).finally(()=>inflight--)}
Live.get=raw=>{let m;try{m=JSON.parse(raw)}catch{return}if(!m||m.n!==G?.ply||G.mode!='net')return;if(m.mu)deaf=now();const num=(...v)=>v.every(Number.isFinite);
 if(Live.def?.y&&Array.isArray(m.f)){if(m.f.length!=2||!m.f.every(a=>Array.isArray(a)&&a.length==6+T.length&&num(...a))||!Array.isArray(m.s)||m.s.length>80||!m.s.every(a=>Array.isArray(a)&&num(...a))||!Array.isArray(m.e)||!num(m.t,m.w,m.z,m.win,m.p))return;
  if(!num(m.wy)||Math.abs(m.wy)>200)m.wy=0;if(!(Array.isArray(m.it)&&num(m.it[0],m.it[1])&&'hsgd'.includes(m.it[2])&&m.it[2]?.length==1))m.it=0;if(!(Array.isArray(m.bf)&&m.bf.length==2&&m.bf.every(b=>Array.isArray(b)&&num(b[0],b[1]))))m.bf=null;
  if(Live.auth&&m.i!=Live.auth.i)seen=0;else if(Live.auth&&m.z<=Live.auth.z)return;m.e=m.e.filter(x=>Array.isArray(x)&&num(x[0],x[1]?.x,x[1]?.y)&&['hit','atk','skill','land','warp','block','dash','puff','drop','item'].includes(x[1].k)&&(x[1].i==null||x[1].i===0||x[1].i===1)&&(!x[1].t||U[x[1].t])&&(x[1].k!='hit'||num(x[1].d,x[1].i))&&(x[1].k!='skill'||num(x[1].i))&&(x[1].k!='item'||['h','s','g','d'].includes(x[1].w)));
  Live.auth=m;lastState=now();if(!F){$('card').hidden=true;fight(...pair(),{view:1,s:0,r:''})}}
 else if(F?.live&&num(m.q,m.x,m.y,m.b,m.d,m.s,m.l)&&!(Live.rin&&m.i==Live.rin.i&&m.q<=Live.rin.q)){if(Live.rin&&m.i!=Live.rin.i)used={d:0,s:0};m.x=Math.max(-4,Math.min(4,m.x));m.y=Math.max(-4,Math.min(4,m.y));Live.rin=m;lastIn=now()}};
// Прямое соединение: чёрные объявляют себя, белые шлют предложение, чёрные отвечают
const pid=Math.random().toString(36).slice(2,10);let peer=null,tries=0,total=0;
// Связь могла пропасть именно сейчас, поэтому последнее сообщение повторяем, пока не дойдёт
let lastSig=0;let lastO={};const sig=async o=>{lastO=o;const k=++lastSig,c=Net.code;for(let i=0;i<8&&k==lastSig&&c==Net.code;i++){try{if((await Net.put('sig/'+Net.me,JSON.stringify({p:pid,...o,...(Net.take?{take:Net.take}:{})}))).ok)return true}catch{}await new Promise(d=>setTimeout(d,1500))}return false};Live.resend=()=>sig(lastO);const parse=s=>{try{return JSON.parse(s)}catch{return null}};
const gathered=pc=>new Promise(d=>{if(pc.iceGatheringState=='complete')return d();const t=setTimeout(d,2500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState=='complete'){clearTimeout(t);d()}})});
function make(){Live.pc?.close();Live.dc=null;const pc=Live.pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.l.google.com:19302'}]});
 pc.onconnectionstatechange=()=>{if(pc==Live.pc&&['failed','disconnected'].includes(pc.connectionState)){Live.dc=null;if(Net.me=='w'&&tries<8)setTimeout(()=>{if(pc==Live.pc&&pc.connectionState!='connected'){peer=null;Live.link(Net.room)}},2500)}};return pc}
const wire=c=>{c.onopen=()=>{Live.dc=c;tries=0};c.onmessage=e=>{if(typeof e.data=='string'){lastDc=now();Live.get(e.data)}}};
Live.link=async r=>{if(!window.RTCPeerConnection||Live.relay||!Live.ok||!r?.b)return;const his=parse(r.sig?.[Net.me=='w'?'b':'w']);try{
 if(Net.me=='b'){if(!peer){peer='hello';return sig({hi:1})}if(his?.offer&&his.to==pid&&his.id!=peer){peer=his.id;const pc=make();pc.ondatachannel=e=>wire(e.channel);await pc.setRemoteDescription({type:'offer',sdp:his.offer});await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);if(pc==Live.pc)sig({to:his.p,id:his.id,answer:pc.localDescription.sdp})}return}
 if(!his)return;if(peer&&tries<8&&now()-peer.at>9000&&Live.dc?.readyState!='open'&&Live.pc?.connectionState!='connected')peer.p='';if(!peer||peer.p!=his.p){if(peer?.p)tries=0;tries++;total++;const id=pid+total;peer={p:his.p,id,at:now()};const pc=make();wire(pc.createDataChannel('g',{ordered:false,maxRetransmits:0}));await pc.setLocalDescription(await pc.createOffer());await gathered(pc);if(pc==Live.pc)sig({to:his.p,id,offer:pc.localDescription.sdp});return}
 if(his.answer&&his.id==peer.id&&Live.pc.signalingState=='have-local-offer')await Live.pc.setRemoteDescription({type:'answer',sdp:his.answer})}catch(e){Live.dc=null}}}
