// Движения фигур. Только показ: на расчёт боя не влияют.
// Картинка режется на полоски: подставка твёрдая, тело над ней гнётся, тянется и колышется. Наряд гнётся вместе с телом.
const Pose={};
{const BASE=258,OX=320,OY=410.4,CW=640,CH=480,Q=.75,N=26,made={},small=document.createElement('canvas');small.width=CW*Q;small.height=CH*Q;
// k пружина, c затухание, lag отставание верха при беге: ладья каменная, слон и ферзь мягкие
const BODY={p:[260,15,.05],n:[240,13,.055],b:[120,8,.075],r:[620,30,.012],q:[130,10,.09],k:[210,15,.045]};
const cl=(v,m)=>Math.max(-m,Math.min(m,v)),sin=Math.sin,abs=Math.abs,PI=Math.PI;
// Подвижные части в точках картинки 320: контур, сустав, что под ней. Одинаковы у всех обликов: рисунок у них один
// arm рука с оружием, arm2 вторая рука, tail хвост, trunk хобот, ear ухо (не вращается, а машет). back: рисуется за телом
const PART={
 p:{arm:{j:[204,184,10],c:[[203,166],[256,164],[256,208],[203,204]]},arm2:{j:[120,185,8],c:[[92,236],[92,200],[108,176],[131,184],[126,196],[122,212],[123,228],[112,236]]}},
 n:{arm:{j:[213,176,10],c:[[208,162],[222,155],[276,156],[276,200],[226,196],[208,189]]},tail:{back:1,j:[114,212],c:[[62,214],[116,214],[112,258],[62,258]]}},
 b:{arm:{j:[222,163,15],c:[[219,142],[288,134],[288,192],[221,184]]},arm2:{j:[94,158,13],c:[[60,152],[108,152],[109,168],[106,184],[107,197],[101,205],[98,214],[60,214]]},trunk:{j:[234,104,14],c:[[231,84],[246,82],[256,60],[258,28],[292,28],[292,90],[264,124],[231,126]]},ear:{j:[120,60],c:[[32,2],[108,2],[120,28],[120,122],[32,122]]}},
 r:{arm:{j:[229,187,15],c:[[222,166],[258,150],[304,150],[304,218],[222,210]]},arm2:{j:[84,182,14],c:[[54,177],[101,177],[101,208],[111,214],[113,232],[107,243],[92,251],[54,251]],under:[[99,178],[104,178],[104,208],[114,214],[114,234],[108,244],[92,252],[96,215]],from:[122,215],line:[[101,180],[91,251]]}},
 q:{arm:{j:[196,149,5],c:[[193,139],[206,137],[250,152],[250,184],[224,176],[200,160]]}},
 k:{arm:{j:[216,175,11],c:[[213,160],[232,155],[272,150],[272,196],[213,192]],under:[[212,160],[225,161],[234,193],[212,191]],from:[222,206],line:[[226,161],[236,193]]}}};
// Глаза для моргания: место, размер и откуда взять цвет века
const EYE={p:[[151,108,13,16],[192,107,11,15],[172,92]],n:[[193,77,10,8],null,[178,92]],b:[[154,63,11,12],[203,61,8,12],[180,60]],r:[[158,122,13,9],[194,122,12,9],[140,122]],q:[[161,77,7,5],[180,77,6,5],[171,68]],k:[[156,83,8,5],[177,83,7,5],[167,78]]};
const box=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h}),path=(x,c)=>{x.beginPath();c.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath()};
// Закрашивает текущий контур растянутым кусочком картинки: цвет подходит любому облику
const tint=(x,I,[a,b],w=320,h=320,X=0,Y=0)=>{x.save();x.clip();x.drawImage(I,(a-2)*I.naturalWidth/320,(b-2)*I.naturalHeight/320,4,4,X,Y,w,h);x.restore()};
// Фигура, разобранная на части, вместе с нарядом. Начало координат картинки в точке 160,100 холста
const whole=(e,ky)=>{const key=[ky,IMG[ky].src,e.gr||''].join();if(made[key])return made[key];const I=IMG[ky],mk=f=>{const c=box(CW,CH),x=c.getContext('2d');x.translate(160,100);const ok=f(x);c.ok=ok!==false;return c},gr=(r,front)=>!r.some(q=>q)?{ok:true,none:1}:mk(x=>{x.translate(160,310.4);return Gear.draw(x,{t:e.t,gr:r},320,front)}),r=e.gr||['','','',''];
 const L={};
 for(const[n,p]of Object.entries(PART[e.t])){const X=p.c.map(q=>q[0]),Y=p.c.map(q=>q[1]),a=Math.min(...X),b=Math.min(...Y),c=box(Math.max(...X)-a,Math.max(...Y)-b),x=c.getContext('2d');x.translate(-a,-b);path(x,p.c);x.clip();x.drawImage(I,0,0,320,320);c.X=a+160;c.Y=b+100;L[n]=c}
 const body=mk(x=>{x.drawImage(I,0,0,320,320);for(const p of Object.values(PART[e.t])){x.save();x.globalCompositeOperation='destination-out';path(x,p.c);x.fill();x.restore();if(p.under){path(x,p.under);tint(x,I,p.from)}if(p.line){x.strokeStyle='#24131c';x.lineWidth=4;x.beginPath();x.moveTo(...p.line[0]);x.lineTo(...p.line[1]);x.stroke()}
   // Кружок у сустава остаётся на теле: при повороте не видно щели
   if(p.j[2]){x.save();path(x,p.c);x.clip();x.beginPath();x.arc(...p.j,0,7);x.clip();x.drawImage(I,0,0,320,320);x.restore()}}});
 const o={L,body,back:gr(['',r[1],'',''],0),hat:gr([r[0],'','',''],1),item:gr(['','',r[2],''],1)};if(o.back.ok&&o.hat.ok&&o.item.ok){if(Object.keys(made).length>5)for(const k in made)delete made[k];made[key]=o}return o};
