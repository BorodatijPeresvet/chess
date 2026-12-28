// Playwright с русским языком телефона: проверки ищут русские надписи. Другой язык задаётся в newContext({locale})
const pw=require('playwright'),launch=pw.chromium.launch.bind(pw.chromium);
pw.chromium.launch=async o=>{const b=await launch(o),ctx=b.newContext.bind(b);b.newContext=(o={})=>ctx({locale:'ru-RU',...o});b.newPage=async(o={})=>{const c=await b.newContext(o),p=await c.newPage();p.on('close',()=>c.close().catch(()=>{}));return p};return b};
module.exports=pw;
