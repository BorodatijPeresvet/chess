// Звуки и эффекты ударов. Звуки синтезируются на лету: скачивать нечего, работает без сети.
// У каждой фигуры три звука: замах (a), попадание (h), приём (s).
const FX={};
{const buf=new WeakMap,bus=new WeakMap,last={};
const noise=C=>{if(!buf.has(C)){const b=C.createBuffer(1,C.sampleRate,C.sampleRate),d=b.getChannelData(0);let r=7;for(let i=0;i<d.length;i++){r=(r*16807)%2147483647;d[i]=r/1073741823-1}buf.set(C,b)}return buf.get(C)};
const env=(C,o,v,t,d,at)=>{const g=C.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+at);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);return g};
const kit=(C,out,t0,k)=>({
 tone(f,to,d,v,ty='sine',at=0,a=.004){const o=C.createOscillator(),t=t0+at;o.type=ty;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);env(C,o,v*k,t,d,a).connect(out);o.start(t);o.stop(t+d+.02)},
 hiss(f,to,d,v,ty='bandpass',q=1,at=0,a=.004){const n=C.createBufferSource(),z=C.createBiquadFilter(),t=t0+at;n.buffer=noise(C);n.loop=true;z.type=ty;z.Q.value=q;z.frequency.setValueAtTime(f,t);z.frequency.exponentialRampToValueAtTime(Math.max(30,to),t+d);n.connect(z);env(C,z,v*k,t,d,a).connect(out);n.start(t,(f%97)/100);n.stop(t+d+.02)}});
const S=FX.sounds={
 // Пешка: свист пики и короткий укол
 pa:s=>{s.hiss(1500,5200,.13,.28,'bandpass',1.6);s.tone(420,900,.08,.06,'triangle')},
 ph:s=>{s.hiss(3800,1400,.06,.34,'highpass',.7);s.tone(260,90,.12,.3,'triangle')},
 ps:s=>{s.tone(330,660,.3,.14,'triangle');s.tone(990,1000,.45,.06);s.hiss(700,2600,.2,.1)},
 // Конь: топот копыт и тяжёлый толчок
 na:s=>{for(const[t,v]of[[0,.3],[.07,.24],[.15,.34]]){s.tone(420,170,.09,v,'triangle',t);s.hiss(1100,500,.06,v*.7,'bandpass',.8,t)}},
 nh:s=>{s.tone(360,90,.28,.45,'triangle');s.tone(150,50,.2,.3);s.hiss(1100,260,.2,.45,'lowpass',.7)},
 ns:s=>{s.tone(180,640,.45,.13,'triangle');s.hiss(400,2400,.45,.16,'bandpass',1.2)},
 // Слон: шипящая струя воды и всплеск
 ba:s=>{s.hiss(900,2600,.5,.3,'bandpass',.8,0,.06);s.hiss(3200,5200,.48,.12,'highpass',.7,0,.06);s.tone(240,420,.4,.1,'sine',0,.05)},
 bh:s=>{s.hiss(2400,700,.12,.3,'bandpass',.9);s.tone(620,240,.09,.14,'sine')},
 bs:s=>{[1046,1318,1568,2093].forEach((f,i)=>s.tone(f,f*1.01,.35,.09,'sine',i*.05));s.hiss(7000,3000,.4,.07,'highpass')},
 // Ладья: пушечный выстрел и взрыв
 ra:s=>{s.tone(300,60,.34,.4,'triangle');s.tone(120,40,.25,.25);s.hiss(1900,260,.32,.6,'lowpass',.6)},
 rh:s=>{s.tone(240,45,.4,.35,'triangle');s.tone(95,30,.35,.25);s.hiss(2600,220,.5,.75,'lowpass',.6);s.hiss(3000,900,.07,.2)},
 rs:s=>{for(let i=0;i<4;i++){s.tone(300-i*20,80,.22,.25,'triangle',i*.07);s.hiss(1700,300,.18,.22,'lowpass',.6,i*.07)}},
 // Ферзь: россыпь стекла
 qa:s=>[1500,1900,2400].forEach((f,i)=>s.tone(f,f*1.5,.12,.08,'triangle',i*.035)),
 qh:s=>{[3100,4200,2500,3600].forEach((f,i)=>s.tone(f,f*.9,.13,.09,'triangle',i*.018));s.hiss(6500,3500,.12,.2,'highpass');s.tone(240,90,.1,.2,'triangle')},
 qs:s=>{s.tone(300,2400,.28,.12,'triangle');s.tone(2400,500,.3,.08,'sine',.2);s.hiss(800,6000,.35,.12)},
 // Король: взмах меча и звон стали
 ka:s=>{s.hiss(700,3600,.2,.36,'bandpass',1.3,0,.05);s.tone(1900,1850,.22,.03,'sine',.05)},
 kh:s=>{for(const[f,v]of[[1870,.12],[2790,.09],[4130,.06]])s.tone(f,f*.99,.38,v,'sine');s.hiss(4000,1500,.08,.4,'highpass');s.tone(190,60,.16,.34,'triangle')},
 ks:s=>{s.tone(130,240,.6,.2,'sawtooth',0,.03);s.tone(196,360,.6,.14,'sawtooth',.03,.03);s.hiss(700,1900,.5,.2)},
 block:s=>{s.tone(1250,1240,.3,.13);s.tone(1980,1960,.22,.08);s.hiss(3000,1800,.05,.25)},
 dash:s=>s.hiss(800,3200,.16,.16,'bandpass',.9,0,.03),
 land:s=>{s.tone(280,55,.4,.4,'triangle');s.hiss(1500,220,.38,.55,'lowpass',.6)},
 puff:s=>s.hiss(900,300,.07,.08),
 ko:s=>{s.tone(520,70,.7,.4,'triangle');s.hiss(2600,80,.6,.4,'lowpass',.6);[523,659,784,1046].forEach((f,i)=>s.tone(f,f,.3,.12,'triangle',.28+i*.09))}};