// Собирает фигуру в позе o: части поворачиваются на своих суставах
const comp=box(CW,CH),build=(e,W,o,I)=>{const x=comp.getContext('2d'),P=PART[e.t];x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,CW,CH);const put=c=>c.none||x.drawImage(c,c.X||0,c.Y||0),limb=n=>{const p=P[n];if(!p)return;const[a,b]=p.j;x.setTransform(1,0,0,1,a+160,b+100);if(n=='ear')x.scale(1-(o.ear||0),1);else x.rotate(o[n]||0);x.translate(-a-160,-b-100);put(W.L[n]);if(n=='arm')put(W.item);x.setTransform(1,0,0,1,0,0)};
 put(W.back);limb('tail');put(W.body);limb('ear');limb('trunk');
 if(o.blink){x.setTransform(1,0,0,1,160,100);x.lineCap='round';for(const q of EYE[e.t].slice(0,2))if(q){const[a,b,w,h]=q;x.beginPath();x.ellipse(a,b,w,h,0,0,7);tint(x,I,EYE[e.t][2],w*2,h*2,a-w,b-h);x.strokeStyle='#24131c';x.lineWidth=3.5;x.beginPath();x.ellipse(a,b-h*.1,w*.8,h*.45,0,.2,2.94);x.stroke()}x.setTransform(1,0,0,1,0,0)}
 limb('arm2');limb('arm');put(W.hat);return comp};
