// Производительность: ходы ботов на заполненном поле при замедлении процессора в 4 раза; партия до конца
const {chromium}=require('playwright-core');const serve=require('./serve');let fails=0;
const ok=(c,t,x)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||x===undefined?'':' -> '+JSON.stringify(x)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 for(const size of['1366x768','390x844','844x390']){const[w,h]=size.split('x').map(Number),phone=w<900;
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone}),p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
  await p.goto(srv.url);for(let k=0;k<4;k++)await p.selectOption('#ty'+k,'b');await p.evaluate(()=>{document.getElementById('hmore').open=true});await p.selectOption('#rounds','12');await p.click('#go');await p.waitForTimeout(800);
  await T(p,'OWN.filter((i,k)=>k%3!==0).forEach((i,k)=>{S.own[i]={o:k%4,br:cells[i].t==="p"?k%6:0}});render()');
  const cdp=await ctx.newCDPSession(p);await cdp.send('Emulation.setCPUThrottlingRate',{rate:4});
  await p.evaluate(()=>{window.__long=[];new PerformanceObserver(l=>{for(const e of l.getEntries())__long.push(e.duration)}).observe({type:'longtask'});window.__fr=[];let last=0;const f=t=>{if(last)__fr.push(t-last);last=t;requestAnimationFrame(f)};requestAnimationFrame(f)});
  await p.waitForTimeout(30000);
  const r=await p.evaluate(()=>{const f=__fr.slice().sort((a,b)=>a-b);return{turns:window.__t('S.mvN'),long:__long.length,worst:Math.round(Math.max(0,...__long)),p95:Math.round(f[Math.floor(f.length*.95)]||0),fps:Math.round(1000/(f.reduce((a,b)=>a+b,0)/f.length)),lite:document.body.classList.contains('lite')}});
  ok(r.worst<200&&r.p95<=50&&r.turns>=6,`${size}, CPU x4: ходов ${r.turns}, кадров в секунду ${r.fps}, 95-й перцентиль кадра ${r.p95} мс, самая долгая задача ${r.worst} мс (длинных задач ${r.long}), упрощение ${r.lite?'включилось':'не понадобилось'}`,r);
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:1});
  /* партия доходит до конца */
  let over=false;for(let k=0;k<400&&!over;k++){await p.waitForTimeout(1000);over=await T(p,'!!S.over')}
  ok(over,size+': партия из ботов доиграна до конца, круг '+await T(p,'S.round'));await ctx.close()}
 /* упрощение включается само, когда кадры падают */
 {const p=await b.newPage({viewport:{width:1366,height:768}});await p.goto(srv.url);await p.click('#go');await p.waitForTimeout(500);
  await p.evaluate(()=>{const raf=window.requestAnimationFrame;window.requestAnimationFrame=f=>setTimeout(()=>f(performance.now()),80)});
  for(let k=0;k<3;k++){await T(p,'fxProbe()');await p.waitForTimeout(900)}
  ok(await T(p,'PERF.on&&animMode("move")==="o"&&animMode("build")==="o"&&animMode("dice")==="o"&&document.body.classList.contains("lite")'),'при частоте ниже 30 кадров анимации отключаются сами');await p.close()}
 ok(!errs.length,'ошибок в консоли: '+errs.length,errs.slice(0,6));console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
