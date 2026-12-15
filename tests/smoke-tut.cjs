// Этап 11 (страница открывается с ?tut=1, иначе под автоматизацией обучение выключено): режим «Быстрая» (8 кругов), обучение первой партии, справка «Как играть». node tests/smoke-tut.cjs [папка снимков]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after11');fs.mkdirSync(OUT,{recursive:true});
const dir=path.resolve(__dirname,'..','dist-test'),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
const url='http://localhost:'+srv.address().port+P+'?tut=1';
const fresh=async(w,h)=>{const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|404/.test(m.text()))errs.push(m.text())});p.errs=errs;
 await p.goto(url);await p.waitForSelector('#nm0',{state:'attached'});await p.waitForTimeout(500);return p};
const vis=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e||e.hidden)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0},s);
/* один ход человека: бросок, покупка или отказ без торгов, конец хода */
const act=async p=>{for(const s of ['#offNo','#tpStay','#acts [data-aud]','#acts [data-a="roll"]:not([disabled])','#acts [data-a="buy"]:not([disabled])','#acts [data-a="notake"]:not([disabled])','#acts [data-a="end"]:not([disabled])']){if(await vis(p,s)){await p.click(s);return true}}return false};
/* --- справка и режим --- */
{const p=await fresh(1300,950);
 const opts=await p.evaluate(()=>[...document.querySelectorAll('#rounds option')].map(o=>o.value+':'+o.textContent));
 ok(opts.length===4&&/^8:Быстрая/.test(opts[0])&&opts.some(x=>/^12:Короткая/.test(x))&&opts.some(x=>/^0:До банкротства/.test(x)),'в выборе длины есть «Быстрая: 8 кругов» рядом с прежними: '+opts.join(' | '));
 await p.click('#hmore summary');await p.waitForTimeout(150);
 ok(await vis(p,'#howBtn'),'кнопка «Как играть» в блоке «Ещё»');
 await p.click('#howBtn');await p.waitForTimeout(150);
 const how=await p.evaluate(()=>{const d=document.querySelector('#pickov .dlg');return{h:d&&d.querySelector('h2')&&d.querySelector('h2').textContent,n:d?d.querySelectorAll('p').length:0,len:d?[...d.querySelectorAll('p')].map(x=>x.textContent).join(' ').length:0}});
 ok(how.h==='Как играть'&&how.n===5&&how.len<=1000,'справка: заголовок, 5 пунктов, '+how.len+' знаков (до 1000)');
 await p.screenshot({path:OUT+'/1300-howto.png'});await p.click('#pickov [data-x]');
 await p.selectOption('#rounds','8');await p.click('#go');await p.waitForTimeout(500);
 ok(await p.evaluate(()=>window.__t('S.limit'))===8,'партия в режиме «Быстрая»: limit 8');
 ok(/из 8/.test(await p.evaluate(()=>document.body.innerText)),'на экране «Круг 1 из 8»');
 ok(p.errs.length===0,'в консоли 0 ошибок: '+p.errs.join(';'));await p.context().close()}