// Сдвиг точки тела: y в точках картинки 320
const at=(o,y)=>{const u=Math.max(0,(BASE-y)/BASE);return[o.bend*u**1.6+o.wave*sin(u*4.2-o.ph)*u,(y<BASE?BASE-(BASE-y)*o.sy:y)]};
Pose.draw=(x,e,ky,S,o,white)=>{const src=build(e,whole(e,ky),o,IMG[ky]),c=small.getContext('2d'),z=S/320,top=-(OY-310.4);c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,small.width,small.height);c.setTransform(Q,0,0,Q,0,0);
 const Y=y=>y+OY-310.4,put=(a,b)=>{const[dx,d0]=at(o,(a+b)/2),y0=at(o,a)[1],y1=at(o,b)[1];c.drawImage(src,0,Y(a),CW,b-a+1,dx/z,Y(y0),CW,y1-y0+1.4)};
 for(let i=0;i<N;i++)put(top+(BASE-top)*i/N,top+(BASE-top)*(i+1)/N);c.drawImage(src,0,Y(BASE),CW,CH-Y(BASE),0,Y(BASE),CW,CH-Y(BASE));
 x.drawImage(small,-OX*z,-OY*z,CW*z,CH*z);if(white){c.globalCompositeOperation='source-in';c.fillStyle='#fff';c.fillRect(0,0,CW,CH);x.save();x.globalAlpha*=white;x.drawImage(small,-OX*z,-OY*z,CW*z,CH*z);x.restore()}};
// Где сейчас ладонь: место на картинке в долях → точка бойца
Pose.hand=(o,hx,hy,S,t)=>{const p=PART[t]?.arm.j,a=o.arm||0;if(p&&a){const u=hx*320-p[0],v=hy*320-p[1];hx=(p[0]+u*Math.cos(a)-v*sin(a))/320;hy=(p[1]+u*sin(a)+v*Math.cos(a))/320}const[dx,y]=at(o,hy*320);return[(hx-.5)*S+dx,(y/320-.97)*S]};
Pose.atk=v=>v.at=0;Pose.skill=v=>v.sk=0;Pose.hit=(v,dir,d)=>{v.ht=0;v.bv=(v.bv||0)+dir*Math.min(420,140+d*14)};
// Пружина тела, замах, шаги. Вызывается раз в кадр
Pose.tick=(e,v,o,vx,dt,calm)=>{if(v.b==null)Object.assign(v,{b:0,bv:0,at:9,sk:9,w:0,in:0,ht:9});v.ht=(v.ht??9)+dt;v.dt=dt;v.at+=dt;v.sk+=dt;v.in+=dt;const[k,c,lag]=BODY[e.t],dir=v.face<0?-1:1,far=Math.hypot(o.x-e.x,o.y-e.y);
 // Замах: перезарядка кончается, враг в пределах удара
 const near=far<U[e.t].rg*1.15&&e.cd<.2&&F.win<0&&F.wait<=0&&!e.dash&&!e.air;v.w+=((near?1:0)-v.w)*(1-Math.exp(-dt*(near?9:16)));
 const s=v.at<.4?Math.exp(-v.at*8):0,want=cl(-vx*lag,15)-dir*v.w*7+dir*s*20;v.bv+=(-k*(v.b-want)-c*v.bv)*dt;v.b=cl(v.b+v.bv*dt,24);
 // Тяжёлый шаг ладьи и слона: пыль и вздрагивание
 if((e.t=='r'||e.t=='b')&&!calm&&v.mv>.5&&F.win<0){const n=Math.floor(v.walk*.42/PI);if(n!=v.st){if(v.st!=null){v.sq=-.07;for(const q of[-1,1])parts.push({x:v.x+q*20,y:v.y+22,vx:q*34,vy:-10,l:.28,L:.28,fx:'smoke',r:e.t=='r'?7:5,c:'#a08c86'})}v.st=n}}};
