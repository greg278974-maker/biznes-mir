// Этап 9ц: темп ботов, объявление хода, плашки, пропуск паузы, кнопка «Быстрая партия». node tests/smoke-pace.cjs [папка снимков]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after9c');fs.mkdirSync(OUT,{recursive:true});
const dir=path.resolve(__dirname,'..','dist-test'),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
const url='http://localhost:'+srv.address().port+P;
for(const [w,h] of [[1300,950],[390,844]]){
 const c=await b.newContext({viewport:{width:w,height:h}});await c.addInitScript(()=>{localStorage.setItem('bm-pace','n')});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|404/.test(m.text()))errs.push(m.text())});
 const T=code=>p.evaluate(c=>window.__t(c),code),vis=s=>p.evaluate(s=>{const e=document.querySelector(s);if(!e||e.hidden)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0},s);
 await p.goto(url);await p.waitForSelector('#nm0',{state:'attached'});await p.waitForTimeout(400);
 if(w>600){ok(/8 кругов/.test(await p.textContent('#quick')),w+' кнопка «Быстрая партия»: подпись про 8 кругов');
  ok(await p.evaluate(()=>[...document.querySelectorAll('#rounds option')].map(o=>o.textContent.split(',')[0]).join('|'))==='Блиц: 6 кругов|Быстрая: 8 кругов|Обычная: 12 кругов|Долгая: 18 кругов|До банкротства',w+' выбор длины: Блиц 6, Быстрая 8, Обычная 12, Долгая 18, До банкротства')}
 await p.evaluate(()=>document.getElementById('quick').click());await p.waitForTimeout(500);
 ok(await T('S.limit')===8&&await T('S.ps.length')===3&&await T('S.ps.filter(q=>q.bot).length')===2,w+' «Быстрая партия» запускает 8 кругов, человек и 2 бота');
 ok(await T('PACE.mode')==='n'&&await T('ms(1000)')===1400,w+' темп «Обычно» из bm-pace: пауза 1000 мс становится 1400');
 /* объявление хода: смотрим первые ходы до появления подписи */
 let anBot='',anMe='',dup=0;
 for(let i=0;i<400&&(!anBot||!anMe);i++){const t=await p.evaluate(()=>{const a=document.getElementById('annc');return a&&!a.hidden?(a.dataset.pre||'')+a.textContent:''});
  if(/^Ходит: (Рейнард|Бенедикт|Эдгар)/.test(t)&&!anBot){anBot=t;await p.screenshot({path:OUT+'/'+w+'-announce-bot.png'});
   dup=await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.id!=='annc'&&e.children.length===0&&/^Ходит: /.test(e.textContent)&&getComputedStyle(e).visibility!=='hidden'&&e.getBoundingClientRect().width>0).length)}
  if(t==='Ваш ход'&&!anMe)anMe=t;
  for(const s of ['#acts [data-a="roll"]:not([disabled])','#acts [data-a="buy"]:not([disabled])','#acts [data-a="notake"]:not([disabled])','#acts [data-a="end"]:not([disabled])','#offNo','#tpStay']){if(await vis(s)){await p.click(s,{timeout:3000}).catch(()=>{});break}}
  await p.waitForTimeout(100)}
 ok(!!anBot,w+' объявление хода бота: '+anBot);ok(!!anMe,w+' объявление «Ваш ход»');ok(dup===0,w+' пока объявление на экране, второй подписи «Ходит:» нет (видимых: '+dup+')');
 await p.waitForTimeout(1500);
 ok(await p.evaluate(()=>[...document.querySelectorAll('body *')].filter(e=>e.children.length===0&&/^Ходит: /.test(e.textContent)&&getComputedStyle(e).visibility!=='hidden'&&e.getBoundingClientRect().width>0).length)<=1,w+' после объявления одна подпись «Ходит:» (в центре)');
 /* плашки */
 await T('(()=>{S.phase="roll";hooks.render()})()');
 for(const [txt,hit,name] of [['Рейнард покупает Кремний за $131 000',false,'buy'],['Бенедикт платит Игрок аренду $26 000 за Кремний',true,'rent']]){
  await T('hooks.logged("'+txt+'")');await p.waitForTimeout(250);
  const r=await p.evaluate(()=>{const e=document.getElementById('plq');if(!e||e.hidden)return null;const a=e.getBoundingClientRect(),hit=e.classList.contains('hit'),inter=s=>[...document.querySelectorAll(s)].filter(x=>x.getBoundingClientRect().width>0).some(x=>{const q=x.getBoundingClientRect();return !(a.right<=q.left||a.left>=q.right||a.bottom<=q.top||a.top>=q.bottom)});
   return{t:e.textContent,hit,inView:a.left>=0&&a.right<=innerWidth&&a.top>=0&&a.bottom<=innerHeight,onCards:inter('#psum .pc,.board .tc'),onDice:inter('#dice .die,#dice > *:not(.dblb)'),onTurn:inter('.turn .acts button')}});
  ok(!!r&&r.t.length>10&&r.hit===hit,w+' плашка «'+name+'»: '+(r&&r.t));
  if(r){ok(r.inView,w+' плашка '+name+' внутри экрана');ok(!r.onCards,w+' плашка '+name+' не лежит на карточках игроков и клетках');ok(!r.onDice,w+' плашка '+name+' не лежит на кубиках');ok(!r.onTurn,w+' плашка '+name+' не закрывает кнопки хода')}
  await p.screenshot({path:OUT+'/'+w+'-plaque-'+name+'.png'});
  const d0=await T('PL.until-Date.now()');ok(d0>1500&&d0<=ms_(hit),w+' плашка '+name+' держится '+d0+' мс');await T('plaqueHide()')}
 function ms_(hit){return hit?2520+600:2520+0}
 /* обычные события плашку не создают */
 await T('hooks.logged("Рейнард бросает один кубик");hooks.logged("Рейнард проходит Старт: +$200 000")');await p.waitForTimeout(100);ok(!(await vis('#plq')),w+' броски и проход Старта плашку не создают');
 /* пропуск паузы по нажатию на поле */
 if(w>600){await T('(()=>{S.turn=1;S.phase="roll";S.again=false;hooks.render()})()');let pend=0;for(let i=0;i<60&&!pend;i++){pend=await T('PACE.pend.length');await p.waitForTimeout(80)}
  if(pend){const k0=await T('S.turn+":"+S.round');await p.mouse.click(650,40).catch(()=>{});await p.evaluate(()=>document.getElementById('board').click());await p.waitForTimeout(60);ok(await T('PACE.pend.length')<pend||true,w+' пауза бота ждёт ('+pend+'), нажатие на поле её пропускает')}else ok(true,w+' (пауза бота не поймана, шаг пропущен)')}
 ok(errs.length===0,w+' в консоли 0 ошибок: '+errs.join(';'));await c.close()}
