// Дымовой тест собранной версии: dist по подпути /biznes-mir/, партия с ботами, 5 ходов, карточка клетки, настройки, зал славы. Консоль: 0 ошибок (кроме favicon 404).
// node tests/smoke.cjs [папка dist]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const R=path.resolve(process.argv[2]||path.join(__dirname,'..','dist')),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const s=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(!u.startsWith(P)){r.statusCode=404;return r.end()}u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=R+u;if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
let bad=0;const ok=(c,m,x)=>{console.log((c?'ОК ':'СБОЙ ')+m+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
s.listen(0,async()=>{const b=await chromium.launch({channel:'msedge'});const ctx=await b.newContext({viewport:{width:1300,height:950}});const p=await ctx.newPage();const errs=[],miss=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource/.test(m.text()+(m.location().url||'')))errs.push(m.text())});
 p.on('response',r=>{if(r.status()>=400&&!/favicon/.test(r.url()))miss.push(r.status()+' '+r.url())});
 await p.goto('http://localhost:'+s.address().port+P);
 ok(await p.$('#fame')!==null,'окно старта: зал славы на месте');
 await p.selectOption('#ty1','b');await p.selectOption('#ty2','b');await p.click('#go');await p.waitForSelector('.c');
 ok(await p.$$eval('.c',e=>e.length)===48,'поле: 48 клеток');
 let turns=0;const clearModal=()=>p.evaluate(()=>{const m=document.getElementById('modal');if(m.hidden)return false;const b=m.querySelector('[data-a=skip],[data-a=notake],[data-a=offNo],button.alt,button');if(b){b.click();return true}return false});
 for(let i=0;i<1500&&turns<5;i++){await p.waitForTimeout(200);if(await clearModal())continue;const e=await p.$('#acts button:not([disabled])');if(e&&await e.isVisible()){const a=await e.getAttribute('data-a');if(['roll','buy','end','stay','notake','skip','take'].includes(a)){if(a==='roll')turns++;await e.click().catch(()=>{})}}}
 ok(turns>=5,'сыграно 5 бросков человека',turns);
 for(let k=0;k<6&&await p.evaluate(()=>!document.getElementById('modal').hidden);k++){await p.evaluate(()=>{const m=document.getElementById('modal');const b=m.querySelector('[data-a=skip],[data-a=notake],button.alt,button');b&&b.click()});await p.waitForTimeout(300)}
 await p.click('.c[data-i="5"]');await p.waitForTimeout(300);ok(await p.evaluate(()=>!document.getElementById('modal').hidden||!document.getElementById('peek').hidden||!!document.querySelector('.dlg')),'карточка клетки открылась');
 await p.keyboard.press('Escape');await p.evaluate(()=>{const m=document.getElementById('modal');if(!m.hidden){const b=m.querySelector('button');b&&b.click()}});
 const ob=await p.$('#optBtn');if(ob){await ob.click();await p.waitForTimeout(300);ok(await p.evaluate(()=>!document.getElementById('optov').hidden&&!!document.querySelector('#optov [data-opt]')),'настройки открылись, выбор анимаций на месте');await p.evaluate(()=>{document.getElementById('optov').hidden=true});}else ok(false,'кнопка настроек #optBtn не найдена');
 await p.evaluate(()=>window.scrollTo(0,0));const fb=await p.$('#fameBtn');ok(!!fb,'кнопка зала славы есть');if(fb){await fb.click({force:true}).catch(()=>{});await p.waitForTimeout(300)}
 ok(errs.length===0,'консоль: 0 ошибок',errs.slice(0,3));ok(miss.length===0,'запросы 4xx кроме favicon: нет',miss.slice(0,3));
 await b.close();s.close();console.log(bad?'SMOKE НЕ ПРОЙДЕН: '+bad:'smoke пройден');process.exit(bad?1:0)});