// Поза на этот кадр. h высота, r наклон, px точка опоры, sx и sy размер, bend и wave изгиб тела
Pose.get=(...a)=>{const o=body(...a);if(!a[6])limbs(o,...a);return o};
const body=(e,v,i,now,win,dead,calm)=>{const o={h:0,r:0,px:0,sx:1,sy:1+v.sq,bend:0,wave:0,ph:now/170},dir=v.face<0?-1:1,m=v.mv||0,w=v.walk,t=now/1000+i*1.7;o.sx=1-v.sq*.7;if(calm)return o;o.bend=(v.b||0)*dir;
 if(e.t=='p'){const q=w*1.1;o.h=abs(sin(q))*9*m;o.r=sin(q)*.11*m;o.sy+=sin(t*4)*.025*(1-m);o.bend+=sin(t*1.9)*2.5*(1-m)}
 if(e.t=='n'){const q=w*.6,s=sin(q);o.h=abs(s)*19*m;o.r=-dir*Math.cos(q)*Math.sign(s)*.17*m;o.bend+=(sin(t*2.6)>.55?sin(t*13)*2.5:0)*(1-m)}
 if(e.t=='b'){const q=w*.42;o.h=abs(sin(q))*5*m;o.r=sin(q)*.13*m+sin(t*1.5)*.025*(1-m);o.wave=1.5+m*1.5}
 if(e.t=='r'){const q=w*.42;o.r=sin(q)*.13*m;o.px=Math.sign(o.r)*22*m;o.sy+=sin(t*2.2)*.018*(1-m)}
 if(e.t=='q'){o.h=5+sin(t*2.6)*3.5;o.wave=1+m*2.2;o.r=v.lean*.4}
 if(e.t=='k'){const q=w*.7;o.h=abs(sin(q))*6*m;o.r=sin(q)*.05*m;o.sy+=sin(t*2)*.022*(1-m);o.wave=m*1.2}
 // Удар: рывок телом вперёд
 if(v.at<.3){const s=sin(Math.min(1,v.at/.3)*PI);if(e.t=='k')o.sx*=1-.35*s;if(e.t=='r')o.r-=dir*.12*s;if(e.t=='b')o.sy+=.1*s;if(e.t=='p'||e.t=='n')o.r+=dir*.12*s}
 // Приём
 if(v.sk<.45){const k=v.sk/.45,s=sin(k*PI);if(e.t=='q')o.sx*=Math.cos(k*2*PI);if(e.t=='b'){o.bend-=12*s;o.sy+=.12*s}if(e.t=='k'){o.sx*=1+.16*s;o.sy+=.16*s}if(e.t=='r'||e.t=='p')o.sy-=.14*s}
 // Выход на арену: каждый приземляется по-своему
 if(v.in<.5&&F.t<.1){const k=1-v.in/.5;if(e.t=='q'){o.h+=k*90;o.sx*=Math.cos(k*2*PI)}else if(e.t=='n'){o.h+=sin(k*PI)*70;o.dx=-dir*k*110}else o.h+=k*k*230;if(k>.02)v.up=1}else if(v.up){v.up=0;if(e.t!='q'){v.sq=e.t=='r'||e.t=='b'?-.3:-.2;ring(v,e.t=='r'||e.t=='b'?52:34,'#fff8e8')}}
 // Победа
 if(win){const k=F.end;o.r=0;if(e.t=='p'){o.h=abs(sin(k*8))*30;o.sx*=Math.cos(Math.min(1,k/.8)*2*PI)}if(e.t=='n'){o.r=-dir*.42*abs(sin(k*4.2));o.px=-dir*24}if(e.t=='b'){o.bend=-16*abs(sin(k*5));o.sy+=.14*abs(sin(k*5))}if(e.t=='r'){o.h=abs(sin(k*6))*16;o.sy-=.1*abs(Math.cos(k*6))**6}if(e.t=='q'){o.h=8+k*14;o.sx*=Math.cos(k*7)}if(e.t=='k'){const q=Math.min(1,k*3);o.sx*=1+.12*q;o.sy+=.16*q;o.h=abs(sin(k*5))*8}}
 // Поражение: падает и подпрыгивает от пола, ладья медленно и тяжело
 if(dead){const T=e.t=='r'?.62:e.t=='q'?.6:.42,k=F.end/T,a=k<1?k*k:1-abs(sin(Math.min(1,(k-1)/.6)*PI))*.12;o.r=a*1.5*(i?1:-1);o.px=(i?1:-1)*20*Math.min(1,k*3);o.h=0;o.wave=0}
 return o};