// Выравнивание громкости для динамика телефона, посчитано в tools/fx.js write
FX.gain=/*GAIN*/{"pa":2.86,"ph":1.66,"ps":1.36,"na":0.84,"nh":0.82,"ns":3.69,"ba":0.88,"bh":2.65,"bs":1.5,"ra":0.49,"rh":0.91,"rs":1.38,"qa":2.36,"qh":2.07,"qs":1.83,"ka":2.4,"kh":1.17,"ks":1.47,"block":1.4,"dash":4.13,"land":1.07,"puff":7.81,"ko":0.55}/*END*/;
FX.render=(C,out,t,n,k=1)=>S[n]?.(kit(C,out,t,k*(FX.gain[n]??1)));
FX.play=(n,k=1)=>{if(!sound||!S[n])return;try{ac??=new AudioContext;if(ac.state=='suspended')ac.resume();const t=ac.currentTime;if(t-(last[n]??-1)<.045)return;last[n]=t;if(!bus.has(ac)){const c=ac.createDynamicsCompressor();c.threshold.value=-14;c.ratio.value=6;c.attack.value=.002;c.release.value=.12;c.connect(ac.destination);bus.set(ac,c)}FX.render(ac,bus.get(ac),t,n,k)}catch{}};
// ---------- Частицы. Высота попадания: уровень груди ----------
const R=(a,b)=>a+Math.random()*(b-a),put=(x,y,o)=>parts.push({x,y,vx:0,vy:0,l:.3,...o,L:o.l??.3}),fan=(n,x,y,a,w,v0,v1,o)=>{for(let i=0;i<n;i++){const A=a+R(-w,w),v=R(v0,v1);put(x,y,{vx:Math.cos(A)*v,vy:Math.sin(A)*v,a:A,...o,l:(o.l??.3)*R(.7,1.2)})}};
FX.hit=(t,x,y,a,d,few)=>{const n=few?.25:1,N=k=>Math.ceil(k*n);y-=26;put(x,y,{fx:'star',r:t=='b'&&d<5?9:16+Math.min(26,d*1.1),a:R(0,1),c:{r:'#ff9a2e',b:'#d8f4ff',q:'#c8f4ff'}[t]||'#fff3a8',l:.22});
 if(t=='p'){put(x,y,{fx:'cut',a,r:40,w:8,c:'#fff8e8',l:.28});fan(N(7),x,y,a,.5,160,340,{fx:'line',c:'#ffc933',r:13,l:.32})}
 else if(t=='k'){put(x,y,{fx:'cut',a:a-.9,r:60,w:14,c:'#fff8e8',l:.34});fan(N(12),x,y,a-.9,.7,200,430,{fx:'line',c:'#ffc933',r:17,l:.36})}
 else if(t=='n'){for(let i=0;i<N(6);i++)put(x+R(-16,16),y+R(20,34),{fx:'smoke',c:'#cdb48a',r:R(9,16),vx:Math.cos(a)*R(20,120),vy:R(-40,5),l:.45});fan(N(6),x,y,a,1,140,300,{fx:'chip',c:'#7a5a3a',r:5,l:.4,g2:500})}
 else if(t=='b')fan(N(d<5?3:12),x,y,a,1.3,70,230,{fx:'drop',c:'#8fdcff',r:5,l:.4,g2:520});
 else if(t=='r'){for(let i=0;i<N(8);i++)put(x+R(-10,10),y+R(-10,10),{fx:'smoke',c:i%2?'#5b4a52':'#ff7a1f',r:R(12,22),vx:R(-90,90),vy:R(-110,10),l:.5});fan(N(9),x,y,0,Math.PI,160,360,{fx:'chip',c:'#24131c',r:6,l:.5,g2:600})}
 else fan(N(13),x,y,a,1.5,120,380,{fx:'shard',c:'#7fe3ea',r:10,l:.42,g2:300})};
