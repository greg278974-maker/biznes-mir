// Этап 3: новая партия в той же комнате, две вкладки
const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots/stage3';require('fs').mkdirSync(OUT,{recursive:true});let fails=0;
const ok=(c,t,x)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||x===undefined?'':' -> '+JSON.stringify(x)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
const wait=(p,c,ms=9000)=>p.waitForFunction(c=>{try{return!!window.__t(c)}catch(e){return false}},c,{timeout:ms}).then(()=>true).catch(()=>false);
const seats=p=>T(p,'JSON.stringify(S.ps.map(q=>[q.name,q.token,q.avatar,q.bot]))');
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 for(const[sa,sb]of[['1366x768','390x844'],['1920x1080','360x640'],['844x390','1366x768']]){const tag=sa+' + '+sb;
  const ctx=await b.newContext({viewport:{width:1366,height:768}});const A=await ctx.newPage(),B=await ctx.newPage();
  for(const[q,s]of[[A,sa],[B,sb]]){const[w,h]=s.split('x').map(Number);await q.setViewportSize({width:w,height:h});q.on('pageerror',e=>errs.push(e.message));q.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
   await q.addInitScript(()=>{window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(window.__go&&!e.hadRecentInput)window.__cls+=e.value}).observe({type:'layout-shift'})})}
  await A.goto(srv.url+'?local');await A.click('#netBtn');await A.fill('#netName','Greg');await A.click('#netTk');if(await A.$('#pickov [data-face]'))await A.click('[data-face="6"]');else await A.click('#pickov [data-skin="t6"]');await A.selectOption('#netN','3');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
  await B.goto(srv.url+'?local&room='+code);await B.fill('#netName','Алекс');await B.click('#netFind');await B.click('[data-seat="1"]');await A.waitForFunction(()=>/Алекс/.test(document.getElementById('netSeats').textContent));await A.click('#netStart');await B.waitForFunction(()=>window.__t('!!S'));await A.waitForTimeout(800);
  const first=await seats(A);const link=await T(A,'netLink()');
  const wins=[];
  for(let g=1;g<=3;g++){
   /* партия до конца: по очереди выигрывают Greg и Алекс */
   const win=g===2?1:0;await T(A,`S.ps.forEach((q,k)=>q.cash=k===${win}?9000:100);endGame()`);
   await B.bringToFront();ok(await wait(B,'S.over'),tag+` партия ${g}: итоги у гостя`);await A.bringToFront();await A.waitForTimeout(500);
   const a=await A.evaluate(()=>document.getElementById('mbody').innerText),c=await B.evaluate(()=>document.getElementById('mbody').innerText);
   wins.push(win);const want='Счёт комнаты: Greg '+wins.filter(x=>x===0).length+' : Алекс '+wins.filter(x=>x===1).length;
   ok(a.includes(want)&&c.includes(want),tag+' '+want,[a.slice(0,200),c.slice(0,200)]);
   ok(/Новая партия в этой комнате/.test(a)&&!/Новая партия в этой комнате/.test(c)&&/Ждём, пока ведущий начнёт новую партию/.test(c)&&/Выйти/.test(a)&&/Выйти/.test(c),tag+' кнопка у ведущего, ожидание у гостя, «Выйти» у обоих');
   ok(await A.evaluate(()=>[...document.querySelectorAll('#rmLen option')].map(o=>o.text).join('|'))==='Быстрая (8 кругов)|Полная (18 кругов)|До банкротства',tag+' три длины партии');
   if(g===1){await A.screenshot({path:`${OUT}/${sa}-итоги-ведущий.png`});await B.screenshot({path:`${OUT}/${sb}-итоги-гость.png`})}
   if(g===3)break;
   const len=g===1?'8':'0';await A.selectOption('#rmLen',len);const gid=await T(A,'S.gid||0');await A.click('#rmGo');
   await B.bringToFront();ok(await wait(B,`!S.over&&S.gid===${gid+1}&&S.round===1&&S.limit===${len}`),tag+` партия ${g+1}: гость вошёл в новую без кода (кругов ${len})`);
   ok(await B.evaluate(()=>document.getElementById('modal').hidden&&document.querySelectorAll('.turn').length===1&&document.querySelectorAll('#d0').length===1&&document.querySelectorAll('.fxl>.tk').length<=3),tag+' у гостя чистое поле без остатков прошлой партии');
   ok(await seats(A)===first&&await seats(B)===first,tag+' места и фишки сохранены',[first,await seats(B)]);
   ok(await T(A,'netLink()')===link&&await T(B,'NET.code')===code,tag+' код и ссылка те же');}
  /* перезагрузка гостя посреди новой партии */
  await A.selectOption('#rmLen','18');await A.click('#rmGo');await B.bringToFront();await wait(B,'!S.over&&S.gid===3');await A.bringToFront();await T(A,'S.ps[1].cash=1234;render();netPublish()');await B.bringToFront();await wait(B,'S.ps[1].cash===1234');
  await B.reload();const back=await B.waitForSelector('#netYes',{timeout:6000}).catch(()=>null);ok(!!back,tag+' после перезагрузки гостю предлагают вернуться');if(back){await B.click('#netYes');ok(await wait(B,'!!S&&S.gid===3&&S.ps[1].cash===1234&&NET.me===1'),tag+' гость вернулся в идущую партию')}
  /* ход и аукцион в новой партии работают по сети */
  await T(A,'S.turn=0;S.phase="roll";S.own={};S.ps.forEach(q=>q.cash=1500);startAuction(9);netPublish()');await B.bringToFront();ok(await B.waitForSelector('#auUp,.au-bar',{timeout:8000}).then(()=>true).catch(()=>false),tag+' аукцион в новой партии открылся у гостя');
  for(let k=0;k<60&&await T(A,'S.phase==="auction"');k++){for(const q of[A,B]){await q.bringToFront();await q.evaluate(()=>{const n=document.querySelector('#auNo:not([disabled])');if(n)n.click()});await q.waitForTimeout(300)}}
  ok(await T(A,'S.phase!=="auction"'),tag+' аукцион доигран');
  ok(await A.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)&&await B.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),tag+' нет горизонтальной прокрутки');
  /* перезагрузка ведущего в новой партии */
  await A.bringToFront();await A.reload();const ha=await A.waitForSelector('#netYes',{timeout:6000}).catch(()=>null);if(ha){await A.click('#netYes');ok(await wait(A,'!!S&&S.gid===3&&NET.host'),tag+' ведущий вернулся после перезагрузки')}else ok(false,tag+' ведущему предлагают вернуться');
  /* гость выходит на итогах: место освобождается и достаётся боту */
  await T(A,'endGame()');await B.bringToFront();await wait(B,'S.over');await B.click('#again');await A.bringToFront();ok(await wait(A,'NET.seats.list[1]===null'),tag+' вышедший гость освободил место');
  ok(/боты: 2/.test(await A.textContent('#rmSeats')),tag+' ведущий видит, кто за столом',await A.textContent('#rmSeats'));
  await A.click('#rmGo');ok(await wait(A,'!S.over&&S.gid===4&&S.ps.length===3&&S.ps.filter(q=>q.bot).length===2'),tag+' в новой партии на его месте бот');
  await ctx.close()}
 ok(!errs.length,'ошибок в консоли: '+errs.length,errs.slice(0,6));console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