// Руки, хвост, хобот, глаза. Минус поднимает руку с оружием, плюс отводит вторую руку назад
const RUN={p:[1.1,.55],n:[.6,.5],b:[.42,.35],r:[.42,.3],q:[.5,.12],k:[.7,.22]};
const limbs=(o,e,v,i,now,win,dead)=>{const t=now/1000+i*1.7,m=v.mv||0,[f,A]=RUN[e.t],q=sin(v.walk*f),big=e.t=='p'||e.t=='q',s=v.at<.34?v.at/.34:1,hurt=v.ht<.32?sin(v.ht/.32*PI):0;
 let a=sin(t*1.8)*.07*(1-m)-q*A*m-(v.w||0)*(e.t=='k'?.35:.6),b=sin(t*1.8+1)*.06*(1-m)+q*A*m+(v.w||0)*.25,tail=sin(t*2.1)*.12+m*(.3+q*.22),trunk=sin(t*1.3)*.09+q*.1*m,ear=(sin(t*1.7)>.8?abs(sin(t*9))*.16:0)+abs(q)*.14*m,fast=14;
 if(s<1){a=s<.35?-.9+s*4.6:.71*(1-(s-.35)/.65);if(e.t=='p')a*=.45;if(e.t=='q')a*=.75;b+=.45*sin(s*PI);trunk-=.35*sin(s*PI);fast=45}
 if(e.t=='b'&&v.at<.55&&v.sk>.5){trunk=.55+sin(t*17)*.1;fast=40}
 if(v.sk<.5){const k=sin(v.sk/.5*PI);a-=1.05*k*(e.t=='k'?.7:1);b+=1.1*k;trunk-=.5*k;ear+=.3*k;tail+=.5*k;fast=30}
 if(hurt){a+=.55*hurt;b+=.8*hurt;trunk-=.3*hurt;ear+=.25*hurt;tail-=.4*hurt;fast=30}
 if(win){a=-.95+sin(t*9)*.22;b=1.15-sin(t*9)*.2;trunk=-.45+sin(t*8)*.12;tail=.5+sin(t*7)*.25;ear=abs(sin(t*8))*.2}
 if(dead){a=.75;b=.9;trunk=.05;tail=-.3;ear=0}
 const T=v.lb||=[a,b,tail,trunk,ear],k=1-Math.exp(-(v.dt||.016)*fast);[a,b,tail,trunk,ear].forEach((x,n)=>T[n]+=(x-T[n])*k);[o.arm,o.arm2,o.tail,o.trunk,o.ear]=T;
 o.blink=+(dead||hurt>0||win&&big||(t*.31)%1<.035)};
// --- Доска: ход каждой фигуры. Возвращает кадры и время; dx, dy путь в долях клетки назад, к началу хода
Pose.move=(t,dx,dy,z)=>{const n=Math.max(abs(dx),abs(dy)),K=[],lerp=(k,up=0,rot=0,sx=1,sy=1)=>K.push({transform:`translate(${dx*(1-k)*z}%,${dy*(1-k)*z-up*z/106.4}%) rotate(${rot}deg) scale(${sx},${sy})`,offset:k==1?1:Math.min(.99,k*.9)});
 if(t=='n'){for(let i=0;i<=8;i++){const k=i/8;lerp(k,sin(k*PI)*75,-Math.cos(k*PI)*16)}K.at(-1).offset=.86;K.push({transform:'scale(1.12,.86)',offset:.93},{transform:'none',offset:1});return[K,430]}
 if(t=='q'){for(let i=0;i<=8;i++){const k=i/8,e=k*k*(3-2*k);K.push({transform:`translate(${dx*(1-e)*z}%,${dy*(1-e)*z-sin(k*PI)*14*z/106.4}%) scale(${n>1.5?Math.cos(k*2*PI):1},1)`,offset:k})}return[K,430]}
 const steps=t=='p'?n>1.5?2:1:Math.min(4,Math.max(2,Math.round(n))),up={p:24,b:8,r:3,k:12}[t],rot={p:9,b:9,r:8,k:4}[t];
 for(let i=0;i<=steps*4;i++){const k=i/(steps*4),s=sin(k*steps*PI);lerp(k,abs(s)*up,s*rot,1,1)}K.at(-1).offset=.88;K.push({transform:t=='r'||t=='b'?'scale(1.1,.86)':'scale(1.06,.92)',offset:.94},{transform:'none',offset:1});return[K,t=='r'||t=='b'?470:390]}}