/* --- обучение: все 5 подсказок, на двух размерах --- */
for(const [w,h] of [[1300,950],[390,844]]){const p=await fresh(w,h);
 ok(await p.evaluate(()=>localStorage.getItem('bm-tut'))===null,w+' флага bm-tut ещё нет');
 await p.click('#quick');await p.waitForTimeout(400);await p.evaluate(()=>window.__t('S.ps.forEach(q=>{q.cash=60000})'));
 ok(await p.evaluate(()=>localStorage.getItem('bm-tut'))==='1',w+' флаг bm-tut ставится при старте первой партии');
 const seen=[];
 for(let it=0;it<700&&seen.length<5;it++){
  if(await vis(p,'#tut')){const t=await p.evaluate(()=>{const b=document.getElementById('tut'),r=b.getBoundingClientRect(),h=document.querySelector('.tut-hl');return{n:b.querySelector('.tn').textContent,p:b.querySelector('p').textContent,inside:r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,hl:!!h,hlr:h?(()=>{const q=h.getBoundingClientRect();return q.width>0&&q.height>0})():false,skip:!!b.querySelector('[data-t=skip]'),ok:!!b.querySelector('[data-t=ok]')}});
   seen.push(t);ok(new RegExp('Подсказка '+seen.length+' из 5').test(t.n),w+' шаг '+seen.length+': '+t.n);
   ok(t.inside&&t.hl&&t.hlr&&t.skip&&t.ok,w+' шаг '+seen.length+': окошко в экране, цель подсвечена, есть «Понятно» и «Пропустить»');
   await p.screenshot({path:OUT+'/'+w+'-tip'+seen.length+'.png'});
   await p.click('#tut [data-t=ok]');await p.waitForTimeout(150);continue}
  if(!(await act(p)))await p.waitForTimeout(120);else await p.waitForTimeout(120)}
 ok(seen.length===5,w+' показано 5 подсказок по очереди'+(seen.length===5?'':' (состояние: '+await p.evaluate(()=>window.__t('JSON.stringify({round:S.round,turn:S.turn,phase:S.phase,over:S.over,out:S.ps.map(q=>q.out)})'))+')'));
 ok(await p.evaluate(()=>{const t=document.getElementById('tut');return!t||t.hidden})&&await p.evaluate(()=>!document.querySelector('.tut-hl')),w+' после последней подсказка и подсветка убраны');
 ok(p.errs.length===0,w+' в консоли 0 ошибок: '+p.errs.join(';'));await p.context().close()}
/* --- один раз и пропуск --- */
{const p=await fresh(1300,950);await p.click('#quick');await p.waitForTimeout(400);await p.evaluate(()=>window.__t('S.ps.forEach(q=>{q.cash=60000})'));
 for(let it=0;it<400&&!(await vis(p,'#tut'));it++){if(!(await act(p)))await p.waitForTimeout(120);else await p.waitForTimeout(120)}
 ok(await vis(p,'#tut'),'пропуск: первая подсказка появилась');
 const r0=await p.evaluate(()=>window.__t('S.round*100+S.turn'));
 await p.click('#tut [data-t=skip]');await p.waitForTimeout(200);
 ok(!(await vis(p,'#tut'))&&await p.evaluate(()=>!document.querySelector('.tut-hl')),'«Пропустить обучение» убирает подсказку и подсветку');
 let moved=false;for(let it=0;it<200&&!moved;it++){if(await act(p))await p.waitForTimeout(300);else await p.waitForTimeout(120);moved=(await p.evaluate(()=>window.__t('S.round*100+S.turn')))!==r0}
 ok(moved,'игра идёт дальше после пропуска (ход сменился)');
 for(let it=0;it<150;it++){if(await act(p))await p.waitForTimeout(120);else await p.waitForTimeout(120);if(await vis(p,'#tut'))break}
 ok(!(await vis(p,'#tut')),'после пропуска подсказки больше не появляются');
 /* новая партия после перезагрузки: флаг уже стоит, обучения нет */
 await p.reload();await p.waitForSelector('#nm0',{state:'attached'});await p.waitForTimeout(400);await p.click('#quick');await p.waitForTimeout(400);await p.evaluate(()=>window.__t('S.ps.forEach(q=>{q.cash=60000})'));
 let shown=false;for(let it=0;it<200&&!shown;it++){if(await act(p))await p.waitForTimeout(120);else await p.waitForTimeout(200);shown=await vis(p,'#tut')}
 ok(!shown,'вторая партия: обучение не показывается');
 ok(p.errs.length===0,'в консоли 0 ошибок: '+p.errs.join(';'));await p.context().close()}
await b.close();srv.close();console.log(bad?'ПРОВАЛ: '+bad:'smoke-tut пройден');process.exit(bad?1:0)})();
