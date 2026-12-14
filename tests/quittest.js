const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots';let fails=0;
const ok=(c,t,extra)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||extra===undefined?'':' -> '+JSON.stringify(extra)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);const wait=(p,ms)=>p.waitForTimeout(ms);
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 const open=async(ctx,url)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));await p.goto(url);return p};
 const ctx=await b.newContext({viewport:{width:1300,height:950}}),p=await open(ctx,srv.url);
 /* гость в той же вкладке-браузере, что и ведущий: запись bm-session общая (localStorage). Если по ней предлагают «Вернуться в комнату», отказываемся и входим по коду, как человек */
 const guest=async(ctx,url,code)=>{const g=await open(ctx,url);await g.waitForSelector('#netFind,#netYes');if(await g.isVisible('#netYes')){await g.click('#netBack');await g.click('#netBtn');await g.fill('#netCode',code)}return g};
 /* четыре игрока: два человека, два бота */
 const fresh=async(types=['h','h','b','b'])=>{await p.goto(srv.url);await p.evaluate(()=>localStorage.removeItem('bm-save'));await p.reload();for(let k=0;k<4;k++)await p.selectOption('#ty'+k,types[k]||'x');await p.fill('#nm0','Григорий');await p.fill('#nm1','Анна');await p.click('#go');await wait(p,300);await T(p,'S.turn=0;S.first=0;S.phase="roll";render()')};
 const state=()=>T(p,'JSON.stringify({turn:S.turn,phase:S.phase,out:S.ps.map(q=>q.out),own:S.own,over:!!S.over,debts:S.debts||[],au:S.au&&{lead:S.au.lead,act:S.au.act,cur:S.au.cur},trq:S.trq||null,round:S.round,log:S.log.length,cash:S.ps.map(q=>q.cash)})').then(JSON.parse);
 const resign=async id=>{await p.click(`#gameActs [data-resign="${id}"]`);await p.click('#askYes');await wait(p,300)};
 await fresh();
 ok(await p.isVisible('#gameActs [data-end]')&&(await p.textContent('#gameActs [data-resign]'))==='Сдаться: Григорий','компьютер: в блоке «Партия» есть «Сдаться» и «Завершить партию»');
 await p.screenshot({path:`${OUT}/quit-компьютер.png`});
 await p.click('#gameActs [data-end]');
 ok((await p.textContent('#askText'))==='Завершить партию сейчас? Победит самый богатый'&&(await p.textContent('#askYes'))==='Завершить'&&(await p.textContent('#askNo'))==='Продолжить','подтверждение с нужным текстом и кнопками');
 await p.screenshot({path:`${OUT}/quit-подтверждение.png`});
 await p.click('#askNo');ok(await p.isHidden('#askov')&&await T(p,'!S.over'),'«Продолжить» ничего не меняет');
 /* досрочный конец: победит богатый */
 await T(p,'S.ps[1].cash=9000;render()');await p.click('#gameActs [data-end]');await p.click('#askYes');await wait(p,400);
 ok((await p.textContent('#mbody h2'))==='Игра окончена'&&(await p.textContent('#mbody p b'))==='Анна','итоговый экран, побеждает самый богатый');
 const fame=await p.evaluate(()=>JSON.parse(localStorage.getItem('bm-fame')));const arch=await p.evaluate(()=>(JSON.parse(localStorage.getItem('bm-arch')||'[]')).length);
 ok(Object.values(fame).some(x=>x.name==='Анна'&&x.wins>=1&&x.games>=1)&&arch>=1,'зал славы и статистика записаны',{fame,arch});
 await p.mouse.click(5,5);ok(await p.isVisible('#again'),'итоговый экран не закрывается случайным нажатием мимо');
 const frozen=await state();await wait(p,2500);ok(JSON.stringify(await state())===JSON.stringify(frozen)&&await p.evaluate(()=>!localStorage.getItem('bm-save')),'после конца боты не ходят, сохранение удалено');
 await p.reload();ok(await p.isHidden('#resume')&&(await p.textContent('#fame')).includes('Анна'),'после перезагрузки нечего «продолжать», зал славы на месте');
 await p.click('#go');await wait(p,300);ok(await T(p,'!S.over&&S.round===1'),'новая партия начинается обычно');
 /* конец в разгар хода бота и аукциона */
 await fresh();await T(p,'S.turn=2;S.phase="roll";botAct()');await wait(p,200);await T(p,'endGame()');await wait(p,2500);
 ok(await T(p,'S.over&&S.turn===2')&&await p.isVisible('#again'),'конец во время броска бота: бросок доигран не был, экран итогов на месте');
 await fresh();await T(p,'S.turn=0;S.ps[0].pos=9;land(S.ps[0]);buy(false);render()');await wait(p,200);await T(p,'endGame()');await wait(p,2500);
 ok(await T(p,'S.over&&!S.au&&!S.own[9]')&&await p.isVisible('#again'),'конец во время аукциона: торги прекращены, окно итогов не перебито');
 /* сдаться в свой ход */
 await fresh();await T(p,'S.turn=0;S.first=0;S.phase="roll";S.own={1:{o:0,br:2},3:{o:0,br:0,m:1},9:{o:1,br:0}};S.ps[0].sh={9:3};render()');
 await p.click('#gameActs [data-resign="0"]');ok((await p.textContent('#askText'))==='Сдаться, Григорий?','перед «Сдаться» тоже вопрос');await p.click('#askNo');ok(await T(p,'!S.ps[0].out'),'«Продолжить» не сдаёт');
 await resign(0);let s=await state();
 ok(s.out[0]&&!s.over&&s.turn===1&&s.phase==='roll'&&!s.own[1]&&!s.own[3]&&s.own[9]&&s.cash[0]===0,'свой ход: игрок выбыл, компании у банка, ходит следующий',s);
 ok((await p.textContent('#gameActs [data-resign]'))==='Сдаться: Анна','кнопка теперь для следующего человека');
 /* остался один человек и боты: сдаётся последний человек */
 await resign(1);await wait(p,300);ok(await T(p,'S.over')&&await p.isVisible('#again'),'людей не осталось: партия заканчивается');
 /* остался один игрок */
 await fresh(['h','h','x','x']);await T(p,'S.turn=0;S.first=0;S.phase="roll";render()');await resign(0);ok(await T(p,'S.over&&S.ps.length===2')&&(await p.textContent('#mbody p b'))==='Анна','остался один игрок: победа и конец партии');
 /* не в свой ход, пока он должен деньги */
 await fresh();await T(p,'S.own={1:{o:1,br:0}};S.turn=0;S.phase="end";S.ps[1].cash=-20;S.debts=[1];render();debtUI()');await wait(p,200);await p.evaluate(()=>{document.getElementById('modal').hidden=true});
 await T(p,'resign(1)');await wait(p,300);s=await state();ok(s.out[1]&&!s.debts.length&&s.turn===0&&s.phase==='end'&&await p.isHidden('#modal'),'долг выбывшего снят, ход продолжается',s);
 /* аукцион: выбывает тот, чья очередь */
 await fresh();await T(p,'S.turn=0;S.ps[0].pos=9;land(S.ps[0]);S.ps[2].cash=0;S.ps[3].cash=0;S.ps[2].out=false;buy(false);render()');await wait(p,500);
 const cur=await T(p,'S.au&&S.au.cur');await T(p,`resign(${cur})`);await wait(p,1500);s=await state();
 ok(s.out[cur]&&(!s.au||!s.au.act.includes(cur)),'аукцион: выбывший убран из торгов, торги идут дальше',{cur,s});
 /* аукцион: выбывает лидер */
 await fresh();await T(p,'S.turn=2;S.ps[2].bot=true;startAuction(9);auDraw()');await wait(p,100);
 await T(p,'S.au.lead=1;S.au.bid=100');await T(p,'resign(1)');await wait(p,200);s=await state();
 ok(s.out[1]&&(!s.au||s.au.lead!==1),'аукцион: ставка выбывшего отменена, торги заново',s);
 for(let k=0;k<30;k++){if(await T(p,'S.phase!=="auction"'))break;await p.evaluate(()=>{const x=document.querySelector('#modal:not([hidden]) #auNo');if(x&&!x.disabled)x.click()});await wait(p,500)}
 s=await state();ok(s.phase!=='auction'&&(!s.own[9]||s.own[9].o!==1),'торги доиграны, лот не достался выбывшему',s);
 /* сдаётся ходивший, пока идёт аукцион */
 await fresh();await T(p,'S.turn=0;S.ps[0].pos=9;land(S.ps[0]);buy(false);render()');await wait(p,400);await T(p,'resign(0)');
 for(let k=0;k<30;k++){if(await T(p,'S.phase!=="auction"&&S.turn!==0'))break;await p.evaluate(()=>{const x=document.querySelector('#modal:not([hidden]) #auNo');if(x&&!x.disabled)x.click()});await wait(p,500)}
 s=await state();ok(s.out[0]&&s.turn!==0&&!s.au,'сдался ходивший во время торгов: после них ход перешёл дальше',s);
 /* выкуп у выбывающего: решение ждали от него */
 await fresh();await T(p,'S.turn=0;S.own={9:{o:1,br:0}};S.ps[0].pos=9;S.dice=[1,1];land(S.ps[0]);render()');
 await p.click('.turn [data-a="take"]');await wait(p,200);ok(await T(p,'S.phase==="offer"'),'ждём ответа владельца');await T(p,'resign(1)');await wait(p,200);s=await state();
 ok(s.out[1]&&s.phase==='end'&&!s.own[9]&&await p.isHidden('#modal'),'выкуп: владелец сдался, предложение снято',s);
 /* ход «выкуп или нет», владелец сдаётся раньше */
 await fresh();await T(p,'S.turn=0;S.own={9:{o:1,br:0}};S.ps[0].pos=9;S.dice=[1,1];land(S.ps[0]);render()');await T(p,'resign(1)');await wait(p,200);s=await state();
 ok(s.phase==='end'&&await p.isVisible('.turn [data-a="end"]'),'кнопка выкупа пропала, можно завершить ход',s);
 /* бот предлагает сделку, человек сдаётся вместо ответа */
 await fresh();await T(p,'(()=>{const g=cells.filter(x=>x.g===cells[9].g);S.own={};g.slice(1).forEach(c=>S.own[c.i]={o:2,br:0});S.own[g[0].i]={o:1,br:0};S.ps[2].cash=5000;S.turn=2;S.phase="end";botOffer(S.ps[2])})()');await wait(p,200);
 await T(p,'resign(1)');await wait(p,3500);s=await state();ok(!s.trq&&s.turn!==2&&await p.evaluate(()=>!document.getElementById('modal').querySelector('#taOk')||document.getElementById('modal').hidden),'сделка бота снята, бот доиграл ход',s);
 await ctx.close();
 /* телефон */
 for(const[w,h]of[[390,844],[844,390]]){const name=w+'x'+h,c=await b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,deviceScaleFactor:2}),m=await open(c,srv.url);await m.selectOption('#ty1','h');await m.click('#go');await wait(m,300);
  ok(await m.isHidden('#gameActs'),name+': на вкладке «Поле» новых кнопок нет, поле и лента не заняты');
  await m.click('#mnav [data-tab="players"]');await m.locator('#gameActs').scrollIntoViewIfNeeded();await wait(m,200);
  const x=await m.evaluate(()=>[...document.querySelectorAll('#gameActs button')].map(b=>{const r=b.getBoundingClientRect(),at=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return[b.textContent,Math.round(r.height),at===b]}));
  ok(x.length===2&&x.every(v=>v[1]>=44&&v[2])&&await m.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),name+': на «Игроках» обе кнопки видны, от 44 px, ничем не закрыты',x);
  await m.screenshot({path:`${OUT}/quit-${name}.png`});
  await m.click('#mnav [data-tab="firms"]');ok(await m.isHidden('#gameActs')&&await m.isVisible('#newsbar'),name+': строка новостей не затронута');await m.click('#mnav [data-tab="players"]');
  await m.locator('#gameActs [data-end]').click();const q=await m.evaluate(()=>{const r=document.querySelector('#askov .dlg').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth});
  ok(q,name+': подтверждение помещается на экране');await m.screenshot({path:`${OUT}/quit-${name}-вопрос.png`});await m.click('#askYes');await wait(m,1500);ok(await m.isVisible('#modal #again')||await m.locator('#again').count()===1,name+': итоговый экран');await c.close()}
 /* сеть */
 {const c=await b.newContext({viewport:{width:1300,height:950}}),A=await open(c,srv.url+'?local');await A.click('#netBtn');await A.fill('#netName','Хост');await A.selectOption('#netN','3');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
  const join=async(name,seat)=>{const g=await guest(c,srv.url+'?room='+code+'&local',code);await g.fill('#netName',name);await g.click('#netFind');await g.waitForSelector(`[data-seat="${seat}"]`);await g.click(`[data-seat="${seat}"]`);await wait(g,700);return g};
  const B=await join('Гость',1),C=await join('Третий',2);await A.click('#netStart');for(const g of[B,C])await g.waitForFunction(()=>{try{return!!window.__t('S')}catch(e){return false}});await wait(A,900);
  ok(await A.isVisible('#gameActs [data-end]')&&await B.locator('#gameActs [data-end]').count()===0&&(await B.textContent('#gameActs')).includes('Завершить партию может только ведущий'),'сеть: «Завершить партию» только у ведущего, гость видит пояснение');
  await T(B,'endGame()');await wait(A,900);ok(await T(A,'!S.over')&&await T(B,'!S.over'),'сеть: гость не может завершить партию в обход кнопки');
  await T(B,'netSend({t:"resign",id:0})');await wait(A,900);ok(await T(A,'!S.ps[0].out&&S.ps[1].out'),'сеть: гость может сдать только себя, даже подменив номер');
  ok(await T(C,'S.ps[1].out&&!S.over'),'сеть: остальные видят, что он выбыл, партия идёт');
  ok(await B.locator('#gameActs [data-resign]').count()===0,'сеть: у выбывшего кнопки «Сдаться» нет');
  /* гость сдаётся кнопкой не в свой ход */
  await C.click('#gameActs [data-resign]');await C.click('#askYes');await wait(A,1500);
  ok(await T(A,'S.over'),'сеть: выбыли оба гостя, остался один: партия закончена');
  for(const g of[A,B,C])ok(await g.locator('#again').count()===1&&(await g.textContent('#mbody h2'))==='Игра окончена','сеть: итоговый экран у игрока');
  await c.close()}
 {const c=await b.newContext({viewport:{width:1300,height:950}}),A=await open(c,srv.url+'?local');await A.click('#netBtn');await A.fill('#netName','Хост');await A.selectOption('#netN','3');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
  const B=await guest(c,srv.url+'?room='+code+'&local',code);await B.fill('#netName','Гость');await B.click('#netFind');await B.waitForSelector('[data-seat="1"]');await B.click('[data-seat="1"]');await wait(B,700);await A.click('#netStart');await B.waitForFunction(()=>{try{return!!window.__t('S')}catch(e){return false}});await wait(A,900);
  await A.click('#gameActs [data-end]');await A.click('#askYes');await wait(B,1500);
  ok(await T(B,'S.over')&&(await B.textContent('#mbody h2'))==='Игра окончена'&&(await B.textContent('#mbody p b'))===(await A.textContent('#mbody p b')),'сеть: ведущий завершил досрочно, у гостя тот же итог');
  for(const[g,n]of[[A,'ведущий'],[B,'гость']]){await g.reload();await wait(g,1500);ok(await g.locator('#netYes').count()===0&&await T(g,'!S'),'сеть: после перезагрузки '+n+' не приглашается в законченную комнату')}
  await c.close()}
 ok(errs.length===0,'ошибок в консоли: '+errs.length,errs.slice(0,6));
 console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
