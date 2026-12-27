// Игра по сети через Firebase Realtime Database (обычные HTTP-запросы, без библиотек).
// Комната: rooms/КОД {w, b, created, quit, acts}. acts[n]: действие на полуходе n.
// Живые бои в live.js. Если защищался компьютер, второму приходит запись нажатий, по которой бой повторяется.
const ABC='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const Net={fb:window.KLETKA_FIREBASE,code:'',me:'',room:null,on:false,quiet:false,out:null,es:null,poll:0,tok:null,msg:'',lost:false};
{const store=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{return null}};
const post=async(url,body)=>{const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw Error('auth '+r.status);return r.json()};
async function login(){const T=Net.tok;if(T&&T.exp>Date.now()+60000)return T;const fb=Net.fb,ref=T?.ref||store('kletka-fb');let d;
 if(ref)try{const x=await post(`${fb.token||'https://securetoken.googleapis.com'}/v1/token?key=${fb.apiKey}`,{grant_type:'refresh_token',refresh_token:ref});d={id:x.id_token,uid:x.user_id,ref:x.refresh_token,sec:x.expires_in}}catch(e){if(e instanceof TypeError)throw e}
 if(!d){const x=await post(`${fb.auth||'https://identitytoolkit.googleapis.com'}/v1/accounts:signUp?key=${fb.apiKey}`,{returnSecureToken:true});d={id:x.idToken,uid:x.localId,ref:x.refreshToken,sec:x.expiresIn}}
 store('kletka-fb',d.ref);return Net.tok={...d,exp:Date.now()+d.sec*1000}}
const url=async p=>`${Net.fb.databaseURL.replace(/\/$/,'')}/${p}.json?auth=${(await login()).id}${Net.fb.ns?'&ns='+Net.fb.ns:''}`;
const db=async(p,m='GET',b)=>{const r=await fetch(await url(p),{method:m,body:b===undefined?undefined:JSON.stringify(b)});return{ok:r.ok,status:r.status,data:r.ok?await r.json():null}};
const say=t=>{Net.msg=t;lobby()};
Net.create=async()=>{say('Создаём комнату…');try{const u=await login();for(let k=0;k<4;k++){const c=[...crypto.getRandomValues(new Uint32Array(6))].map(x=>ABC[x%ABC.length]).join(''),r=await db('rooms/'+c,'PUT',{w:u.uid,created:{'.sv':'timestamp'}});if(r.ok)return open(c,'w')}say('Не удалось создать комнату. Проверьте правила базы.')}catch(e){say(/^auth/.test(e.message)?'Сервер не пускает игроков: включите анонимный вход в Firebase.':'Нет связи с сервером. Попробуйте ещё раз.')}};
Net.join=async(raw,again=0)=>{const c=String(raw).toUpperCase().replace(/[^A-Z0-9]/g,'');if(!/^[A-Z2-9]{6}$/.test(c))return say('Код состоит из 6 букв и цифр.');say('Входим…');
 try{const u=await login(),q=await db('rooms/'+c),r=q.data;if(!q.ok)throw Error('read '+q.status);if(!r){if(store('kletka-room')==c)store('kletka-room',null);return say('Такой комнаты нет. Проверьте код.')}if(r.w==u.uid)return open(c,'w');if(r.b==u.uid)return open(c,'b');if(r.b)return say('В этой комнате уже играют двое.');
  if(!(await db(`rooms/${c}/b`,'PUT',u.uid)).ok)return say('Комнату только что заняли.');open(c,'b')}catch(e){if(again>0&&!Net.code){say('Нет связи, пробуем ещё раз…');return setTimeout(()=>Net.code||Net.join(raw,again-1),2000)}say(/^auth/.test(e.message)?'Сервер не пускает игроков: включите анонимный вход в Firebase.':'Нет связи с сервером. Попробуйте ещё раз.')}};
function open(c,me){Net.close();Object.assign(Net,{code:c,me,room:null,on:false,msg:''});store('kletka-room',c);lobby();listen();pull()}
async function listen(){const c=Net.code;clearInterval(Net.poll);Net.poll=setInterval(()=>document.hidden||pull(),6000);
 try{const e=new EventSource(await url('rooms/'+c));if(Net.code!=c)return e.close();Net.es=e;for(const k of['put','patch'])e.addEventListener(k,x=>{let m;try{m=JSON.parse(x.data)}catch{}if(m?.path?.startsWith('/live')){if(m.path=='/live/'+(Net.me=='w'?'b':'w')&&typeof m.data=='string')Live.get(m.data);return}pull()});e.addEventListener('auth_revoked',()=>{e.close();if(Net.code==c)listen()})}catch{}}
Net.put=(p,v)=>db(`rooms/${Net.code}/${p}`,'PUT',v);Net.get=p=>db(`rooms/${Net.code}/${p}`);
Net.close=()=>{Live.close();Net.es?.close();clearInterval(Net.poll);Net.es=null;Net.code='';Net.on=false;Net.out=null;Net.lost=false};
async function pull(){const c=Net.code;if(!c)return;try{const r=await db('rooms/'+c);if(c!=Net.code)return;if(r.ok&&r.data){Net.room=r.data;if(Net.lost){Net.lost=false;draw()}if(Net.out)flush();tick();Live.link(r.data)}}catch{if(!Net.lost){Net.lost=true;if(Net.on)draw()}}}
Net.pull=pull;
function begin(){Net.on=true;train=null;reset(true);Object.assign(G,{b:start(),fmt:'full',mode:'net',me:Net.me,lvl:1,log:[]});Net.quiet=true;try{for(let a;!G.over&&(a=Net.room.acts?.[G.ply]);)if(!perform(a))break}finally{Net.quiet=false}
 location.hash='game';route();draw();if(!G.over)toast(Net.me=='w'?'Соперник здесь. Вы белые, ваш ход!':'Вы играете чёрными')}
