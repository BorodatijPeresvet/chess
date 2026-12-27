// Движения фигур. Только показ: на расчёт боя не влияют.
// Картинка режется на полоски: подставка твёрдая, тело над ней гнётся, тянется и колышется. Наряд гнётся вместе с телом.
const Pose={};
{const BASE=258,OX=320,OY=410.4,CW=640,CH=480,Q=.75,N=26,made={},small=document.createElement('canvas');small.width=CW*Q;small.height=CH*Q;
// k пружина, c затухание, lag отставание верха при беге: ладья каменная, слон и ферзь мягкие
const BODY={p:[260,15,.05],n:[240,13,.055],b:[120,8,.075],r:[620,30,.012],q:[130,10,.09],k:[210,15,.045]};
const cl=(v,m)=>Math.max(-m,Math.min(m,v)),sin=Math.sin,abs=Math.abs,PI=Math.PI;
// Фигура вместе с нарядом, одной картинкой
const whole=(e,ky)=>{const key=[ky,IMG[ky].src,e.gr||''].join();if(made[key])return made[key];const c=document.createElement('canvas');c.width=CW;c.height=CH;const x=c.getContext('2d');x.translate(OX,OY);const a=Gear.draw(x,e,320,0);x.drawImage(IMG[ky],-160,-320*.97,320,320);const b=Gear.draw(x,e,320,1);if(a&&b){if(Object.keys(made).length>24)for(const k in made)delete made[k];made[key]=c}return c};
// Сдвиг точки тела: y в точках картинки 320
const at=(o,y)=>{const u=Math.max(0,(BASE-y)/BASE);return[o.bend*u**1.6+o.wave*sin(u*4.2-o.ph)*u,(y<BASE?BASE-(BASE-y)*o.sy:y)]};
Pose.draw=(x,e,ky,S,o,white)=>{const src=whole(e,ky),c=small.getContext('2d'),z=S/320,top=-(OY-310.4);c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.clearRect(0,0,small.width,small.height);c.setTransform(Q,0,0,Q,0,0);
 const Y=y=>y+OY-310.4,put=(a,b)=>{const[dx,d0]=at(o,(a+b)/2),y0=at(o,a)[1],y1=at(o,b)[1];c.drawImage(src,0,Y(a),CW,b-a+1,dx/z,Y(y0),CW,y1-y0+1.4)};
 for(let i=0;i<N;i++)put(top+(BASE-top)*i/N,top+(BASE-top)*(i+1)/N);c.drawImage(src,0,Y(BASE),CW,CH-Y(BASE),0,Y(BASE),CW,CH-Y(BASE));
 x.drawImage(small,-OX*z,-OY*z,CW*z,CH*z);if(white){c.globalCompositeOperation='source-in';c.fillStyle='#fff';c.fillRect(0,0,CW,CH);x.save();x.globalAlpha*=white;x.drawImage(small,-OX*z,-OY*z,CW*z,CH*z);x.restore()}};
// Где сейчас ладонь: место на картинке в долях → точка бойца
Pose.hand=(o,hx,hy,S)=>{const[dx,y]=at(o,hy*320);return[(hx-.5)*S+dx,(y/320-.97)*S]};
Pose.atk=v=>v.at=0;Pose.skill=v=>v.sk=0;Pose.hit=(v,dir,d)=>v.bv=(v.bv||0)+dir*Math.min(420,140+d*14);
// Пружина тела, замах, шаги. Вызывается раз в кадр
Pose.tick=(e,v,o,vx,dt,calm)=>{if(v.b==null)Object.assign(v,{b:0,bv:0,at:9,sk:9,w:0,in:0});v.at+=dt;v.sk+=dt;v.in+=dt;const[k,c,lag]=BODY[e.t],dir=v.face<0?-1:1,far=Math.hypot(o.x-e.x,o.y-e.y);
 // Замах: перезарядка кончается, враг в пределах удара
 const near=far<U[e.t].rg*1.15&&e.cd<.2&&F.win<0&&F.wait<=0&&!e.dash&&!e.air;v.w+=((near?1:0)-v.w)*(1-Math.exp(-dt*(near?9:16)));
 const s=v.at<.4?Math.exp(-v.at*8):0,want=cl(-vx*lag,15)-dir*v.w*7+dir*s*20;v.bv+=(-k*(v.b-want)-c*v.bv)*dt;v.b=cl(v.b+v.bv*dt,24);
 // Тяжёлый шаг ладьи и слона: пыль и вздрагивание
 if((e.t=='r'||e.t=='b')&&!calm&&v.mv>.5&&F.win<0){const n=Math.floor(v.walk*.42/PI);if(n!=v.st){if(v.st!=null){v.sq=-.07;for(const q of[-1,1])parts.push({x:v.x+q*20,y:v.y+22,vx:q*34,vy:-10,l:.28,L:.28,fx:'smoke',r:e.t=='r'?7:5,c:'#a08c86'})}v.st=n}}};
// Поза на этот кадр. h высота, r наклон, px точка опоры, sx и sy размер, bend и wave изгиб тела
Pose.get=(e,v,i,now,win,dead,calm)=>{const o={h:0,r:0,px:0,sx:1,sy:1+v.sq,bend:0,wave:0,ph:now/170},dir=v.face<0?-1:1,m=v.mv||0,w=v.walk,t=now/1000+i*1.7;o.sx=1-v.sq*.7;if(calm)return o;o.bend=(v.b||0)*dir;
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
// --- Доска: ход каждой фигуры. Возвращает кадры и время; dx, dy путь в долях клетки назад, к началу хода
Pose.move=(t,dx,dy,z)=>{const n=Math.max(abs(dx),abs(dy)),K=[],lerp=(k,up=0,rot=0,sx=1,sy=1)=>K.push({transform:`translate(${dx*(1-k)*z}%,${dy*(1-k)*z-up*z/106.4}%) rotate(${rot}deg) scale(${sx},${sy})`,offset:k==1?1:Math.min(.99,k*.9)});
 if(t=='n'){for(let i=0;i<=8;i++){const k=i/8;lerp(k,sin(k*PI)*75,-Math.cos(k*PI)*16)}K.at(-1).offset=.86;K.push({transform:'scale(1.12,.86)',offset:.93},{transform:'none',offset:1});return[K,430]}
 if(t=='q'){for(let i=0;i<=8;i++){const k=i/8,e=k*k*(3-2*k);K.push({transform:`translate(${dx*(1-e)*z}%,${dy*(1-e)*z-sin(k*PI)*14*z/106.4}%) scale(${n>1.5?Math.cos(k*2*PI):1},1)`,offset:k})}return[K,430]}
 const steps=t=='p'?n>1.5?2:1:Math.min(4,Math.max(2,Math.round(n))),up={p:24,b:8,r:3,k:12}[t],rot={p:9,b:9,r:8,k:4}[t];
 for(let i=0;i<=steps*4;i++){const k=i/(steps*4),s=sin(k*steps*PI);lerp(k,abs(s)*up,s*rot,1,1)}K.at(-1).offset=.88;K.push({transform:t=='r'||t=='b'?'scale(1.1,.86)':'scale(1.06,.92)',offset:.94},{transform:'none',offset:1});return[K,t=='r'||t=='b'?470:390]}}
