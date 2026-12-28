// Выживание: бои подряд, здоровье и сложность между боями, рекорд, монеты, выход и возврат к своей партии
const {chromium,devices}=require('./ru'),out=require('os').tmpdir()+'/chess-r-';const ok=(n,c)=>{console.log(c?'ok  ':'FAIL',n);if(!c)process.exitCode=1};
(async()=>{const url=await require('./web')(),b=await chromium.launch(),p=await(await b.newContext(devices['iPhone 13'])).newPage();p.setDefaultTimeout(12000);p.on('pageerror',e=>ok(e.stack,false));await p.addInitScript(()=>localStorage.setItem('kletka-seen','1'));await p.goto(url);const ev=(f,a)=>p.evaluate(f,a);
const win=async(w,hp)=>{await p.waitForFunction(()=>F&&F.wait<=0);await ev(([w,hp])=>{F.f[1-w].hp=0;if(!w)F.f[0].hp=F.f[0].max*hp;F.win=w},[w,hp]);await p.waitForFunction(()=>!F&&!$('card').hidden)};
// Начатая партия ждёт
await ev(()=>{reset();G.b=apply(G.b,52,36);G.ply=2;save();draw();go('home')});const was=await ev(()=>JSON.stringify([G.b,G.ply]));
await p.click('#openquick');await p.screenshot({path:out+'quick.png',fullPage:true});ok('шесть фигур, вбок не прокручивается',await p.locator('#runs [data-run]').count()==6&&await ev(()=>document.documentElement.scrollWidth<=innerWidth));
await p.click('[data-run=b]');ok('бой начался, соперник пешка',await ev(()=>page=='game'&&F.f[0].t=='b'&&F.f[1].t=='p'&&$('status').textContent=='Выживание, бой 1'));
await win(0,.5);await p.screenshot({path:out+'next.png'});ok('здоровье переходит, рекорд и монеты',await ev(()=>Run.on.h==.8&&P.run.b==1&&P.coins==10&&$('cp').textContent.includes('80%')));
await p.click('#cb button');ok('второй соперник конь, раны остались',await ev(()=>F.f[1].t=='n'&&Math.abs(F.f[0].hp/F.f[0].max-.8)<.01));
// Ушли в меню и вернулись
await p.click('#mopen');ok('в меню есть выход',(await p.textContent('#again'))=='Закончить');await p.click('#tohome');await p.click('#openquick');await p.click('#rungo');ok('из меню можно вернуться в тот же бой',await ev(()=>page=='game'&&F.f[1].t=='n'&&Run.on.n==1));await ev(()=>{paused=false});
await win(1);await p.screenshot({path:out+'end.png'});ok('итог с рекордом',await ev(()=>$('ct').textContent=='Новый рекорд!'&&$('cp').textContent=='Побед подряд: 1. Рекорд: 1. Монеты: +10.'));
await p.click('#cb button');await win(0,1);ok('повтор рекорда монет не даёт, здоровья не больше целого',await ev(()=>P.coins==10&&Run.on.h==1));
ok('сложность растёт, на четвёртом круге прибавка здоровья',await ev(()=>[0,5,6,12,40].map(Run.lvl).join()=='0,0,1,2,2'&&!Run.foe(17).boss&&Run.foe(18).boss==1));
await p.click('#cb button:nth-child(2)');await p.click('#cb button:nth-child(2)');ok('другая фигура ведёт к выбору, рекорд подписан',await ev(()=>page=='quick'&&!Run.on&&!train)&&(await p.textContent('[data-run=b]')).includes('Рекорд: 1'));
ok('партия на месте',await ev(()=>JSON.stringify([G.b,G.ply]))==was);
// Посреди боя открыли партию, потом уровень кампании
await p.click('[data-run=p]');await p.waitForFunction(()=>F);await ev(()=>go('quick'));await p.click('#quickgo');ok('продолжить партию посреди выживания',await ev(()=>!F&&!Run.on&&!busy&&$('arena').hidden)&&await ev(()=>JSON.stringify([G.b,G.ply]))==was);
await ev(()=>go('quick'));await p.click('[data-run=q]');await p.waitForFunction(()=>F);await ev(()=>go('campaign'));await p.click('[data-l="0"]');ok('уровень кампании посреди выживания',await ev(()=>G.camp==0&&!Run.on&&!F));
await p.reload();ok('рекорд пережил перезагрузку',await ev(()=>P.run.b==1&&P.run.q==0&&norm({run:{p:-5,n:'x',q:1e9}}).run.q==999));
await b.close()})()
