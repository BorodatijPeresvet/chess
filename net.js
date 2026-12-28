// Игра по сети через Firebase Realtime Database (обычные HTTP-запросы, без библиотек).
// Комната: rooms/КОД {w, b, created, quit, acts}. acts[n]: действие на полуходе n.
// Живые бои в live.js. Если защищался компьютер, второму приходит запись нажатий, по которой бой повторяется.
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const Net={fb:window.KLETKA_FIREBASE,code:'',me:'',room:null,on:false,quiet:false,out:null,es:null,poll:0,tok:null,msg:'',lost:false};
{const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{return null}};
// Запрос без ответа не должен держать игру: телефон сменил сеть, а старое соединение молчит
const ask=async(u,o,ms=9000)=>{const c=new AbortController,t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(u,{...o,signal:c.signal}),x=await r.text();return{ok:r.ok,status:r.status,json:()=>JSON.parse(x)}}finally{clearTimeout(t)}};
const post=async(url,body)=>{const r=await ask(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw Error('auth '+r.status);return r.json()};
let logging=null;const login=()=>logging||=enter().finally(()=>logging=null);
async function enter(){const T=Net.tok;if(T&&T.exp>Date.now()+60000)return T;const fb=Net.fb,ref=T?.ref||store('kletka-fb');let d;
 if(ref)try{const x=await post(`${fb.token||'https://securetoken.googleapis.com'}/v1/token?key=${fb.apiKey}`,{grant_type:'refresh_token',refresh_token:ref});d={id:x.id_token,uid:x.user_id,ref:x.refresh_token,sec:x.expires_in}}catch(e){if(!/^auth 40[014]$/.test(e.message))throw e}
 if(!d){const x=await post(`${fb.auth||'https://identitytoolkit.googleapis.com'}/v1/accounts:signUp?key=${fb.apiKey}`,{returnSecureToken:true});d={id:x.idToken,uid:x.localId,ref:x.refreshToken,sec:x.expiresIn}}
 store('kletka-fb',d.ref);return Net.tok={...d,exp:Date.now()+d.sec*1000}}
const url=async p=>`${Net.fb.databaseURL.replace(/\/$/,'')}/${p}.json?auth=${(await login()).id}${Net.fb.ns?'&ns='+Net.fb.ns:''}`;
const db=async(p,m='GET',b,ms)=>{const r=await ask(await url(p),{method:m,body:b===undefined?undefined:JSON.stringify(b)},ms);return{ok:r.ok,status:r.status,data:r.ok?r.json():null}};
const say=t=>{Net.msg=t;lobby()};
const newRoom=async()=>{const u=await login();for(let k=0;k<4;k++){const c=[...crypto.getRandomValues(new Uint32Array(6))].map(x=>ABC[x%ABC.length]).join(''),r=await db('rooms/'+c,'PUT',{w:u.uid,created:{'.sv':'timestamp'}});if(r.ok)return c}return''};
Net.create=async()=>{say(tl('Создаём комнату…'));try{const c=await newRoom();if(c)return open(c,'w');say(tl('Не удалось создать комнату. Проверьте правила базы.'))}catch(e){say(/^auth/.test(e.message)?tl('Сервер не пускает игроков: включите анонимный вход в Firebase.'):tl('Нет связи с сервером. Попробуйте ещё раз.'))}};
Net.join=async(raw,again=0)=>{const c=String(raw).toUpperCase().replace(/[^A-Z0-9]/g,'');if(!/^[A-Z2-9]{6}$/.test(c))return say(tl('Код состоит из 6 букв и цифр.'));say(tl('Входим…'));
 try{const u=await login(),q=await db('rooms/'+c),r=q.data;if(!q.ok)throw Error('read '+q.status);if(!r){if(store('kletka-room')==c)store('kletka-room',null);if(Race.saved()==c)Race.close();return say(tl('Такой комнаты нет. Проверьте код.'))}if(Race.is(r))return Race.enter(c,r,u.uid);if(r.w==u.uid)return open(c,'w');if(r.b==u.uid)return open(c,'b');if(r.b)return say(tl('В этой комнате уже играют двое.'));
  if(!(await db(`rooms/${c}/b`,'PUT',u.uid)).ok)return say(tl('Комнату только что заняли.'));open(c,'b')}catch(e){if(again>0&&!Net.code){say(tl('Нет связи, пробуем ещё раз…'));return setTimeout(()=>Net.code||Net.join(raw,again-1),2000)}say(/^auth/.test(e.message)?tl('Сервер не пускает игроков: включите анонимный вход в Firebase.'):tl('Нет связи с сервером. Попробуйте ещё раз.'))}};
function open(c,me){if(Race.code)Race.leave();Net.close();Net.fresh();T=empty();Gear.foe='';Object.assign(Net,{code:c,me,room:null,on:false,msg:''});store('kletka-room',c);lobby();listen();pull();Net.awake()}
function listen(){clearInterval(Net.poll);Net.poll=setInterval(()=>{if(document.hidden)return;pull();if(Wire.ready())return;if(!Net.es||Net.es.readyState==2||performance.now()-heard>50000)stream()},6000);stream();Wire.open()}
// Поток событий. Сервер подаёт голос каждые 30 секунд; молчит дольше, значит соединение умерло
let heard=0,streams=0;async function stream(){if(Wire.ready()){Net.es?.close();Net.es=null;return}const c=Net.code,k=++streams;heard=performance.now();
 try{const u=await url('rooms/'+c);if(Net.code!=c||k!=streams||Wire.ready())return;Net.es?.close();const e=Net.es=new EventSource(u);e.addEventListener('keep-alive',()=>heard=performance.now());for(const k of['put','patch'])e.addEventListener(k,x=>{heard=performance.now();let m;try{m=JSON.parse(x.data)}catch{}if(m?.path?.startsWith('/live')){if(m.path=='/live/'+(Net.me=='w'?'b':'w')&&typeof m.data=='string'){Live.get(m.data);Net.hear(m.data)}return}pull()});e.addEventListener('auth_revoked',()=>{e.close();if(Net.code==c&&Net.es==e)stream()})}catch{}}
Net.login=login;Net.newRoom=newRoom;Net.db=db;Net.stream=()=>{if(Net.code)stream()};
Net.put=(p,v,ms)=>db(`rooms/${Net.code}/${p}`,'PUT',v,ms);Net.get=p=>db(`rooms/${Net.code}/${p}`);
Net.close=()=>{Live.close();Wire.close();Net.es?.close();clearInterval(Net.poll);Net.es=null;Net.code='';Net.on=false;Net.out=null;Net.lost=false;Net.awake?.()};
async function pull(){const c=Net.code;if(!c)return;let r;try{r=await db('rooms/'+c)}catch{if(c==Net.code&&!Net.lost){Net.lost=true;if(Net.on)draw()}return}if(c!=Net.code||!r.ok||!r.data)return;
 try{Net.room=r.data;if(Net.lost){Net.lost=false;draw()}if(Net.out)flush();tick();Net.hear(r.data.live?.[Net.me=='w'?'b':'w']);T.first=false;if(F&&(F.live||F.view))Live.get(r.data.live?.[Net.me=='w'?'b':'w'])}catch(e){Net.heal(e)}}
// Ошибка не должна останавливать партию: собираем её заново по записи ходов
let healed=-1e9;Net.heal=e=>{setTimeout(()=>{throw e});if(!Net.room?.b||performance.now()-healed<4000)return;healed=performance.now();Net.drop();Net.out=null;begin()};
Net.pull=pull;
function begin(){Net.on=true;train=null;reset(true);Object.assign(G,{b:start(),fmt:'full',mode:'net',me:Net.me,lvl:1,log:[]});Net.quiet=true;try{for(let a;!G.over&&(a=Net.act(G.ply));)if(!perform(a))break}finally{Net.quiet=false}
 location.hash='game';route();draw();tell({hi:1}).catch(()=>{});if(!G.over)setTimeout(tick);if(!G.over)toast(Net.me=='w'?tl('Соперник здесь. Вы белые, ваш ход!'):tl('Вы играете чёрными'))}
const fake=a=>({win:a.w,f:[{hp:a.h,max:1},{hp:a.h,max:1}]});
// Чужие данные проверяем так же строго, как свой ход
function legal(a){if(!a||typeof a!='object')return false;if(a.k){if(!MAG[a.k]||!G.mag[G.turn][a.k])return false;from=-1;if(!targets(a.k,G.turn).includes(a.i))return false;if(a.k=='t'){from=a.i;const ok=targets('t',G.turn).includes(a.t);from=-1;return ok}return true}
 return G.b[a.f]?.c==G.turn&&moves(G.b,a.f).includes(a.t)&&(!G.b[a.t]||(a.w===0||a.w===1)&&a.h>0&&a.h<=1)}
function perform(a){if(!legal(a)){Net.bad=true;return false}if(a.k){cast(a.k,a.i,a.t??-1);return true}const p=G.b[a.f],d=G.b[a.t];if(!d){play(a.f,a.t);return true}
 G.pend=[a.f,a.t];G.last=[a.f,a.t];sel=-1;if(Net.quiet||Net.idle()){settle(fake(a));return true}
 busy=true;draw();const pic=p=>`<span><img alt="" src="${PIC[p.t+p.c]}">${U[p.t].n}</span>`,end=()=>settle(fake(a));
 card(tl('Соперник нападает'),pic(p)+`<span>${tl`против`}</span>`+pic(d),tl`Клетка ${sqName(a.t)}. Соперник уже провёл этот бой.`,[...(typeof a.r=='string'?[[tl('Смотреть бой'),()=>fight(p,d,a.t,{...a,end}),1]]:[]),[tl('Сразу к итогу'),end]]);return true}
Net.perform=a=>{Net.quiet=true;try{return perform(a)}finally{Net.quiet=false}};
function tick(){const r=Net.room;if(!r||Net.quiet)return;if(!r.b)return lobby();Net.load(r);if(!Net.on)return begin();if(G.mode!='net'||G.over)return;
 if(r.quit&&r.quit!=Net.me&&(!F||F.view)){F=null;rnd=Math.random;busy=false;Live.clear();$('arena').hidden=true;$('pad').classList.remove('on');G.over=`${sideRu(Net.me)} победили: соперник сдался`;draw();return netOver()}
 if(Net.auto(begin)||Live.tick(r)||F||busy)return;
 const a=Net.act(G.ply);if(a&&G.turn!=Net.me&&(document.hidden||navigator.vibrate?.(40),!perform(a))){G.over='Партия остановлена: данные не совпали';draw();netOver()}}
Net.tick=tick;// Бой, который мы смотрели, мог устареть: соперник перезагрузился и сходил иначе
Net.finish=a=>{if(G.pend&&a.f===G.pend[0]&&a.t===G.pend[1]&&legal(a))return settle(fake(a));Net.drop();draw();tick()};
Net.send=a=>{Net.own[G.ply]=a;Net.out=[G.ply,a];flush()};let sending=false;
async function flush(){if(!Net.out||sending)return;sending=true;const c=Net.code,[n,a]=Net.out,done=()=>{if(Net.out?.[0]==n)Net.out=null};try{const r=await db(`rooms/${c}/acts/${n}`,'PUT',a);if(r.ok)done();else if((await db(`rooms/${c}/acts/${n}`)).data)done();else toast(tl('Ход не отправлен, повторяем'));if(Net.lost){Net.lost=false;draw()}}catch{Net.lost=true;draw()}sending=false;if(Net.out&&Net.code==c)setTimeout(flush,2500)}
Net.quit=()=>{if(Net.code&&Net.on&&!G.over)db(`rooms/${Net.code}/quit`,'PUT',Net.me).catch(()=>{});store('kletka-room',null);Net.close()};
Net.resume=()=>{const h=location.hash.match(/^#room-([A-Za-z0-9]{6})$/)?.[1],c=h||store('kletka-room')||Race.saved();if(Net.fb&&c){if(h){location.hash='net';route()}Net.join(c,30)}};
// Реакции и реванш идут строкой в live/w и live/b, туда же, где кадры боя: {c:{z,e,re,next,bye}}
const EMO=['👍','😂','😮','😡','👏'],empty=()=>({mine:{},re:false,want:false,bye:false,seen:0,first:true,scored:false,busy:false});let T=empty(),lastEmo=0;
Net.score={me:0,foe:0};
const tell=o=>{Object.assign(T.mine,o,{z:Math.max(Date.now(),(T.mine.z||0)+1),g:P.wear});const m=JSON.stringify({c:T.mine});delete T.mine.e;delete T.mine.back;delete T.mine.hi;return Net.put('live/'+Net.me,m).then(r=>{if(!r.ok)throw Error('live')})};
// Наряды: свои уходят при входе в партию и при переодевании, на чужое «hi» отвечаем своими
let dressT=0;Net.dress=(ms=400)=>{clearTimeout(dressT);if(Net.on&&net())dressT=setTimeout(()=>{if(!Net.on||!net())return;if(F||busy)return Net.dress(1500);tell({}).catch(()=>Net.dress(3000))},ms)};
const pop=e=>{const n=document.createElement('span');n.className='emo';n.textContent=EMO[e];$('stage').append(n);setTimeout(()=>n.remove(),2200)};
Net.react=e=>{if(!Net.on||F||Date.now()-lastEmo<1200)return;lastEmo=Date.now();pop(e);tell({e}).catch(()=>toast(tl('Не отправилось: нет связи')))};
Net.hear=raw=>{if(typeof raw!='string'||raw.length>300)return;let c;try{c=JSON.parse(raw)?.c}catch{return}if(!c||!Number.isFinite(c.z)||c.z<=T.seen)return;const old=T.first;T.first=false;T.seen=c.z;const g=Gear.clean(c.g);if(g!=Gear.foe){Gear.foe=g;if(Net.on)draw()}if(c.hi)Net.dress();
 if(!old&&Number.isInteger(c.e)&&EMO[c.e]&&!F){pop(c.e);beep(660,.12,'triangle',.06,1.3)}if(c.back&&!old)Net.release();if(!G.over)return;
 if(c.bye&&!T.bye){T.bye=true;netOver()}if(c.re&&!T.want){T.want=true;if(T.re)deal();else netOver()}
 if(T.re&&!T.busy&&typeof c.next=='string'&&/^[A-Z2-9]{6}$/.test(c.next)){T.busy=true;Net.join(c.next,30)}};
// Комнату для реванша создаёт тот, кто играл чёрными: теперь он за белых
async function deal(){if(Net.me!='b'||T.busy)return;T.busy=true;const old=Net.code;for(let k=0;k<5&&Net.code==old;k++){try{const c=T.next||=await newRoom();if(c){await tell({next:c});if(Net.code==old)open(c,'w');return}}catch{}await new Promise(d=>setTimeout(d,1500))}T.busy=false;T.re=false;if(Net.code==old){netOver();toast(tl('Нет связи, попробуйте ещё раз'))}}
Net.tellBack=()=>tell({back:1});
function rematch(){T.re=true;netOver();tell({re:1}).then(()=>T.want&&deal()).catch(()=>{T.re=false;netOver();toast(tl('Нет связи, попробуйте ещё раз'))})}
const leave=()=>{if(Net.code)tell({bye:1}).catch(()=>{});Net.score={me:0,foe:0};Net.close();reset(null,true);{const g=stored(false);if(g){put(g);sync();draw();cpu()}}location.hash='net';route()};
window.netOver=()=>{store('kletka-room',null);if(!T.scored){T.scored=true;if(G.over.startsWith(sideRu(Net.me)))Net.score.me++;else if(G.over.startsWith(sideRu(Net.me=='w'?'b':'w')))Net.score.foe++}
 const s=tl`Счёт встреч: вы ${Net.score.me}, соперник ${Net.score.foe}.`,out=[tl('Новая комната'),leave],see=[tl('Посмотреть доску'),()=>{$('card').hidden=true;draw()}],won=G.over.startsWith(sideRu(Net.me))?1:G.over.startsWith(sideRu(Net.me=='w'?'b':'w'))?0:null,end=(t,bs)=>finale(won,won?tl('Победа!'):won===0?tl('Поражение'):tl(G.over.split(':')[0]),why(),[[Math.ceil(G.ply/2),tl('ходов')],[`${Net.score.me} : ${Net.score.foe}`,tl('счёт встреч')]],t,bs);
 if(T.bye)return end(tl('Соперник вышел.'),[[...out,1],see]);if(T.re)return card(T.want?tl('Начинаем реванш'):tl('Ждём ответа'),"",s+tl(' Цвета поменяются.'),[out]);
 end(T.want?tl('Соперник хочет реванш!'):tl('В реванше вы поменяетесь цветами.'),[[T.want?tl('Принять реванш'):tl('Реванш'),rematch,1],out,see])};
Net.resign=()=>{Net.put('quit',Net.me).catch(()=>{});F=null;rnd=Math.random;busy=false;Live.clear();$('arena').hidden=true;$('pad').classList.remove('on');G.over=`${sideRu(Net.me=='w'?'b':'w')} победили: вы сдались`;draw();netOver()};
Net.ui=()=>{$('emo').innerHTML=EMO.map((e,i)=>`<button class="btn" data-e="${i}" aria-label="${tl`Реакция ${e}`}">${e}</button>`).join('');$('emo').onclick=e=>{const k=e.target.closest('button')?.dataset.e;if(k)Net.react(+k)}};
// Экран не гаснет, пока идёт сетевая партия
let lock=null;Net.awake=async()=>{try{if(Net.code&&!document.hidden){if(!lock||lock.released)lock=await navigator.wakeLock?.request('screen')}else if(!Net.code){lock?.release();lock=null}}catch{}};let hid=0;const wake=()=>{if(!Net.code)return;pull();if(performance.now()-hid>10000){Wire.open();stream()}};document.addEventListener('visibilitychange',()=>{Net.awake();if(document.hidden)hid=performance.now();else wake()});addEventListener('online',()=>{hid=0;if(Net.code){pull();Wire.open();stream()}})}
function lobby(){const L=$('lobby');$('netinfo').hidden=!!(Net.code||Race.code);if(!Net.fb){L.innerHTML=`<p><b>${tl`Ещё не подключено.`}</b> ${tl`Игра по сети откроется на отдельном сайте, как только будет настроен сервер.`}</p>`;return}
 if(Race.on){L.innerHTML=`<p>${tl`Выживание вдвоём идёт.`}</p><button class="btn main" id="rback">${tl`Вернуться в бой`}</button>`;$('rback').onclick=()=>go('game');return}
 const duo=!!Race.code,code=Net.code||Race.code;if(duo||Net.code&&!Net.room?.b){const link=location.href.split('#')[0]+'#room-'+code;L.innerHTML=`<p>${tl`Код комнаты`}</p><p id="code">${code}</p><p>${duo?tl`Отправьте код или ссылку сопернику. Выживание начнётся само, как только он войдёт.`:tl`Отправьте код или ссылку сопернику. Партия начнётся сама, как только он войдёт.`}</p><div class="row">${navigator.share?`<button class="btn main" id="nshare">${tl`Отправить ссылку`}</button>`:''}<button class="btn${navigator.share?'':' main'}" id="ncopy">${tl`Скопировать ссылку`}</button><button class="btn" id="nstop">${tl`Отменить`}</button></div><p id="nmsg" role="status">${tl`Ждём соперника…`}</p>`;
  if($('nshare'))$('nshare').onclick=()=>navigator.share({title:tl('Бой за клетку'),text:tl('Сыграем? Код комнаты ')+code,url:link}).catch(()=>{});$('ncopy').onclick=async()=>{try{await navigator.clipboard.writeText(link);$('ncopy').textContent=tl('Скопировано')}catch{$('nmsg').textContent=link}};$('nstop').onclick=()=>{if(duo)Race.leave();else Net.quit();lobby()};return}
 if(Net.on&&G.mode=='net'){L.innerHTML=`<p>${tl`Партия идёт.`}</p>`;return}
 const v=$('ncode')?.value||'';L.innerHTML=`<div id="two2"><section><h2>${tl`Создать`}</h2><p>${tl`Вы получите код и ссылку для соперника. Вы играете белыми.`}</p><button class="btn main" id="nnew">${tl`Создать комнату`}</button></section><form id="njoin"><h2>${tl`Войти по коду`}</h2><label for="ncode">${tl`Код из 6 знаков`}</label><input id="ncode" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn main">${tl`Войти`}</button></form></div><p id="nmsg" role="status"></p><section id="duo"><h2>${tl`Выживание вдвоём`}</h2><p>${tl`Оба играют одной фигурой против одинаковых соперников. Кто победит больше, тот выиграл. Прокачка не действует. Выберите фигуру, и вы получите код для друга.`}</p><div class="runs">${[...'pnbrqk'].map(t=>`<button class="btn" data-duo="${t}"><img alt="" src="${PIC[t+'w']}"><b>${U[t].n}</b></button>`).join('')}</div></section>`;$('duo').onclick=e=>{const t=e.target.closest('[data-duo]')?.dataset.duo;if(t)Race.host(t)};
 $('ncode').value=v;$('nmsg').textContent=Net.msg;$('nnew').onclick=()=>{Net.score={me:0,foe:0};Net.create()};$('njoin').onsubmit=e=>{e.preventDefault();Net.score={me:0,foe:0};Net.join($('ncode').value)}}
