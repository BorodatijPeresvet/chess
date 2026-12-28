// Все проверки сразу: npm test. Каждая идёт своим процессом, одновременно не больше трёх
const {spawn}=require('child_process'),path=require('path'),list=['bot','campaign','smoke','board','cabinet','games','difficulty','odds','rotate','app','items','arenas','fx','learn','quests','gear','pose','menu','puzzles','run','lang'];let bad=[];
const run=n=>new Promise(d=>{let o='';const p=spawn(process.execPath,[path.join(__dirname,n+'.js')]),k=setTimeout(()=>p.kill(),120000);p.stdout.on('data',x=>o+=x);p.stderr.on('data',x=>o+=x);
 p.on('close',c=>{clearTimeout(k);if(c!==0)bad.push(n);console.log(`${c===0?'ПРОШЛО':'УПАЛО '} ${n}\n`+o.split('\n').filter(l=>c!==0||/^ok/.test(l)).map(l=>'   '+l).join('\n'));d()})});
(async()=>{const q=[...list];await Promise.all([0,1,2].map(async()=>{while(q.length)await run(q.shift())}));console.log(bad.length?'Упали: '+bad.join(', '):'Все проверки прошли');process.exitCode=bad.length?1:0})();
