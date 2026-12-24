// Этапы 11 и 11б: «Быстрая» по умолчанию новичку, подсказки по событиям, пропуск, один раз, справка. Страница с ?tut=1 (под автоматизацией иначе обучение выключено).
// node tests/smoke-tut.cjs [папка снимков]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after11b');fs.mkdirSync(OUT,{recursive:true});
const dir=path.resolve(__dirname,'..','dist-test'),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
const url='http://localhost:'+srv.address().port+P+'?tut=1';
const fresh=async(w,h)=>{const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|404/.test(m.text()))errs.push(m.text())});p.errs=errs;
 await p.goto(url);await p.waitForSelector('#nm0',{state:'attached'});await p.waitForTimeout(500);return p};
const vis=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s);if(!e||e.hidden)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0},s);
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
const act=async p=>{for(const s of ['#offNo','#tpStay','#acts [data-aud]','#acts [data-a="roll"]:not([disabled])','#acts [data-a="buy"]:not([disabled])','#acts [data-a="notake"]:not([disabled])','#acts [data-a="end"]:not([disabled])']){if(await vis(p,s)){try{await p.click(s,{timeout:4000})}catch(e){await p.screenshot({path:OUT+'/fail-'+Date.now()+'.png'});return false}return true}}return false};
/* --- новичок: «Быстрая» по умолчанию, потом флаг --- */
{const p=await fresh(1300,950);
 ok(await p.evaluate(()=>[document.getElementById('rounds').value,...[0,1,2,3].map(k=>document.getElementById('ty'+k).value)].join())==='8,h,b,b,x','новичку по умолчанию «Быстрая»: 8 кругов, человек и 2 бота');
 await p.click('#go');await p.waitForTimeout(400);ok(await T(p,'S.limit')===8&&await T(p,'S.ps.length')===3,'кнопка «Играть» запускает 8 кругов и 3 игроков');
 ok(await p.evaluate(()=>localStorage.getItem('bm-tut'))==='1','флаг bm-tut поставлен при старте первой партии');
 await p.reload();await p.waitForSelector('#nm0',{state:'attached'});await p.waitForTimeout(400);
 ok(await p.evaluate(()=>document.getElementById('rounds').value)==='12','после первой партии значение по умолчанию прежнее (12 кругов)');
 ok(p.errs.length===0,'в консоли 0 ошибок: '+p.errs.join(';'));await p.context().close()}