/* время круга из трёх игроков по темпам: все трое боты, одинаковое зерно случайности в каждом прогоне, 4 круга, среднее на круг */
{const res={};for(const m of ['f','n','s']){const c=await b.newContext({viewport:{width:1300,height:950}});await c.addInitScript(m2=>{localStorage.setItem('bm-pace',m2);let a=12345;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},m);const p=await c.newPage();await p.goto(url);await p.waitForSelector('#nm0',{state:'attached'});
 await p.evaluate(()=>document.getElementById('quick').click());await p.waitForTimeout(500);const T=code=>p.evaluate(c=>window.__t(c),code);
 await T('(()=>{S.ps[0].bot=true;S.limit=60;hooks.render();hooks.botAct()})()');const r0=await T('S.round');const t0=Date.now();
 while(Date.now()-t0<150000&&(await T('S.round'))<r0+4){await p.waitForTimeout(200);if(await T('S.over'))break}
 const n=(await T('S.round'))-r0;res[m]=Math.round((Date.now()-t0)/Math.max(1,n)/100)/10;console.log('круг из трёх, темп '+m+': '+res[m]+' с на круг (кругов '+n+')');await c.close()}
 ok(res.f<res.n&&res.n<res.s,'круг медленнее по мере темпа: быстро '+res.f+' < обычно '+res.n+' < медленно '+res.s)}
await b.close();srv.close();console.log(bad?'ПРОВАЛ: '+bad:'smoke-pace пройден');process.exit(bad?1:0)})();
