const {chromium}=require('playwright'),fs=require('fs');(async()=>{const b=await chromium.launch(),p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../index.html'),{waitUntil:'domcontentloaded'});
const r=await p.evaluate(()=>{const o={};let T=0,n=0;for(const a in U){o[a]={};for(const d in U){let w=0;for(let i=0;i<200;i++){const F=autoFight({t:a,c:'w',h:1},{t:d,c:'b',h:1},i%2);w+=F.win==0;T+=F.t;n++}o[a][d]=+(w/200).toFixed(2)}}return{o,avg:T/n}});
console.table(r.o);console.log(r.avg);if(process.argv[2]){const f=require('path').resolve(__dirname,'../index.html');fs.writeFileSync(f,fs.readFileSync(f,'utf8').replace(/\/\*ODDS\*\/.*?\/\*END\*\//,'/*ODDS*/'+JSON.stringify(r.o)+'/*END*/'))}await b.close()})()
