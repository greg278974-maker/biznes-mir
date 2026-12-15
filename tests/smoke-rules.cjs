// Этап 11б: окно «Правила» (7 разделов), справка «Как играть», пояснения к кнопкам. node tests/smoke-rules.cjs [папка снимков]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after11b');fs.mkdirSync(OUT,{recursive:true});
const dir=path.resolve(__dirname,'..','dist-test'),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
for(const [w,h,touch] of [[1300,950,false],[390,844,true]]){
 const c=await b.newContext({viewport:{width:w,height:h},hasTouch:touch});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|404/.test(m.text()))errs.push(m.text())});
 await p.goto('http://localhost:'+srv.address().port+P);await p.waitForSelector('#nm0',{state:'attached'});await p.waitForTimeout(500);
 ok(await p.evaluate(()=>!document.getElementById('rules')),w+' старого абзаца #rules в странице нет');
 if(w>600)await p.click('#rulesBtn');else{await p.click('#hmore summary').catch(()=>{});await p.click('#rulesBtn').catch(()=>{})}
 if(!(await p.isVisible('#pickov .dlg'))){await p.evaluate(()=>document.getElementById('rulesBtn').click())}await p.waitForTimeout(200);
 const info=await p.evaluate(()=>{const d=document.querySelector('#pickov .dlg'),l=d.querySelector('.rl'),ds=[...d.querySelectorAll('details')];return{n:ds.length,open:ds.filter(x=>x.open).length,h:d.querySelector('h2').textContent,sum:ds.map(x=>x.querySelector('summary').textContent),len:ds.map(x=>x.querySelector('p').textContent.length),dlgScroll:d.scrollHeight>d.clientHeight+1,listScroll:l.scrollHeight>l.clientHeight+1,again:!!d.querySelector('#tutAgain'),inside:(()=>{const r=d.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&r.left>=0&&r.right<=innerWidth+1})()}});
 ok(info.h==='Правила'&&info.n===7,w+' окно «Правила»: 7 разделов: '+info.sum.join(' | '));
 ok(info.len.every(x=>x<=350),w+' каждый раздел до 350 знаков: '+info.len.join(','));
 ok(info.open===1,w+' раскрыт один раздел (аккордеон)');
 ok(!info.dlgScroll&&info.inside,w+' окно без прокрутки и внутри экрана'+(info.listScroll?' (прокручивается только список разделов)':''));
 ok(info.again,w+' внизу кнопка «Показать обучение заново»');
 await p.click('#pickov details:nth-of-type(3) summary');await p.waitForTimeout(150);
 ok(await p.evaluate(()=>{const ds=[...document.querySelectorAll('#pickov details')];return ds.filter(x=>x.open).length===1&&ds[2].open}),w+' открытие другого раздела закрывает прежний');
 await p.screenshot({path:OUT+'/'+w+'-rules.png'});
 await p.evaluate(()=>localStorage.setItem('bm-tut','1'));await p.click('#tutAgain');
 ok(await p.evaluate(()=>localStorage.getItem('bm-tut'))===null,w+' «Показать обучение заново» снимает флаг bm-tut');
 await p.click('#pickov [data-x]');
 /* справка в «Ещё» */
 await p.click('#hmore summary').catch(()=>{});if(!(await p.isVisible('#howBtn')))await p.evaluate(()=>{document.getElementById('hmore').open=true});await p.click('#howBtn');await p.waitForTimeout(150);
 const how=await p.evaluate(()=>{const d=document.querySelector('#pickov .dlg');return{h:d.querySelector('h2').textContent,n:d.querySelectorAll('.rl p').length,scroll:d.scrollHeight>d.clientHeight+1}});
 ok(how.h==='Как играть'&&how.n===7&&!how.scroll,w+' справка «Как играть»: 7 пунктов, без прокрутки окна');await p.screenshot({path:OUT+'/'+w+'-how.png'});await p.click('#pickov [data-x]');
 /* пояснения к кнопкам */
 await p.click('#quick');await p.waitForTimeout(500);await T(p,'(()=>{S.ps.forEach(q=>{q.cash=60000});const g=OWN.filter(i=>cells[i].g==="g1");S.own[g[0]]={o:0,br:0};S.own[g[1]]={o:0,br:0};S.own[OWN.find(i=>cells[i].g==="g3")]={o:0,br:0,m:1};S.phase="roll";S.turn=0;hooks.render()})()');await p.waitForTimeout(300);
 if(w<=600)await p.click('#mnav [data-tab="firms"]');await p.waitForTimeout(200);
 const ti=await p.evaluate(()=>({b:(document.querySelector('[data-b]')||{}).title,mg:(document.querySelector('[data-mg]')||{}).title,um:(document.querySelector('[data-um]')||{}).title,use:(document.querySelector('[data-use]')||{}).title}));
 ok(/филиал/.test(ti.b||'')&&/аренд/.test(ti.b)&&/отрасль/.test(ti.b),w+' «+ фил.»: '+ti.b);
 ok(/Заложить/.test(ti.mg||'')&&/аренды нет/.test(ti.mg),w+' «Залог»: '+ti.mg);
 ok(/55%/.test(ti.um||''),w+' «Выкуп»: '+ti.um);
 ok(/платный/.test(ti.use||''),w+' приём: '+ti.use);
 if(w>600){ok(await p.evaluate(()=>[...document.querySelectorAll('[data-trade]')].every(b=>/Не больше 2 предложений/.test(b.title))&&document.querySelectorAll('[data-trade]').length>0),w+' «Предложить сделку»: есть пояснение');}
 if(touch){
  const before=await T(p,'JSON.stringify(S.own[OWN.find(i=>cells[i].g==="g3")])');
  const sel='[data-mg],[data-use],[data-b]';const hasBtn=await p.evaluate(s=>!!document.querySelector(s),sel);ok(hasBtn,w+' на телефоне есть кнопки с пояснением');
  await p.evaluate(()=>{const el=document.querySelector('[data-b]:not([disabled]),[data-use]:not([disabled]),[data-mg]:not([disabled])');el.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',bubbles:true,clientX:50,clientY:50}));window.__lp=el});await p.waitForTimeout(700);
  const tip=await p.evaluate(()=>{const t=document.querySelector('.tipx');return t&&!t.hidden?t.textContent:''});
  ok(tip.length>10&&tip===(await p.evaluate(()=>window.__lp.getAttribute('title'))),w+' долгое нажатие показывает пояснение: '+tip.slice(0,60));
  await p.screenshot({path:OUT+'/'+w+'-longpress.png'});
  const own0=await T(p,'JSON.stringify([S.ps[0].cash,Object.values(S.own).map(o=>o.br+"/"+o.m)])');
  await p.evaluate(()=>{window.__lp.dispatchEvent(new PointerEvent('pointerup',{pointerType:'touch',bubbles:true}));window.__lp.click()});await p.waitForTimeout(200);
  ok(await T(p,'JSON.stringify([S.ps[0].cash,Object.values(S.own).map(o=>o.br+"/"+o.m)])')===own0,w+' после долгого нажатия действие кнопки не выполняется');
 }else{await p.screenshot({path:OUT+'/'+w+'-buttons.png'})}
 ok(errs.length===0,w+' в консоли 0 ошибок: '+errs.join(';'));await c.close()}
await b.close();srv.close();console.log(bad?'ПРОВАЛ: '+bad:'smoke-rules пройден');process.exit(bad?1:0)})();
