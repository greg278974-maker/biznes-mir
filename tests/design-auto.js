// Этап 2: автозавершение хода
const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots/stage2';require('fs').mkdirSync(OUT,{recursive:true});let fails=0;
const ok=(c,t,x)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||x===undefined?'':' -> '+JSON.stringify(x)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
const label=p=>p.evaluate(()=>{const b=document.querySelector('#acts [data-a=end]');return b?b.textContent:''});
/* без дел: нет компаний и приёмов, сделки израсходованы */
const BASE='S.turn=0;S.again=false;S.debts=[];delete S.trq;S.offer=null;S.dbl=0;S.own={};S.ps.forEach(q=>{q.cards=[];q.cash=1500;q.jail=0;q.frozen=false});document.getElementById("modal").hidden=true;';
const IDLE=BASE+'S.phase="end";S.trades=2;render()';
const BUSY=BASE+'S.phase="end";S.trades=2;S.built={};S.own={1:{o:0,br:0},3:{o:0,br:0}};render()';
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 const start=async(size,extra)=>{const[w,h]=size.split('x').map(Number),phone=w<900;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone}),p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(size+' '+e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
  await p.addInitScript(v=>{localStorage.setItem('bm-auto',v);window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())window.__cls+=e.value}).observe({type:'layout-shift'})},extra===undefined?'1':extra);
  await p.goto(srv.url);await p.selectOption('#ty1','h');await p.selectOption('#ty3','b').catch(()=>{});await p.click('#go');await p.waitForTimeout(600);return p};
 for(const size of['1366x768','1920x1080','390x844','360x640','844x390']){const p=await start(size);await p.mouse.move(1,1);
  await T(p,IDLE);await p.evaluate(()=>{window.__cls=0});let t0=Date.now();ok(await label(p)==='Завершить ход',size+' без дел: кнопка без цифры',await label(p));
  await p.waitForFunction(()=>window.__t('S.turn!==0'),null,{timeout:6000}).catch(()=>{});const dt=Date.now()-t0;ok(await T(p,'S.turn===1&&S.phase==="roll"')&&dt>=1000&&dt<3500,size+' без дел: ход завершился сам через '+dt+' мс');
  await T(p,BUSY);await p.waitForTimeout(100);ok(/^Завершить ход \([78]\)$/.test(await label(p)),size+' есть филиал: отсчёт на кнопке',await label(p));
  await p.waitForTimeout(2200);const l1=await label(p);ok(/\([456]\)/.test(l1),size+' отсчёт идёт: '+l1);await p.screenshot({path:`${OUT}/${size}-отсчёт.png`});
  /* пауза: открытое окно */
  await T(p,'card(3)');await p.waitForTimeout(100);const a=await T(p,'AUTO.left');await p.waitForTimeout(1500);ok(Math.abs(await T(p,'AUTO.left')-a)<50,size+' открыто окно: отсчёт стоит');await T(p,'document.getElementById("modal").hidden=true');
  /* пауза: курсор или палец над панелью */
  if(size.startsWith('1')){await p.hover('#players');await p.waitForTimeout(100);const c=await T(p,'AUTO.left');await p.waitForTimeout(1200);ok(Math.abs(await T(p,'AUTO.left')-c)<50,size+' курсор над «Игроками»: отсчёт стоит');await p.mouse.move(1,1)}
  else{await p.evaluate(()=>{const e=document.getElementById('players');e.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[new Touch({identifier:1,target:e})]}))});const c=await T(p,'AUTO.left');await p.waitForTimeout(1200);ok(Math.abs(await T(p,'AUTO.left')-c)<50,size+' палец на панели: отсчёт стоит');
   await p.evaluate(()=>document.getElementById('players').dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[]})))}
  /* действие перезапускает */
  await T(p,'dispatch({t:"build",i:1})');await p.waitForTimeout(100);ok(/\([78]\)/.test(await label(p)),size+' построил филиал: отсчёт снова с 8',await label(p));
  t0=Date.now();await p.waitForFunction(()=>window.__t('S.turn!==0'),null,{timeout:12000}).catch(()=>{});ok(await T(p,'S.turn===1')&&Date.now()-t0>6500,size+' по нулю ход завершился ('+(Date.now()-t0)+' мс)');
  /* кнопка завершает сразу */
  await T(p,BUSY);await p.evaluate(()=>document.querySelector('#acts [data-a=end]').click());ok(await T(p,'S.turn===1'),size+' нажатие завершает сразу');
  ok(await p.evaluate(()=>window.__cls<.001),size+' CLS 0 при отсчёте',await p.evaluate(()=>window.__cls));
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),size+' нет горизонтальной прокрутки');
  const bad=await p.evaluate(()=>{const out=[];for(let i=0;i<48;i++){window.__t('UI.mobSel=null;document.getElementById("modal").hidden=true');const e=document.getElementById('c'+i)&&document.getElementById('c'+i).offsetWidth?document.getElementById('c'+i):document.querySelector('.tc[data-i="'+i+'"]');e.click();if(!(innerWidth>=900?!document.getElementById('modal').hidden:window.__t('UI.mobSel==='+i)))out.push(i)}document.getElementById('modal').hidden=true;return out});
  ok(!bad.length,size+' все 48 клеток нажимаются',bad);ok(await T(p,'[...Array(600)].every(()=>{const v=rnd(6);return v>=1&&v<=6})'),size+' кубик даёт 1-6');
  await p.context().close()}
 /* дубль, долг, выключенная настройка, боты */
 {const p=await start('1366x768');await p.mouse.move(1,1);
  await T(p,BASE+'S.phase="roll";S.again=true;S.trades=2;render()');await p.waitForTimeout(2200);ok(await T(p,'S.turn===0&&S.phase==="roll"'),'дубль: ход не завершается, ждём бросок');
  await T(p,BASE+'S.phase="end";S.trades=2;S.debts=[0];S.ps[0].cash=-10;S.own={1:{o:0,br:0}};render()');await p.waitForTimeout(2200);ok(await T(p,'S.turn===0'),'долг: ход не завершается');
  await T(p,IDLE.replace('S.trades=2','S.trades=0'));await p.waitForTimeout(150);ok(/\(8\)/.test(await label(p)),'осталась сделка: отсчёт, а не мгновенно',await label(p));
  await T(p,BASE+'S.phase="end";S.trades=2;S.ps[0].cards=["law"];render()');await p.waitForTimeout(150);ok(/\(8\)/.test(await label(p)),'есть приём: отсчёт',await label(p));
  await T(p,BASE+'S.phase="end";S.trades=2;S.own={1:{o:0,br:0,m:1}};render()');await p.waitForTimeout(150);ok(/\(8\)/.test(await label(p)),'есть что выкупить: отсчёт',await label(p));
  await p.click('#optBtn');await p.selectOption('#optov [data-auto]','0');await p.click('#optX');await p.mouse.move(1,1);await T(p,IDLE);await p.waitForTimeout(2500);ok(await T(p,'S.turn===0')&&await label(p)==='Завершить ход'&&await p.evaluate(()=>localStorage.getItem('bm-auto')==='0'),'настройка выключена: ход сам не уходит');
  await p.click('#optBtn');await p.selectOption('#optov [data-auto]','1');await p.click('#optX');await p.mouse.move(1,1);await p.waitForTimeout(2500);ok(await T(p,'S.turn===1'),'настройка включена обратно: ход ушёл');
  await T(p,'S.turn=2;S.phase="end";render()');await p.waitForTimeout(100);ok(await T(p,'!AUTO.key'),'ход бота: таймер не запускается');await p.context().close()}
 {const p=await start('1366x768','1');await p.evaluate(()=>localStorage.removeItem('bm-auto'));ok(await T(p,'autoOn()'),'по умолчанию автозавершение включено');await p.context().close()}
 /* две вкладки */
 const ctx=await b.newContext({viewport:{width:1366,height:768}});await ctx.addInitScript(()=>localStorage.setItem('bm-auto','1'));
 const A=await ctx.newPage(),B=await ctx.newPage();for(const q of[A,B]){q.on('pageerror',e=>errs.push(e.message));q.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()))}
 await A.goto(srv.url+'?local');await A.click('#netBtn');await A.fill('#netName','Алиса');await A.selectOption('#netN','2');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
 await B.goto(srv.url+'?local&room='+code);await B.fill('#netName','Борис');await B.click('#netFind');await B.click('[data-seat="1"]');await A.waitForFunction(()=>/Борис/.test(document.getElementById('netSeats').textContent));await A.click('#netStart');await B.waitForFunction(()=>window.__t('!!S'));await A.waitForTimeout(800);
 await T(A,IDLE+';netPublish()');await B.bringToFront();await B.waitForFunction(()=>window.__t('S.turn===1&&S.phase==="roll"'),null,{timeout:9000}).catch(()=>{});ok(await T(A,'S.turn===1'),'сеть: ход ведущего без дел завершился сам, гость получил');
 await T(A,BASE+'S.turn=1;S.phase="end";S.trades=2;render();netPublish()');await B.waitForFunction(()=>window.__t('S.turn===1&&S.phase==="end"'),null,{timeout:5000});
 const round=await T(A,'S.round'),k=await T(B,'turnKey()');await B.waitForFunction(()=>window.__t('S.turn!==1'),null,{timeout:9000}).catch(()=>{});await A.waitForTimeout(500);
 ok(await T(A,'S.turn===0&&S.phase==="roll"&&S.round==='+(round+1)),'сеть: ход гостя завершил гость, ведущий принял');
 /* повторный и запоздавший конец хода */
 await T(B,`netSend({t:'end',k:'${k}'});netSend({t:'end',k:'${k}'})`);await A.waitForTimeout(1500);ok(await T(A,'S.turn===0&&S.round==='+(round+1)),'сеть: повторный «конец хода» от гостя отброшен');
 await T(A,`S.turn=1;S.phase="end";render()`);await T(A,`netMove({t:'end',k:'${k}',token:NET.seats.list[1].token})`);ok(await T(A,'S.turn===1'),'сеть: «конец хода» с ключом прошлого круга не действует');
 ok(!errs.length,'ошибок в консоли: '+errs.length,errs.slice(0,6));console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
