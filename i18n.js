// Языки игры. Русский текст в коде служит ключом, переводы лежат в lang/<код>.js. Нет перевода: показываем русский.
// tl('текст') или tl`текст ${число}`: в словаре вместо вставок стоят {0}, {1}. Хвост после «|» различает одинаковые слова с разным смыслом.
// Новый язык: строка в LANGS, файл lang/<код>.js, manifest.<код>.webmanifest, строка в sw.js. Проверка: node tools/lang.js
const LANGS={ru:'Русский',en:'English',sv:'Svenska',de:'Deutsch',es:'Español',fr:'Français',lv:'Latviešu',pt:'Português',pl:'Polski',uk:'Українська',tr:'Türkçe'};
let lang='',DICT={};
// Выбор игрока; кто уже играл до появления языков, остаётся на русском; новичку язык телефона
try{lang=localStorage.getItem('kletka-lang')||'';if(!LANGS[lang]&&['kletka-profile','kletka-seen','kletka1'].some(k=>localStorage.getItem(k)))localStorage.setItem('kletka-lang',lang='ru')}catch{}
if(!LANGS[lang])lang=(navigator.languages||[navigator.language]).map(l=>String(l).slice(0,2).toLowerCase()).find(l=>LANGS[l])||'en';
function tl(s,...v){const k=s.raw?s.reduce((a,b,i)=>a+`{${i-1}}`+b):s,[,a,m,b]=/^(\s*)([^]*?)(\s*)$/.exec(k);return a+(DICT[m]??m.replace(/\|.*/,'')).replace(/\{(\d+)\}/g,(x,i)=>i<v.length?v[i]:x)+b}
// Словарь вызывает LANG сам, как только загрузился: заодно переводим готовую разметку страницы
function LANG(d){DICT=d;const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();)if(/[А-яё]/.test(n.data)&&!/SCRIPT|STYLE/.test(n.parentNode.tagName))n.data=tl(n.data);
 for(const a of['aria-label','title','placeholder'])for(const e of document.querySelectorAll(`[${a}]`))e.setAttribute(a,tl(e.getAttribute(a)));
 document.title=tl('Бой за клетку');document.querySelector('link[rel=manifest]').href=`manifest.${lang}.webmanifest`;for(const e of document.querySelectorAll('a[href="privacy.html"]'))e.href='privacy.html#en'}
document.documentElement.lang=lang;
if(lang!='ru')document.write(`<script src="lang/${lang}.js"><\/script>`);
