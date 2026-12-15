// 9р: награды (жетоны, подвиговые медали) в итоге партии, профиле, карточке и на главном экране. node tests/smoke-rewards.cjs [папка снимков]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after9r');fs.mkdirSync(OUT,{recursive:true});
const dir=path.resolve(__dirname,'..','dist-test'),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
const noScroll=p=>p.evaluate(()=>{const d=document.querySelector('#modal .dlg')||document.getElementById('mbody'),q=d.getBoundingClientRect();return{s:d.scrollHeight<=d.clientHeight+1,inside:q.top>=-1&&q.bottom<=innerHeight+1,h:d.scrollHeight,c:d.clientHeight}});
for(const [w,h] of [[1300,950],[360,640]]){
 const start=async()=>{const p=await b.newPage({viewport:{width:w,height:h}});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.addInitScript(()=>{if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');localStorage.setItem('bm-name','Тест')});
  await p.goto('http://localhost:'+srv.address().port+P);await p.waitForSelector('#nm0',{state:'attached'});await p.waitForTimeout(500);await p.evaluate(()=>{const e=document.getElementById('nm0');e.value='Тест';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(200);return p};
 const T=(p,c)=>p.evaluate(x=>window.__t(x),c);
 /* A. партия с ботами: 10 жетонов, победа над ботом, лига не меняется */
 let p=await start();ok(/0\s*жетонов/.test(await p.textContent('#hprof')),w+' главный экран: баланс жетонов 0');
 await p.click('#quick');await p.waitForSelector('.c',{state:'attached'});await p.waitForTimeout(800);
 await T(p,'S.ps[0].cash=99999;S.limit=12;over()');await p.waitForTimeout(700);
 let txt=await p.textContent('#mbody');ok(/Награды/.test(txt)&&/\+10/.test(txt)&&/жетонов/.test(txt),w+' итог с ботами: награда +10 жетонов');
 ok(/Партия с ботами: в лигу не засчитывается/.test(txt),w+' итог с ботами: строка про лигу осталась');
 ok(await p.evaluate(()=>!!document.querySelector('#mbody .rew .mdl.new[title*="ботов"],#mbody .rew .mdl.new[aria-label*="Победа над ботом"]')),w+' итог с ботами: новая медаль «Победа над ботом» подсвечена');
 let ns=await noScroll(p);ok(ns.inside,w+' итог с ботами: окно внутри экрана ('+ns.c+'/'+ns.h+')');
 await p.screenshot({path:OUT+'/'+w+'-1-итог-с-ботами.png'});
 let f=await p.evaluate(()=>JSON.parse(localStorage.getItem('bm-fame')||'{}')['тест']);ok(f&&f.botWin===1&&f.games===0&&f.total===0,w+' зал славы: botWin 1, партии и накопленное не менялись');
 ok(JSON.parse(await p.evaluate(()=>localStorage.getItem('bm-tokens'))).n===10,w+' bm-tokens: 10 жетонов с подписью');
 ok(p.errs.length===0,w+' A: ошибок консоли нет '+p.errs.join('; '));await p.close();
 /* B. два человека и бот: 30 жетонов, подвиги, новые медали подвигов */
 p=await start();await p.click('#quick');await p.waitForSelector('.c',{state:'attached'});await p.waitForTimeout(800);
 await T(p,"S.ps[1].bot=false;S.ps[0].cash=99999;S.limit=12;S.an.mono={'0:g1':1,'0:g2':1};S.an.b5={3:0};S.an.min={0:40,1:500};S.an.st[0].trades=0;over()");await p.waitForTimeout(700);
 txt=await p.textContent('#mbody');ok(/\+30/.test(txt)||/\+12/.test(txt),w+' итог двух людей: награда жетонами');
 f=await p.evaluate(()=>JSON.parse(localStorage.getItem('bm-fame')||'{}')['тест']);
 ok(f&&f.games===1&&f.wins===1&&f.feats.monopolies===2&&f.feats.build5===1&&f.feats.grit===1&&f.feats.fast===1&&f.feats.clean===1&&f.botWin===1,w+' зал славы: подвиги записаны '+JSON.stringify(f&&f.feats));
 ok(await p.evaluate(()=>document.querySelectorAll('#mbody .rew .mdl.new').length>=3),w+' итог двух людей: новые медали подсвечены (>=3)');
 ns=await noScroll(p);ok(ns.inside,w+' итог двух людей: окно внутри экрана ('+ns.c+'/'+ns.h+')');await p.screenshot({path:OUT+'/'+w+'-2-итог-двух-людей.png'});
 /* профиль и карточка */
 await p.click('#again');await p.waitForTimeout(400);
 ok(/42\s*жетонов/.test(await p.textContent('#hprof')),w+' главный экран: баланс 42 (30 победителю и 12 второму человеку на одном устройстве)');
 await p.click('#quick');await p.waitForSelector('.c',{state:'attached'});await p.waitForTimeout(800);
 await T(p,'S.ps[1].bot=false;profile()');await p.waitForTimeout(300);
 txt=await p.textContent('#mbody');ok(/жетонов/.test(txt)&&await p.evaluate(()=>!!document.querySelector('#mbody .pcm.pcf .mdl')),w+' профиль: жетоны и строка подвигов');
 ns=await noScroll(p);ok(ns.s&&ns.inside,w+' профиль без прокрутки ('+ns.c+'/'+ns.h+')');await p.screenshot({path:OUT+'/'+w+'-3-профиль.png'});
 await p.click('#mclose');await p.waitForTimeout(200);
 await T(p,'playerCard(S.ps[1])');await p.waitForTimeout(300);
 ok(await p.evaluate(()=>!!document.querySelector('#modal .pcm.pcf .mdl')),w+' карточка человека: строка подвигов');
 ns=await noScroll(p);ok(ns.s&&ns.inside,w+' карточка человека без прокрутки ('+ns.c+'/'+ns.h+')');await p.screenshot({path:OUT+'/'+w+'-4-карточка.png'});
 ok(p.errs.length===0,w+' B: ошибок консоли нет '+p.errs.join('; '));await p.close();
}
await b.close();srv.close();console.log(bad?'SMOKE-REWARDS: замечаний '+bad:'smoke-rewards пройден');process.exit(bad?1:0)})();
