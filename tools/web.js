// Маленький веб-сервер для проверок с перезагрузкой страницы: у file:// Chromium иногда читает после неё пустой localStorage
const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'..'),T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webp':'image/webp','.png':'image/png'};
module.exports=()=>new Promise(d=>{const web=require('http').createServer((q,r)=>{const f=path.join(root,path.normalize(decodeURIComponent(q.url.split('?')[0])));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.writeHead(404).end();r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
 web.unref();web.listen(0,'127.0.0.1',()=>d(`http://127.0.0.1:${web.address().port}/index.html`))});
