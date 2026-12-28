// Шахматные задачи кампании. Позиции из открытой базы Lichess (database.lichess.org, лицензия CC0): лёгкие, с высокой оценкой игроков.
// Единственность решения проверена перебором, повторная проверка: node tools/puzzles.js
// [номер на lichess.org/training, название, сложность, позиция, ходы (первый уже сделали чёрные), кто ставит мат]
const PUZ=[
 ['lT0LS',tl('Ферзь у ворот'),879,'r1b1r1k1/pp3ppp/2pq4/2np4/3Qn3/5N2/PBB2PPP/R4RK1','d8d6 d4g7','q'],
 ['5SYDu',tl('Арабский мат'),995,'7k/1R6/5N2/p7/1p2P3/2p2K2/3q4/8','g8h8 b7h7','r'],
 ['HkKyg',tl('Спёртый мат'),996,'6rk/pp4bp/2n3pN/8/6b1/2P1q3/PP4PP/R4R1K','a8g8 h6f7','n'],
 ['zmXjq',tl('Мат Анастасии'),1008,'2r1nr2/q3Nppk/8/2b1p3/4P3/2R5/3B1PPP/4R1K1','h8h7 c3h3','r'],
 ['TVXUS',tl('Последний ряд'),826,'7k/1R6/6KP/4r1p1/1P6/8/5p2/8','f3f2 b7b8 e5e8 b8e8','r'],
 ['BFbgC',tl('Слабая восьмая'),894,'1k5r/ppp5/3b3q/5B2/1P4b1/P1PP4/4Q2P/4R1K1','h3g4 e2e8 h8e8 e1e8','r'],
 ['CaT3V',tl('Отвлечь пешку'),1070,'5b2/q4pk1/2p1pnpp/p2pP3/3P2NP/2P5/P2Q1PP1/6K1','d7f6 d2h6 g7g8 g4f6','n'],
 ['MxE8V',tl('Мат Бодена'),1097,'2kr4/pp1nqpp1/2p1pnp1/8/3P1B2/3B1QPr/PPP2P1P/1R2R1K1','d6e7 f3c6 b7c6 d3a6','b'],
 ['8V9sC',tl('Ладья в жертву'),1097,'3r3k/p5pp/3q1p2/1pnBp2R/2P5/P3P2P/1P2Q1P1/7K','b6b5 h5h7 h8h7 e2h5','q'],
 ['Lg9xZ',tl('Ворваться на e8'),1122,'3k1br1/2Np2p1/2bP1n2/2P4p/1r3P2/6Pq/P3Q2P/R3R1K1','b8b4 e2e8 f6e8 e1e8','r'],
 ['9pi4K',tl('Дверь открыта'),1139,'n1r2r1k/pR1Q1Rpp/8/q3p3/4P3/8/6PP/5BK1','g8h8 f7f8 c8f8 d7g7','q'],
 ['5cncw',tl('Конь в углу'),1169,'7k/1p2Q1pp/p4n2/6N1/N2r4/1P5P/P4PPK/2q5','d8d4 e7f8 f6g8 g5f7','n'],
 ['3xU3M',tl('Связанная пешка'),1192,'r1b2rk1/pp3pp1/8/q1p5/1n1pN3/4P1Q1/P2K1PPP/1R5R','b6a5 e4f6 g8h8 g3h4','q'],
 ['N4sa8',tl('Конь и ладья'),1195,'5rk1/1p1nbpp1/pq4p1/3N4/3R4/PP2P1P1/1Br2P1P/5RK1','c8c2 d5e7 g8h7 d4h4','r'],
 ['fqbs4',tl('Двойной шах'),1295,'r1b3k1/ppp1qNpp/3p4/1B6/2QP4/P1K5/1P5P/4r3','h8g8 f7h6 g8f8 c4g8','q'],
 ['5Smba',tl('Ласточкин хвост'),1333,'3r4/p5pk/1p1p1p2/2pQ4/2P5/PP2r1P1/2q2PK1/1R6','h8h7 b1h1 h7g6 d5h5','q'],
 ['XnBf4',tl('Две ладьи'),1194,'r3r1k1/pp1bqpp1/3p2n1/3P3Q/7R/2N1B2P/PPPK2P1/8','e5g6 h5h7 g8f8 h7h8 g6h8 h4h8','r'],
 ['d3CvZ',tl('Штурм короля'),1239,'r4r1k/pp2Np1p/3P2pQ/8/3n2b1/3B2P1/PPP3qP/1K3R2','f2g2 e7g6 f7g6 f1f8 a8f8 h6f8','q'],
 ['e0j9s',tl('Выманить короля'),1281,'Rnkr1b1r/1p1q1p1p/1Pp4n/6p1/Q2Ppp2/2P2R2/1P1N2PP/2B3K1','d5e4 a8b8 c8b8 a4a7 b8c8 a7a8','q'],
 ['dX4H4',tl('Наследие Филидора'),1295,'6k1/4Qppp/p2N1n2/q2p4/2p5/7P/P1n2PP1/4b1K1','d4c2 e7f7 g8h8 f7f8 f6g8 d6f7','n']];
