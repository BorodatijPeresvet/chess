const {chromium,devices}=require('playwright');const S=require('os').tmpdir()+'/chess-';(async()=>{const b=await chromium.launch();
const go=async(o)=>{const c=await b.newContext(o),p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.stack));await p.goto('file://'+require('path').resolve(__dirname,'../index.html'),{waitUntil:'domcontentloaded'});await p.waitForTimeout(500);return p};
const sq=(p,n)=>p.click(`#board button[data-i="${(8-n[1])*8+'abcdefgh'.indexOf(n[0])}"]`);
let p=await go({viewport:{width:1200,height:800}});
await sq(p,'e2');await p.screenshot({path:S+'1.png'});await sq(p,'e4');await p.waitForTimeout(1500);
console.log('after ai',await p.textContent('#status'),await p.textContent('#log'));
// real capture through UI, with live keyboard input
await p.selectOption('#mode','two');await sq(p,'e2');await sq(p,'e4');await sq(p,'d7');await sq(p,'d5');await sq(p,'e4');await sq(p,'d5');
await p.screenshot({path:S+'2.png'});await p.click('#cb button');await p.waitForTimeout(1300);
const x0=await p.evaluate(()=>F.f[0].x);await p.keyboard.down('d');await p.keyboard.down('f');await p.waitForTimeout(500);console.log('moved',x0,await p.evaluate(()=>F.f[0].x));
await p.waitForTimeout(900);await p.screenshot({path:S+'3.png'});
await p.waitForFunction(()=>!F,null,{timeout:60000});await p.keyboard.up('d');await p.keyboard.up('f');console.log(await p.textContent('#log'),'|',await p.textContent('#status'));
await p.evaluate(()=>{$('mode').value='ai';reset();G.b=start();G.b[36]={t:'q',c:'w',h:1,m:1};G.b[27]={t:'b',c:'b',h:1,m:1};play(36,27)});
await p.waitForTimeout(200);console.log('reload keeps',await p.evaluate(()=>G.b.length));
p=await go(devices['iPhone 13']);await p.evaluate(()=>{G.b[36]={t:'q',c:'w',h:1,m:1};G.b[27]={t:'b',c:'b',h:.6,m:1};play(36,27)});await p.click('#cb button');await p.waitForTimeout(2400);
console.log('overflow',await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth));await p.screenshot({path:S+'4.png'});await b.close()})()
