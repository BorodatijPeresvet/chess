// Постоянное соединение с базой (WebSocket), втрое быстрее отдельных запросов.
// Это обычный протокол Firebase Realtime Database: сообщения {t:'d', d:{r номер, a действие, b данные}}.
// auth вход, q подписка, p запись. Если соединения нет, net.js работает как раньше: запросами и потоком событий.
const Wire={};
{const now=()=>performance.now();let ws=null,on=false,no=0,wait=new Map,run=0,host='',beat=0,fails=0,retry=0,need=0,parts=[],opened=0;
const send=(a,b)=>{const m=JSON.stringify({t:'d',d:{r:++no,a,b}});for(let i=0;m.length>16000&&i<m.length;i+=16000){if(!i)ws.send(String(Math.ceil(m.length/16000)));ws.send(m.slice(i,i+16000))}if(m.length<=16000)ws.send(m);wait.set(no,now());return no};
// Событий может прийти несколько сразу, комнату читаем один раз
let nud=0;const nudge=()=>{nud||=setTimeout(()=>{nud=0;Net.pull()},20)};
const oldest=()=>{for(const t of wait.values())return now()-t;return 0};
Wire.ready=()=>on&&ws?.readyState==1;
Wire.slow=()=>oldest()>1200;
// true: отправлено. Больше десяти кадров без ответа не копим
Wire.put=(p,d)=>{if(!Wire.ready())return false;if(wait.size<10)send('p',{p:`/rooms/${Net.code}/${p}`,d});return true};
const stop=()=>{on=false;wait.clear();parts=[];need=0;clearInterval(beat);if(ws){ws.onmessage=ws.onclose=ws.onerror=null;try{ws.close()}catch{}}ws=null};
Wire.close=()=>{run++;clearTimeout(retry);stop()};
// Обрыв: сразу возвращаемся на запасной путь и пробуем снова, каждый раз чуть реже
const lost=k=>{if(k!=run)return;stop();Net.stream();clearTimeout(retry);retry=setTimeout(()=>k==run&&Net.code&&Wire.open(),Math.min(30000,1000*2**fails++))};
Wire.open=async()=>{Wire.close();const k=run,c=Net.code,fb=Net.fb;if(!c||!window.WebSocket)return;let T;try{T=await Net.login()}catch{return lost(k)}if(k!=run)return;
 const u=new URL(fb.databaseURL),sec=u.protocol=='https:',ns=fb.ns||u.host.split('.')[0];opened=now();
 try{ws=new WebSocket(`${sec?'wss':'ws'}://${host||u.host}/.ws?v=5&ns=${ns}`)}catch{return lost(k)}
 const foe=Net.me=='w'?'b':'w',room='rooms/'+c;let login=0;ws.onclose=ws.onerror=()=>lost(k);
 ws.onmessage=e=>{if(k!=run)return;let s=e.data;if(typeof s!='string')return;if(need){parts.push(s);if(--need)return;s=parts.join('');parts=[]}else if(/^\d{1,4}$/.test(s)){need=+s;return}
  let m;try{m=JSON.parse(s)}catch{return}const d=m.d;
  if(m.t=='c'){if(d.t=='h')login=send('auth',{cred:T.id});if(d.t=='r'&&/^[\w.-]+\.firebasedatabase\.app$/.test(d.d)){host=d.d;fails=0;return Wire.open()}if(d.t=='s'||d.t=='e')lost(k);return}
  if(m.t!='d'||!d)return;
  if(d.r){wait.delete(d.r);if(d.r==login){if(d.b?.s!='ok'){host='';return lost(k)}for(const p of['live/'+foe,'acts','duel','sig','b','quit'])send('q',{p:`/${room}/${p}`,h:''});on=true;Net.stream();nudge();setTimeout(()=>{if(k==run&&on)fails=0},10000)}return}
  if(d.a=='ac')return lost(k);if(d.a!='d'&&d.a!='m')return;
  if(d.b?.p==room+'/live/'+foe){if(typeof d.b.d=='string'){Live.get(d.b.d);Net.hear(d.b.d)}}else nudge()};
 // Раз в 25 секунд подаём голос; сервер не отвечает на записи 5 секунд, значит соединение умерло
 let ping=now();beat=setInterval(()=>{if(k!=run)return;if(!on){if(now()-opened>8000)lost(k);return}if(oldest()>5000)return lost(k);if(now()-ping>25000){ping=now();send('s',{c:{}})}},1000)}}
