// Перенос прогресса на другой телефон и запасная копия.
// Код из 12 знаков: первые 6 это комната на сервере, последние 6 ключ шифра, он на сервер не уходит.
// Копия лежит в sig/w своей комнаты, менять её может только этот телефон. Дальше она обновляется сама.
const Save={};
{const KEY='kletka-save',OLD='kletka-profile-old',get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
let msg='',found=null,busyS=false,T=0;
const B=new TextEncoder,b64=u=>{let s='';for(const x of u)s+=String.fromCharCode(x);return btoa(s)},un=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const cipher=async(room,key)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:B.encode('kletka'+room),iterations:200000},await crypto.subtle.importKey('raw',B.encode(key),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const lock=async(m,o)=>{const iv=crypto.getRandomValues(new Uint8Array(12)),d=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await cipher(m.r,m.k),B.encode(JSON.stringify(o))));return'P1.'+b64(iv)+'.'+b64(d)};
const open=async(r,k,s)=>{const[v,iv,d]=String(s).split('.');if(v!='P1')throw Error(tl('пусто'));return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un(iv)},await cipher(r,k),un(d))))};
const write=async m=>(await Net.db(`rooms/${m.r}/sig/w`,'PUT',await lock(m,P))).status;
const when=t=>new Date(t).toLocaleString(lang,{day:'numeric',month:'long',hour:'2-digit',minute:'2-digit'}),things=p=>Object.keys(p.inv).length;
// После изменений копия обновляется через 20 секунд, чтобы не писать на каждую монету
Save.soon=(ms=20000)=>{const m=get(KEY);if(!m||!Net.fb||T)return;T=setTimeout(async()=>{T=0;const m=get(KEY),ts=P.ts;if(!m||m.dead||m.ts==ts)return;try{const s=await write(m);if(s==200){const now=get(KEY);if(now?.r==m.r)set(KEY,{...m,ts,at:Date.now()});if(P.ts!=ts)Save.soon();return show()}
  if(s==401||s==403){set(KEY,{...m,dead:1});return show()}}catch{}Save.soon(60000)},ms)};
const step=async f=>{if(busyS)return;busyS=true;msg=tl('Подождите…');show();try{await f()}catch{msg=tl('Нет связи с сервером. Попробуйте ещё раз.')}busyS=false;show()};
Save.make=()=>step(async()=>{const r=await Net.newRoom();if(!r)throw 0;const m={r,k:[...crypto.getRandomValues(new Uint32Array(6))].map(x=>ABC[x%ABC.length]).join('')},ts=P.ts;if(await write(m)!=200)throw 0;set(KEY,{...m,ts,at:Date.now()});msg=tl('Готово. Запишите код или сделайте снимок экрана.')});
Save.drop=()=>step(async()=>{const m=get(KEY);if(m){const s=(await Net.db(`rooms/${m.r}/sig/w`,'PUT','')).status;if(s!=200&&s!=401&&s!=403)throw 0;set(KEY,null)}msg=tl('Копия удалена, код больше не работает.')});
Save.find=raw=>step(async()=>{found=null;const c=String(raw).toUpperCase().replace(/[^A-Z0-9]/g,'');if(!/^[A-Z2-9]{12}$/.test(c)){msg=tl('В коде 12 букв и цифр.');return}const q=await Net.db(`rooms/${c.slice(0,6)}/sig/w`);if(!q.ok)throw 0;try{found=norm(await open(c.slice(0,6),c.slice(6),q.data));msg=''}catch{msg=tl('По этому коду ничего нет. Проверьте буквы.')}});
const swap=(p,back)=>{if(net()&&!G.over){msg=tl('Сначала закончите партию по сети.');return show()}if(!set(OLD,back)){msg=tl('На телефоне нет места, прогресс не тронут.');return show()}P=norm(p);found=null;keep();draw();msg=tl('Готово, прогресс заменён.');show()};
Save.take=()=>found&&swap(found,P);Save.undo=()=>{const o=get(OLD);if(o)swap(norm(o),P)};
const show=Save.show=()=>{const L=$('carrybox');if(!L)return;const typed=$('scode')?.value||'',m=get(KEY),old=get(OLD),sum=p=>tl`${coin}${p.coins}, вещей: ${things(p)}, побед в партиях: ${p.st.w}`,dis=busyS?'disabled':'';
 if(!Net.fb||!window.crypto?.subtle){L.innerHTML=`<p>${tl`Здесь это недоступно: откройте игру на её сайте.`}</p>`;return}
 L.innerHTML=(m?`<p>${tl`Ваш код:`}</p><p id="mycode">${m.r.slice(0,3)} ${m.r.slice(3)} ${m.k.slice(0,3)} ${m.k.slice(3)}</p><p>${tl`${m.dead?tl('Копия больше не обновляется с этого телефона. Удалите её и получите новый код.'):tl`Копия от ${when(m.at)}. Обновляется сама, пока вы играете.`} Не показывайте код чужим: по нему видно ваш прогресс.`}</p><div class="row"><button class="btn main" data-save="copy">${tl`Скопировать код`}</button><button class="btn" data-save="drop" ${dis}>${tl`Удалить копию`}</button></div>`
  :`<p>${tl`Монеты и вещи хранятся только на этом телефоне. Получите код, и копия будет лежать на сервере: по коду её можно открыть на другом телефоне или вернуть, если всё сотрётся.`}</p><div class="row"><button class="btn main" data-save="make" ${dis}>${tl`Получить код`}</button></div>`)
 +(found?`<p><b>${tl`Нашли прогресс.`}</b><br>${tl`По коду: ${sum(found)}.`}<br>${tl`Сейчас здесь: ${sum(P)}.`}</p><div class="row"><button class="btn main" data-save="take">${tl`Заменить`}</button><button class="btn" data-save="no">${tl`Оставить как есть`}</button></div>`
  :`<form id="sform"><label for="scode">${tl`Есть код с другого телефона?`}</label><input id="scode" maxlength="20" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="${tl`12 знаков`}"><button class="btn" ${dis}>${tl`Открыть`}</button></form>`)
 +(old&&!found?`<p>${tl`До замены здесь было: ${sum(norm(old))}.`}</p><div class="row"><button class="btn" data-save="undo">${tl`Вернуть прежний прогресс`}</button></div>`:'')+`<p role="status" id="smsg">${msg}</p>`;
 if($('scode')){$('scode').value=typed;$('sform').onsubmit=e=>{e.preventDefault();Save.find($('scode').value)}}
 L.onclick=async e=>{const k=e.target.closest('[data-save]')?.dataset.save;if(!k)return;if(k=='copy'){try{await navigator.clipboard.writeText(m.r+m.k);msg=tl('Код скопирован.')}catch{msg=tl('Не вышло скопировать: перепишите код вручную.')}return show()}if(k=='no'){found=null;msg='';return show()}Save[k]()}};
Save.ui=()=>{$('carry').addEventListener('toggle',()=>{msg='';if($('carry').open)show()});Save.soon(3000)}}
