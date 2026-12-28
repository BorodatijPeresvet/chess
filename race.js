// Выживание вдвоём: оба играют одной фигурой против одинаковых соперников на одинаковых аренах, силы равны.
// Комната обычная, правила базы не меняются. Состояние игрока лежит в sig/w и sig/b строкой «R1.{…}»:
// t фигура и s зерно (их задаёт хозяин), r номер забега, n побед, h здоровье, x закончил, d сколько здоровья осталось у победившего соперника, re хочет реванш, bye вышел, z счётчик записей.
const Race={code:'',me:'',on:false};
{const KEY='kletka-race',STALE=40000,store=v=>{try{v?localStorage.setItem(KEY,v):localStorage.removeItem(KEY)}catch{}};
let mine,foe,host,timer2=0,sent=0,heard=0,dirty=false,sending=false,shown='',scored=false,score=[0,0],fails=0;
const num=(v,a,b)=>Math.min(b,Math.max(a,+v||0)),pack=o=>'R1.'+JSON.stringify(o);
Race.is=r=>typeof r?.sig?.w=='string'&&r.sig.w.startsWith('R1.');
// Чужую строку разбираем строго: числа в своих пределах, остальное отбрасываем
const read=s=>{if(typeof s!='string'||s.length>400||!s.startsWith('R1.'))return null;let o;try{o=JSON.parse(s.slice(3))}catch{return null}if(!o||typeof o!='object')return null;return{t:'pnbrqk'.includes(o.t)&&String(o.t).length==1?o.t:'',s:num(o.s,0,2**31)|0,r:num(o.r,0,999)|0,n:num(o.n,0,999)|0,h:num(o.h,0,1),d:num(o.d,0,1),x:o.x?1:0,re:o.re?1:0,bye:o.bye?1:0,z:num(o.z,0,1e9)}};
const fresh2=r=>({...(Race.me=='w'?{t:host.t,s:host.s}:{}),r,n:0,h:1,d:1,z:mine?.z||0});
const tell=o=>{Object.assign(mine,o);dirty=true;flush()};
async function flush(){if(sending||!dirty||!Race.code)return;sending=true;const c=Race.code;try{while(dirty&&Race.code==c){dirty=false;mine.z++;const r=await Net.db(`rooms/${c}/sig/${Race.me}`,'PUT',pack(mine));if(!r.ok)throw 0;sent=performance.now()}}catch{dirty=true}sending=false}
const say=t=>{Net.msg=t;lobby()};
function take(c,me){Net.close();Object.assign(Race,{code:c,me,on:false});store(c);foe=null;scored=false;score=[0,0];shown='';fails=0;heard=performance.now();clearInterval(timer2);timer2=setInterval(poll,2000)}
Race.host=async t=>{if(Race.busy)return;Race.busy=true;say(tl('Создаём комнату…'));try{const c=await Net.newRoom();if(!c)throw 0;host={t,s:Math.random()*2**31|0};take(c,'w');mine=null;mine=fresh2(1);const r=await Net.db(`rooms/${c}/sig/w`,'PUT',pack(mine));if(!r.ok)throw 0;say('')}catch{Race.close();say(tl('Нет связи с сервером. Попробуйте ещё раз.'))}Race.busy=false};
// Вход по тому же коду, что и в партию. Кто перезагрузил страницу посреди забега, остаётся с тем, что успел
Race.enter=async(c,r,uid)=>{const me=r.w==uid?'w':r.b==uid?'b':'';host=read(r.sig.w);if(!host?.t)return say(tl('Такой комнаты нет. Проверьте код.'));if(!me&&host.bye){store('');return say(tl('Соперник вышел.'))}if(!me&&r.b)return say(tl('В этой комнате уже играют двое.'));
 if(!me&&!(await Net.db(`rooms/${c}/b`,'PUT',uid)).ok)return say(tl('Комнату только что заняли.'));take(c,me||'b');Net.msg='';const old=me&&read(r.sig[me]);mine=old||null;if(old&&(old.bye||old.x&&!r.b)){Race.close();return lobby()}
 if(old&&r.b){foe=read(r.sig[me=='w'?'b':'w']);if(foe&&foe.r>=old.r){Race.on=true;tell({x:1});return judge()}}if(!old){mine=fresh2(1);tell({})}lobby();poll()};
let polling=false;async function poll(){const c=Race.code;if(!c||document.hidden||polling)return;polling=true;try{const q=await Net.db('rooms/'+c);if(c!=Race.code)return;if(q.ok&&q.data){fails=0;const f=read(q.data.sig?.[Race.me=='w'?'b':'w']);if(f&&(!foe||f.z!=foe.z))heard=performance.now();if(f)foe=f;if(Race.me=='b'&&f)host=f}else if(q.ok){Race.close();return lobby()}step2()}catch{fails++}finally{polling=false}
 if(Race.on&&Run.on&&!mine.x&&performance.now()-sent>8000)tell({});else if(dirty)flush();if(Race.on)look()}
function step2(){if(!foe)return;if(mine.re&&(foe.re&&foe.r==mine.r||foe.r>mine.r)){mine=fresh2(mine.r+1);Race.on=scored=false;tell({})}
 if(!Race.on){if(foe.bye){if(page=='net'){Race.close();return say(tl('Соперник вышел.'))}return judge()}if(foe.r==mine.r&&!mine.x)begin();return}
 if(foe.bye)foe.x=1;look();if(mine.x)judge()}
function begin(){Race.on=true;shown='';heard=performance.now();if(!Run.on&&(F||busy)){F=null;G.pend=null;busy=false}Run.start(host.t,true);toast(tl('Соперник здесь. Одинаковые противники, силы равны!'));tell({})}
// Соперники и арены одни и те же у обоих
Race.seed=n=>(host.s+mine.r*7919+n*104729)|0;Race.sq=n=>Run.SQ[seeded(Race.seed(n))()*6|0];
Race.sky=()=>{const f=foe;return f?`<b>${tl`Соперник`}</b><br>${f.x?tl`Выбыл, побед ${f.n}`:tl`Побед ${f.n}`}`:''};
const look=()=>{if(Run.on?.race)$('sky').innerHTML=Race.sky()};
const rank=()=>mine.n!=foe.n?Math.sign(mine.n-foe.n):Math.sign(foe.d-mine.d);
// Соперник уже выбыл, а побед больше: дальше биться незачем
Race.won=(n,h)=>{tell({n,h});if(foe?.x&&n>foe.n){tell({x:1});Race.stop();judge();return true}return false};
Race.stop=()=>{if(!Run.on)return;Run.clean();busy=true;draw()};
Race.over=d=>{if(mine.x)return judge();Race.stop();tell({x:1,d:Math.round(d*1000)/1000});judge()};
function judge(){if(!foe||!Run.on&&page!='game'){if(!foe)return;go('game')}const old=performance.now()-heard>STALE&&!foe.x;
 if(!foe.x&&!foe.bye){const k='w'+foe.n+old;if(shown==k)return;shown=k;return card(tl('Ждём соперника'),'',tl`Ваших побед ${mine.n}, у соперника пока ${foe.n}.`+(old?' '+tl('Он давно не отвечает.'):''),[...(old?[[tl('Закончить без него'),()=>{foe.x=1;judge()},1]]:[]),[tl('Выйти'),quit]])}
 const w=rank(),k='e'+foe.bye+foe.re+(mine.re||0)+mine.r;if(shown==k)return;shown=k;if(!scored){scored=true;if(w)score[w>0?0:1]++}
 if(mine.re&&!foe.bye)return card(tl('Ждём ответа'),'',tl('Реванш той же фигурой, соперники будут другими.'),[[tl('Выйти'),quit]]);
 finale(w>0?1:w<0?0:null,w>0?tl('Победа!'):w<0?tl('Поражение'):tl('Ничья'),mine.n==foe.n&&w?tl('Побед поровну, решил последний бой.'):tl('Выживание вдвоём'),[[`${mine.n} : ${foe.n}`,tl('побед подряд')],[`${score[0]} : ${score[1]}`,tl('счёт встреч')]],foe.bye?tl('Соперник вышел.'):foe.re?tl('Соперник хочет реванш!'):'',[...(foe.bye?[]:[[foe.re?tl('Принять реванш'):tl('Реванш'),()=>{tell({re:1});shown='';judge();poll()},1]]),[tl('Выйти'),quit]])}
const quit=()=>{Race.leave();Run.drop();go('net')};
// Выход: сопернику уходит последнее слово, даже если ответа уже не ждём
Race.leave=()=>{if(!Race.code)return;const c=Race.code,m={...mine,x:1,bye:1,z:mine.z+1};Net.db(`rooms/${c}/sig/${Race.me}`,'PUT',pack(m)).catch(()=>{});Race.close()};
Race.close=()=>{clearInterval(timer2);store('');Object.assign(Race,{code:'',me:'',on:false});dirty=false};
Race.saved=()=>{try{return localStorage.getItem(KEY)}catch{return null}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Race.code){heard=performance.now();poll()}})}