/* --- подсказки по событиям на двух размерах --- */
for(const [w,h] of [[1300,950],[390,844]].filter(x=>!process.env.ONLY||x[0]==process.env.ONLY)){const p=await fresh(w,h);await p.click('#go');await p.waitForTimeout(400);await T(p,'S.ps.forEach(q=>{q.cash=60000})');
 const seen=[];let lastKey='';
 /* одна итерация: подсказка есть - записать и закрыть, иначе сделать ход */
 const record=async()=>{if(await vis(p,'#tut')){const t=await p.evaluate(()=>{const bx=document.getElementById('tut'),r=bx.getBoundingClientRect(),hl=document.querySelector('.tut-hl'),mine=window.__t('(S.over||!S.ps[S.turn].bot)'),hold=window.__t('autoHold()');
   return{h:bx.querySelector('.tn').textContent,p:bx.querySelector('p').textContent,inside:r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,hl:!!hl&&hl.getBoundingClientRect().width>0,mine,hold,mark:window.__t('S.round*100+S.turn'),phase:window.__t('S.phase')}});
   seen.push(t);await p.screenshot({path:OUT+'/'+w+'-tip-'+seen.length+'.png'});await p.click('#tut [data-t=ok]');await p.waitForTimeout(150);return true}return false};
 const pump=async()=>{if(await record())return true;if(!(await act(p)))await p.waitForTimeout(120);else await p.waitForTimeout(120);return false};
 const humanRoll=()=>T(p,'S.phase==="roll"&&!S.ps[S.turn].bot&&!S.over');
 const mark=()=>T(p,'S.round*100+S.turn');
 /* ждать нового хода человека на броске (метка хода отличается) и без открытой подсказки */
 const newTurn=async prev=>{for(let i=0;i<500;i++){await pump();if(await humanRoll()&&await mark()!==prev&&!(await vis(p,'#tut')))return true}return false};
 const until=async(title,n=40)=>{for(let i=0;i<n;i++){if(seen.some(s=>s.h===title))return true;await record();await p.waitForTimeout(150)}return seen.some(s=>s.h===title)};
 let m0=-1;
 await p.waitForSelector('#tut:not([hidden])',{timeout:30000}).catch(()=>{});
 ok(await until('Бросок кубиков',20),w+' первая подсказка: бросок кубиков (ход человека не пропущен)');
 /* покупка: свободная компания и фаза покупки в свой ход */
 m0=await mark();await T(p,'(()=>{const i=OWN.find(x=>!S.own[x]);S.phase="buy";S.offer=i})()');await T(p,'hooks.render()');
 ok(await until('Покупка',20),w+' подсказка «Покупка» при окне покупки');await T(p,'(()=>{S.phase="roll";S.offer=null;hooks.render()})()');
 /* аренда: после первой уплаты или получения, в новый ход */
 ok(await newTurn(m0),w+' новый ход человека');m0=await mark();await T(p,'S.an.st[0].rentGot=10');await T(p,'hooks.render()');ok(await until('Аренда',20),w+' подсказка «Аренда» после первой аренды');
 /* дома: вся отрасль у игрока */
 await newTurn(m0);m0=await mark();await T(p,'(()=>{for(const i of OWN)if(cells[i].g==="g1")S.own[i]={o:0,br:0};hooks.render()})()');ok(await until('Дома',20),w+' подсказка «Дома», когда собрана отрасль');
 /* залог: не хватило денег при покупке */
 await newTurn(m0);m0=await mark();await T(p,'(()=>{const i=OWN.find(x=>!S.own[x]);S.ps[0].cash=1;S.phase="buy";S.offer=i;hooks.render()})()');ok(await until('Залог',20),w+' подсказка «Залог», когда не хватило денег');
 await T(p,'(()=>{S.ps[0].cash=60000;S.phase="roll";S.offer=null;hooks.render()})()');
 /* выкуп и сделки: окно выкупа */
 await newTurn(m0);m0=await mark();await T(p,'(()=>{const i=OWN.find(x=>!S.own[x]);S.own[i]={o:1,br:0};S.offer=i;S.tk=Math.round(value(i)*1.5);S.phase="take";hooks.render()})()');ok(await until('Выкуп и сделки',20),w+' подсказка «Выкуп и сделки» при окне выкупа');
 await T(p,'(()=>{S.phase="roll";S.offer=null;hooks.render()})()');
 /* победа: экран конца партии */
 await p.evaluate(()=>window.__t('hooks.over()'));await p.waitForTimeout(400);ok(await until('Победа',20),w+' подсказка «Победа» на экране конца партии');
 const titles=seen.map(s=>s.h);
 ok(new Set(titles).size===titles.length,w+' каждая подсказка один раз: '+titles.join(' | '));
 ok(titles[0]==='Бросок кубиков'&&titles[titles.length-1]==='Победа',w+' первая бросок, последняя победа');
 ok(seen.every(s=>s.inside&&s.hl),w+' окошко внутри экрана, цель подсвечена у каждой');
 ok(seen.every(s=>s.mine),w+' ни одной подсказки посреди хода бота');
 ok(seen.every(s=>s.hold),w+' пока подсказка открыта, автозавершение хода на паузе (autoHold)');
 ok(seen.every(s=>s.p.length<=110),w+' тексты подсказок до 110 знаков');
 const marks=seen.map(s=>s.mark);let two=0;for(let i=1;i<marks.length-1;i++)if(marks[i]===marks[i-1]&&!['Покупка','Залог','Выкуп и сделки'].includes(seen[i].h))two++;
 ok(two===0,w+' не больше одной подсказки за ход (кроме «в самый момент»)');
 ok(p.errs.length===0,w+' в консоли 0 ошибок: '+p.errs.join(';'));await p.context().close()}
/* --- пропуск --- */
{const p=await fresh(1300,950);await p.click('#go');await p.waitForTimeout(400);await T(p,'S.ps.forEach(q=>{q.cash=60000})');
 for(let it=0;it<400&&!(await vis(p,'#tut'));it++){if(!(await act(p)))await p.waitForTimeout(120);else await p.waitForTimeout(120)}
 ok(await vis(p,'#tut'),'пропуск: первая подсказка появилась');const r0=await T(p,'S.round*100+S.turn');
 await p.click('#tut [data-t=skip]');await p.waitForTimeout(200);
 ok(!(await vis(p,'#tut'))&&await p.evaluate(()=>!document.querySelector('.tut-hl')),'«Пропустить обучение» убирает подсказку и подсветку');
 await T(p,'S.an.st[0].rentGot=10');let moved=false;for(let it=0;it<200&&!moved;it++){if(await act(p))await p.waitForTimeout(150);else await p.waitForTimeout(120);moved=(await T(p,'S.round*100+S.turn'))!==r0}
 ok(moved,'игра идёт дальше после пропуска');let shown=false;for(let it=0;it<150&&!shown;it++){await act(p);await p.waitForTimeout(100);shown=await vis(p,'#tut')}
 ok(!shown,'после пропуска подсказки больше не появляются');
 await p.reload();await p.waitForSelector('#nm0',{state:'attached'});await p.waitForTimeout(400);await p.click('#go');await p.waitForTimeout(400);
 let again=false;for(let it=0;it<150&&!again;it++){await act(p);await p.waitForTimeout(100);again=await vis(p,'#tut')}
 ok(!again,'вторая партия: обучение не показывается');ok(p.errs.length===0,'в консоли 0 ошибок: '+p.errs.join(';'));await p.context().close()}
await b.close();srv.close();console.log(bad?'ПРОВАЛ: '+bad:'smoke-tut пройден');process.exit(bad?1:0)})();