// Решение идёт по обычным шахматным правилам, взятия без боя. После мата нужно победить короля на арене.
// G.puz: s сколько ходов сделано, e ошибки, h подсказки, t что подсвечено (1 фигура, 2 ещё и клетка), m мат уже стоит
const Puz={};
{const at=u=>[0,2].map(k=>'abcdefgh'.indexOf(u[k])+8*(8-u[k+1])),line=()=>CAMP[G.camp].line,want=()=>at(line()[G.puz.s]);
Puz.levels=()=>PUZ.map(([,n,r,f,m,p],i)=>{const L=m.split(' '),k=L.length>>1;return{n,d:tl`Мат в ${k} ${k>1?tl('хода'):tl('ход')}`,f,l:i<10||p=='n'?0:1,p,line:L.slice(1),last:at(L[0]),mate:k}});
Puz.start=L=>{G.puz={s:0,e:0,h:0,t:0};G.last=L.last;G.b=G.b.map(p=>p&&{...p,m:1})};
Puz.left=()=>line().length-G.puz.s+1>>1;
Puz.aim=i=>!!G.puz&&!G.puz.m&&!busy&&!G.over&&want().slice(0,G.puz.t).includes(i);
Puz.title=()=>G.puz.m?tl('Мат!'):tl`Ваш ход: мат в ${Puz.left()}`;
Puz.hint=()=>G.puz.m?tl('Остался бой с королём.'):G.puz.t>1?tl('Поставьте фигуру на клетку в рамке.'):G.puz.t?tl('Ходит фигура в рамке. Ещё одна подсказка покажет клетку.'):tl('Найдите ход, который ведёт к мату. Взятия здесь без боя, бой будет один: с королём.');
Puz.bar=()=>`<button class="btn" data-puz="hint" ${off(G.puz.m?tl('Мат уже поставлен'):G.puz.t>1?tl('Клетка уже показана'):busy?tl('Сейчас отвечают чёрные'):'')}><b>${tl`Подсказка`}</b><small>${tl`минус звезда`}</small></button><button class="btn" data-puz="redo"><b>${tl`Заново`}</b><small>${tl`с начала`}</small></button>`;
Puz.press=k=>{if(k=='redo')return startLevel(G.camp);if(busy||G.over||G.puz.m)return;G.puz.h++;G.puz.t++;sel=-1;save();draw()};
const step=([f,t])=>{const p=G.b[f],d=G.b[t];sel=-1;G.b=apply(G.b,f,t);G.last=[f,t];G.puz.s++;G.puz.t=0;G.ply++;note(`${U[p.t].n} ${sqName(f)} ${d?tl('берёт'):'→'} ${sqName(t)}`)};
Puz.move=(f,t)=>{const w=want();if(f!=w[0]||t!=w[1]){G.puz.e++;sel=-1;save();draw();beep(150,.25,'triangle',.08,.6);return toast(tl('Не этот ход. Попробуйте ещё'))}
 step(w);busy=true;if(G.puz.s==line().length){G.puz.m=1;save();draw();slide(f,t);timer=setTimeout(Puz.wake,900);return}
 draw();slide(f,t);timer=setTimeout(()=>{const r=want();step(r);busy=false;save();draw();slide(...r)},800)};
// Мат стоит: бой с королём. Проиграть его можно сколько угодно раз, мат никуда не денется
Puz.wake=()=>{if(!G.puz?.m||G.over||F)return;busy=true;$('toast').hidden=true;const i=G.last[1],k=G.b.findIndex(p=>p?.t=='k'&&p.c=='b'),a=G.b[i],d={...G.b[k],h:.8};G.pend=[i,k];draw();const pic=p=>`<span><img alt="" src="${PIC[p.t+p.c]}">${U[p.t].n}</span>`;
 card(G.puz.lost?tl('Король отбился'):tl('Мат!'),pic(a)+`<span>${tl`против`}</span>`+pic(d),tl`${G.puz.lost?tl('Мат всё ещё на доске, попробуйте снова.'):tl('Теперь победите раненого короля в бою.')} Ваши шансы около ${winPct(a,d,k)}%.`,[[tl('В бой'),()=>fight(a,d,k),1],[tl('Решить без меня'),()=>Puz.fought(sim(a,d,k))]])};
Puz.fought=R=>{F=null;$('arena').hidden=true;$('pad').classList.remove('on');if(R.win){G.puz.lost=1;save();return Puz.wake()}
 G.pend=null;busy=false;const z=G.puz;G.over='Белые победили: мат в '+CAMP[G.camp].mate;const pay=payStars(1|(z.e?0:2)|(z.h?0:4));[392,494,587].forEach((f,k)=>setTimeout(()=>beep(f,.3,'triangle',.08,1),k*160));save();draw();finish(pay)}}