FX.swing=(t,e,a,few)=>{if(few)return;const x=e.x+Math.cos(a)*34,y=e.y-24+Math.sin(a)*34;if(t=='r'){put(x,y,{fx:'star',r:24,a:0,c:'#ffc933',l:.1});for(let i=0;i<4;i++)put(x,y,{fx:'smoke',c:'#b9aab0',r:R(7,13),vx:Math.cos(a)*R(20,90),vy:Math.sin(a)*R(20,90)-20,l:.4})}
 if(t=='n')for(let i=0;i<4;i++)put(e.x+R(-14,14),e.y+R(16,26),{fx:'smoke',c:'#cdb48a',r:R(6,11),vx:-Math.cos(a)*R(30,90),vy:R(-25,0),l:.35});if(t=='q')fan(4,x,y,a,.8,30,110,{fx:'spark',c:'#7fe3ea',r:5,l:.25})};
// Взрыв ядра ладьи
FX.boom=(x,y,few)=>{y-=14;put(x,y,{fx:'star',r:44,a:R(0,1),c:'#ff9a2e',l:.2});if(few)return;for(let i=0;i<7;i++)put(x+R(-14,14),y+R(-10,10),{fx:'smoke',c:i%2?'#5b4a52':'#ff7a1f',r:R(14,26),vx:R(-130,130),vy:R(-110,20),l:.5});fan(8,x,y,0,Math.PI,170,380,{fx:'chip',c:'#24131c',r:7,l:.5,g2:600})};
// Струя слона: одна лента через все капли
FX.jet=(x,F)=>{for(const i of[0,1]){const L=F.sh.filter(s=>s.jet&&s.o==i).map(s=>[s.x,s.y-24]);if(!L.length)continue;const e=F.f[i],a=L.at(-1),b=[e.v.x+(e.v.face<0?-36:36),e.v.y-40];if(Math.hypot(a[0]-b[0],a[1]-b[1])<62)L.push(b);x.lineJoin=x.lineCap='round';for(const[c,w]of[['#24435c',19],['#5bbdf0',13],['#d8f4ff',5]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();L.forEach((p,k)=>k&&Math.hypot(p[0]-L[k-1][0],p[1]-L[k-1][1])<75?x.lineTo(...p):x.moveTo(...p));x.stroke()}}};
FX.ko=(x,y,few)=>{y-=26;put(x,y,{fx:'star',r:78,a:.2,c:'#fff3a8',l:.22});put(x,y,{R:120,c:'#ffc933',l:.45});if(!few){fan(16,x,y,0,Math.PI,150,420,{fx:'line',c:'#ffc933',r:18,l:.4});for(let i=0;i<9;i++)put(x,y+20,{fx:'smoke',c:'#e6d6c8',r:R(14,26),vx:R(-130,130),vy:R(-70,10),l:.7})}};
FX.part=(x,p)=>{const k=Math.max(0,p.l/p.L);x.save();x.translate(p.x,p.y);if(p.fx=='star'){x.rotate(p.a);x.globalAlpha=Math.min(1,k*2);const r=p.r*(1.25-k*.4);for(const[c,z]of[['#24131c',1.12],[p.c,1],['#fff',.5]]){x.fillStyle=c;x.beginPath();for(let i=0;i<16;i++){const q=(i%2?.45:1)*r*z;x.lineTo(Math.cos(i*Math.PI/8)*q,Math.sin(i*Math.PI/8)*q)}x.fill()}}
 else if(p.fx=='smoke'){x.globalAlpha=k*.75;x.fillStyle=p.c;x.beginPath();x.arc(0,0,p.r*(1.5-k*.8),0,7);x.fill()}
 else if(p.fx=='cut'){x.rotate(p.a);x.globalAlpha=Math.min(1,k*1.6);const r=p.r*(1.5-k*.5);for(const[c,w]of[['#24131c',p.w+5],[p.c,p.w]]){x.fillStyle=c;x.beginPath();x.moveTo(-r,0);x.quadraticCurveTo(0,-w*k-1,r,0);x.quadraticCurveTo(0,w*k+1,-r,0);x.fill()}}
 else if(p.fx=='drop'){x.globalAlpha=Math.min(1,k*2);x.fillStyle=p.c;x.strokeStyle='#24435c';x.lineWidth=1.5;x.beginPath();x.arc(0,0,p.r*(.5+k*.5),0,7);x.fill();x.stroke()}
 else{x.globalAlpha=Math.min(1,k*2);x.fillStyle=p.c;x.strokeStyle=p.fx=='line'?p.c:'#24131c';x.lineWidth=p.fx=='line'?4*k+1:1.5;x.lineCap='round';x.beginPath();if(p.fx=='line'){x.rotate(Math.atan2(p.vy,p.vx));x.moveTo(-p.r*k,0);x.lineTo(p.r*k,0);x.strokeStyle='#24131c';x.lineWidth+=3.5;x.stroke();x.strokeStyle=p.c;x.lineWidth-=3.5;x.stroke()}
  else if(p.fx=='spark'){const r=p.r*(.4+k*.8);for(let i=0;i<8;i++){const q=i%2?r*.28:r;x.lineTo(Math.cos(i*Math.PI/4)*q,Math.sin(i*Math.PI/4)*q)}x.fill()}
  else{x.rotate(p.a+(1-k)*9);if(p.fx=='shard'){x.moveTo(p.r,0);x.lineTo(-p.r*.5,p.r*.45);x.lineTo(-p.r*.7,-p.r*.35)}else x.rect(-p.r/2,-p.r/2,p.r,p.r*.8);x.closePath();x.fill();x.stroke()}}x.restore()};
// ---------- Снаряды: по форме видно, чей выстрел ----------
FX.shot=(x,s,t,white,now,few)=>{const A=Math.atan2(s.vy,s.vx),y=s.y-24,r=s.r,v=Math.hypot(s.vx,s.vy)||1;x.save();x.translate(s.x,y);x.lineJoin=x.lineCap='round';
 const trail=(c,n,g)=>{if(few)return;x.fillStyle=c;for(let k=1;k<=n;k++){x.globalAlpha=.4*(1-k/(n+1));x.beginPath();x.arc(-s.vx/v*k*g,-s.vy/v*k*g,r*(1-k/(n+2)),0,7);x.fill()}x.globalAlpha=1},ball=(c,o)=>{x.fillStyle=o;x.beginPath();x.arc(0,0,r+3,0,7);x.fill();x.fillStyle=c;x.beginPath();x.arc(0,0,r,0,7);x.fill()};
 const side=white?'#fff8e8':'#c23bff';
 if(s.ice){trail('#a9e6ff',4,9);ball('#a9e6ff','#24435c');x.rotate(now/200);x.strokeStyle='#fff';x.lineWidth=2.5;for(let i=0;i<3;i++){x.rotate(Math.PI/3);x.beginPath();x.moveTo(-r*.8,0);x.lineTo(r*.8,0);x.stroke()}}
 else if(s.jet);
 else if(t=='r'){if(s.r>12&&!few){x.fillStyle='#ff9a2e';for(let k=1;k<4;k++){x.globalAlpha=.7-k*.18;x.beginPath();x.arc(-s.vx/v*k*13+Math.sin(now/40+k)*3,-s.vy/v*k*13,r*(1-k*.2),0,7);x.fill()}x.globalAlpha=1}trail('#5b4a52',4,10);ball('#3b3038',white?'#fff8e8':'#c23bff');x.fillStyle='#8d7d86';x.beginPath();x.arc(-r*.35,-r*.35,r*.28,0,7);x.fill()}
 else if(t=='q'){trail(white?'#7fe3ea':'#ff7ad9',3,8);x.rotate(A);for(const[c,z]of[['#24131c',1.35],[white?'#7fe3ea':'#ff7ad9',1]]){x.fillStyle=c;x.beginPath();x.moveTo(r*1.7*z,0);x.lineTo(0,r*.85*z);x.lineTo(-r*1.3*z,0);x.lineTo(0,-r*.85*z);x.fill()}x.fillStyle='#ffffffb0';x.beginPath();x.moveTo(r*1.5,0);x.lineTo(0,-r*.7);x.lineTo(-r*.2,0);x.fill()}
 else if(t=='p'){x.rotate(A);for(const[c,w]of[['#24131c',9],['#c98a4b',4.5]]){x.strokeStyle=c;x.lineWidth=w;x.beginPath();x.moveTo(-34,0);x.lineTo(14,0);x.stroke()}x.fillStyle='#fff8e8';x.strokeStyle='#24131c';x.lineWidth=3;x.beginPath();x.moveTo(14,-7);x.lineTo(31,0);x.lineTo(14,7);x.closePath();x.fill();x.stroke()}
 else{trail(white?'#ffd76a':'#b04be0',4,7);ball(white?'#ffe9a8':'#b04be0','#24131c');x.fillStyle='#fff';x.beginPath();x.arc(-r*.25,-r*.25,r*.4,0,7);x.fill();if(!few)for(const k of[0,2.1,4.2]){x.fillStyle=side;x.beginPath();x.arc(Math.cos(now/110+k)*(r+7),Math.sin(now/110+k)*(r+7)*.6,2.4,0,7);x.fill()}}
 x.restore()}}