const fake=a=>({win:a.w,f:[{hp:a.h,max:1},{hp:a.h,max:1}]});
// Чужие данные проверяем так же строго, как свой ход
function legal(a){if(!a||typeof a!='object')return false;if(a.k){if(!MAG[a.k]||!G.mag[G.turn][a.k])return false;from=-1;if(!targets(a.k,G.turn).includes(a.i))return false;if(a.k=='t'){from=a.i;const ok=targets('t',G.turn).includes(a.t);from=-1;return ok}return true}
 return G.b[a.f]?.c==G.turn&&moves(G.b,a.f).includes(a.t)&&(!G.b[a.t]||(a.w===0||a.w===1)&&a.h>0&&a.h<=1)}
function perform(a){if(!legal(a)){Net.bad=true;return false}if(a.k){cast(a.k,a.i,a.t??-1);return true}const p=G.b[a.f],d=G.b[a.t];if(!d){play(a.f,a.t);return true}
 G.pend=[a.f,a.t];G.last=[a.f,a.t];sel=-1;if(Net.quiet){settle(fake(a));return true}
 busy=true;draw();const pic=p=>`<span><img alt="" src="${PIC[p.t+p.c]}">${U[p.t].n}</span>`,end=()=>settle(fake(a));
 card('Соперник нападает',pic(p)+'<span>против</span>'+pic(d),`Клетка ${sqName(a.t)}. Соперник уже провёл этот бой.`,[...(typeof a.r=='string'?[['Смотреть бой',()=>fight(p,d,a.t,{...a,end}),1]]:[]),['Сразу к итогу',end]]);return true}
function tick(){const r=Net.room;if(!r||Net.quiet)return;if(!r.b)return lobby();if(!Net.on)return begin();if(G.mode!='net'||G.over)return;
 if(r.quit&&r.quit!=Net.me&&(!F||F.view)){F=null;rnd=Math.random;busy=false;Live.clear();$('arena').hidden=true;$('pad').classList.remove('on');G.over=`${side(Net.me)} победили: соперник сдался`;draw();return netOver()}
 if(Live.tick(r)||F||busy)return;
 const a=r.acts?.[G.ply];if(a&&G.turn!=Net.me&&!perform(a)){G.over='Партия остановлена: данные не совпали';draw();netOver()}}
Net.tick=tick;Net.finish=a=>settle(fake(a));
Net.send=a=>{Net.out=[G.ply,a];flush()};let sending=false;
async function flush(){if(!Net.out||sending)return;sending=true;const c=Net.code,[n,a]=Net.out,done=()=>{if(Net.out?.[0]==n)Net.out=null};try{const r=await db(`rooms/${c}/acts/${n}`,'PUT',a);if(r.ok)done();else if((await db(`rooms/${c}/acts/${n}`)).data)done();else toast('Ход не отправлен, повторяем');if(Net.lost){Net.lost=false;draw()}}catch{Net.lost=true;draw()}sending=false;if(Net.out&&Net.code==c)setTimeout(flush,2500)}
Net.quit=()=>{if(Net.code&&Net.on&&!G.over)db(`rooms/${Net.code}/quit`,'PUT',Net.me).catch(()=>{});store('kletka-room',null);Net.close()};
Net.resume=()=>{const h=location.hash.match(/^#room-([A-Za-z0-9]{6})$/)?.[1],c=h||store('kletka-room');if(Net.fb&&c){if(h){location.hash='net';route()}Net.join(c,30)}};
window.netOver=()=>{store('kletka-room',null);card(G.over,'','В сетевой игре монеты не начисляются.',[['Новая комната',()=>{Net.close();reset();location.hash='net';route()},1],['Посмотреть доску',()=>$('card').hidden=true]])}}
function lobby(){const L=$('lobby');if(!Net.fb){L.innerHTML='<p><b>Ещё не подключено.</b> Игра по сети откроется на отдельном сайте, как только будет настроен сервер.</p>';return}
 if(Net.code&&!Net.room?.b){const link=location.href.split('#')[0]+'#room-'+Net.code;L.innerHTML=`<p>Код комнаты</p><p id="code">${Net.code}</p><p>Отправьте код или ссылку сопернику. Партия начнётся сама, как только он войдёт.</p><div class="row"><button class="btn main" id="ncopy">Скопировать ссылку</button><button class="btn" id="nstop">Отменить</button></div><p id="nmsg" role="status">Ждём соперника…</p>`;
  $('ncopy').onclick=async()=>{try{await navigator.clipboard.writeText(link);$('ncopy').textContent='Скопировано'}catch{$('nmsg').textContent=link}};$('nstop').onclick=()=>{Net.quit();lobby()};return}
 if(Net.on&&G.mode=='net'){L.innerHTML='<p>Партия идёт.</p>';return}
 const v=$('ncode')?.value||'';L.innerHTML=`<div id="two2"><section><h2>Создать</h2><p>Вы получите код и ссылку для соперника. Вы играете белыми.</p><button class="btn main" id="nnew">Создать комнату</button></section><form id="njoin"><h2>Войти по коду</h2><label for="ncode">Код из 6 знаков</label><input id="ncode" maxlength="8" autocomplete="off" autocapitalize="characters" spellcheck="false"><button class="btn main">Войти</button></form></div><p id="nmsg" role="status"></p>`;
 $('ncode').value=v;$('nmsg').textContent=Net.msg;$('nnew').onclick=()=>Net.create();$('njoin').onsubmit=e=>{e.preventDefault();Net.join($('ncode').value)}}
