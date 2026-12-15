const {chromium}=require('playwright-core');const serve=require('./serve');const S=__dirname+'/..';
let fails=0;const ok=(c,t,extra)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||extra===undefined?'':' -> '+JSON.stringify(extra)));if(!c)fails++};
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const ctx=await b.newContext();const errs=[];
 const open=async(url,w,h)=>{const p=await ctx.newPage();await p.setViewportSize({width:w,height:h});p.on('pageerror',e=>errs.push(w+': '+e.message));p.on('console',m=>m.type()==='error'&&errs.push(w+': '+m.text()));await p.goto(url);return p};
 const A=await open(srv.url+'?local',1300,950);
 const t=(p,c)=>p.evaluate(x=>window.__t(x),c);
 const wait=async(p,c,ms=8000)=>{try{await p.waitForFunction(x=>{try{return !!window.__t(x)}catch(e){return false}},c,{timeout:ms,polling:50});return true}catch(e){return false}};
 const modal=p=>p.evaluate(()=>document.getElementById('modal').hidden?'':document.getElementById('mbody').innerText);
 const enabled=p=>p.evaluate(()=>[...document.querySelectorAll('.turn button')].filter(x=>!x.disabled).map(x=>x.textContent));
 const click=(p,sel)=>p.click(sel,{timeout:6000});

 /* комната */
 await click(A,'#netBtn');await A.fill('#netName','Алиса');await A.selectOption('#netN','3');await click(A,'#netCreate');
 await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');ok(/^[A-HJ-NP-Z2-9]{4}$/.test(code),'создана комната, код из 4 символов: '+code);
 const B=await open(srv.url+'?local&room='+code,390,844);
 ok(await B.inputValue('#netCode')===code,'по ссылке код подставлен');
 await B.fill('#netName','Борис');await click(B,'#netFind');await B.waitForSelector('[data-seat="1"]');
 ok((await B.textContent('#netSeats')).includes('Алиса'),'гость видит место ведущего');
 await B.screenshot({path:S+'/net-lobby-guest.png'});
 await click(B,'[data-seat="1"]');ok(await wait(B,"NET.seats.list[1]&&NET.seats.list[1].token===NET.token"),'гость выбрал место 2');
 await A.waitForFunction(()=>document.getElementById('netSeats').textContent.includes('Борис'));ok(true,'ведущий видит гостя в комнате');
 await A.screenshot({path:S+'/net-lobby-host.png'});
 await click(A,'#netStart');ok(await wait(B,"S&&S.ps.length===3&&NET.me===1"),'партия началась у гостя: он игрок 2, третий бот');
 const sync=async()=>wait(B,"JSON.stringify([S.turn,S.phase,S.own,S.ps.map(p=>[p.cash,p.pos,p.out])])==="+JSON.stringify(await t(A,"JSON.stringify([S.turn,S.phase,S.own,S.ps.map(p=>[p.cash,p.pos,p.out])])")));
 ok(await sync(),'состояние гостя совпадает с ведущим');
 ok((await enabled(B)).length===0&&(await B.locator('.turn button').count())>0,'на чужом ходу кнопки гостя видны, но неактивны');
 await B.screenshot({path:S+'/net-guest-waiting.png'});
 await t(A,"S.ps[2].cards=[]"); /* без приёмов бота: заморозка пропускает ход */
 /* подделка: гость пытается сходить не в свою очередь */
 await t(B,"netSend({t:'roll'})");await A.waitForTimeout(1500);ok(await t(A,"S.turn===0&&S.phase==='roll'&&S.ps[0].pos===0&&!S.spin"),'ведущий отклонил чужой ход');

 const finishTurn=async(p,idx)=>{for(let k=0;k<20;k++){if(await t(A,"S.turn!=="+idx))return true;await A.waitForTimeout(700);
   if(await p.evaluate(()=>!document.getElementById('modal').hidden)){const n=await p.$('#auNo,#offNo,#taNo');if(n)await n.click().catch(()=>{});continue}
   for(const s of ['buy','roll','notake','stay','end','skip']){const el=await p.$('.turn [data-a="'+s+'"]:not([disabled])');if(el){await el.evaluate(e=>e.click()).catch(()=>{});break}}
   const au=await p.$('.turn [data-aud]:not([disabled])');if(au)await au.click().catch(()=>{})}return false};

 /* по одному ходу каждого игрока */
 await click(A,'.turn [data-a="roll"]');await A.waitForTimeout(300);
 ok(await wait(B,"NET.anim===true",2000),'у гостя идёт анимация кубиков броска ведущего');
 await A.waitForTimeout(1500);const dA=await t(A,"JSON.stringify(S.spin)");ok(await wait(B,"JSON.stringify(S.spin)==="+JSON.stringify(dA)+"&&JSON.stringify(S.dice)===JSON.stringify([S.spin.a,S.spin.b])"),'кубики у гостя те же: '+dA);
 ok(await finishTurn(A,0),'ход ведущего завершён');ok(await wait(B,"S.turn===1&&S.phase==='roll'"),'ход перешёл к гостю');
 await B.waitForTimeout(200);ok((await enabled(B)).some(x=>x.includes('Бросить'))&&(await enabled(A)).length===0,'кнопки активны у гостя и неактивны у ведущего');
 await click(B,'.turn [data-a="roll"]');ok(await wait(A,"S.ps[1].pos>0"),'бросок гостя применён у ведущего');
 ok(await finishTurn(B,1),'ход гостя завершён');
 for(let k=0;k<30&&!await t(A,"S.turn===0&&S.phase==='roll'");k++){await A.waitForTimeout(700);for(const p of [A,B]){const n=await p.$('#auNo,#offNo,#taNo');if(n)await n.click({timeout:500}).catch(()=>{})}}
 ok(await wait(A,"S.turn===0&&S.phase==='roll'",20000),'бот сходил, ход вернулся к ведущему',await t(A,"JSON.stringify({turn:S.turn,ph:S.phase,au:S.au&&{cur:S.au.cur,i:S.au.i},trq:S.trq,debts:S.debts,msg:S.msg,log:S.log.slice(0,8)})"));ok(await sync(),'после трёх ходов состояния совпадают');

 /* служебная расстановка на стороне ведущего */
 const set=async code=>{await t(A,"document.getElementById('modal').hidden=true;S.debts=[];S.au=null;delete S.trq;delete S.phase0;S.again=false;"+code+";render()");await A.waitForTimeout(300);await sync()};

 /* покупка гостем */
 await set("S.own={};S.ps.forEach(p=>{p.cash=1500;p.jail=0;p.frozen=false;p.cards=[];p.shield=false;p.x2=false});S.turn=1;S.ps[1].pos=1;S.phase='buy';S.offer=1");
 await B.waitForTimeout(200);await B.screenshot({path:S+'/net-guest-buy.png'});
 await click(B,'.turn [data-a="buy"]');ok(await wait(A,"S.own[1]&&S.own[1].o===1&&S.ps[1].cash===1500-value(1)"),'гость купил компанию');ok(await sync(),'покупка видна у обоих');

 /* аукцион: ведущий отказывается, ставят по очереди */
 await set("S.turn=0;S.ps[0].pos=3;S.phase='buy';S.offer=3;S.ps[2].cash=10");
 await click(A,'.turn [data-a="skip"]');ok(await wait(B,"S.phase==='auction'&&S.au&&S.au.cur===1"),'аукцион открылся, первым ставит гость');
 await B.waitForSelector('#auUp');await A.waitForTimeout(300);
 ok((await modal(A)).includes('Аукцион')&&!await A.$('#auUp'),'у ведущего окно аукциона без кнопок ставки');
 await B.screenshot({path:S+'/net-guest-auction.png'});
 await click(B,'#auUp');ok(await wait(A,"S.au&&S.au.lead===1&&S.au.cur===0"),'ставка гостя принята');
 await A.waitForSelector('#auUp');await A.waitForTimeout(200);ok(!await B.$('#auUp'),'теперь кнопки только у ведущего');
 await click(A,'#auUp');ok(await wait(B,"S.au&&S.au.lead===0&&S.au.cur===1"),'ставка ведущего принята');
 await B.waitForSelector('#auUp');await click(B,'#auUp5');await A.waitForSelector('#auNo');await click(A,'#auNo');
 ok(await wait(A,"!S.au&&S.own[3]&&S.own[3].o===1"),'гость выиграл аукцион после паса ведущего');
 ok(await wait(B,"S.own[3]&&S.own[3].o===1")&&(await B.waitForFunction(()=>document.getElementById('modal').hidden,null,{timeout:4000}).then(()=>true,()=>false)),'окно аукциона у гостя закрылось');

 /* обмен: ведущий предлагает гостю, гость принимает */
 await set("S.turn=0;S.phase='roll';S.own={1:{o:0,br:0},3:{o:1,br:0}};S.ps[2].cash=1500");
 await click(A,'[data-trade="1"]');await A.check('input[data-k="b"][value="1"]');await A.check('input[data-k="a"][value="3"]');await click(A,'#trGo');
 ok(await wait(B,"S.phase==='offer'&&S.trq&&S.trq.to===1"),'предложение обмена дошло до гостя');
 await B.waitForSelector('#taOk');ok(!await A.$('#taOk')||await A.evaluate(()=>document.getElementById('modal').hidden),'у ведущего нет кнопки ответа за гостя');
 await B.screenshot({path:S+'/net-guest-trade.png'});
 await click(B,'#taOk');ok(await wait(A,"S.own[1].o===1&&S.own[3].o===0&&S.phase==='roll'"),'гость принял обмен, компании поменялись');ok(await sync(),'обмен виден у обоих');

 /* обмен: гость предлагает ведущему, ведущий отказывает */
 await set("S.turn=1;S.phase='roll'");
 await A.evaluate(()=>window.__t('S.trades=0;render()'));await B.waitForFunction(()=>window.__t('!S.trades'));
 await click(B,'#mnav [data-tab="players"]');await click(B,'[data-trade="0"]');await B.check('input[data-k="b"][value="1"]');await B.fill('#trMa','50000');await click(B,'#trGo');
 await A.waitForSelector('#taNo',{timeout:6000});ok((await modal(A)).includes('Борис'),'предложение гостя дошло до ведущего');
 await click(A,'#taNo');ok(await wait(B,"S.phase==='roll'&&!S.trq&&S.log[0].includes('отклоняет')"),'отказ дошёл до гостя');
 /* гость предлагает боту невыгодную сделку: ответ возвращается в окно */
 await set("S.turn=1;S.phase='roll';S.own={1:{o:1,br:0},6:{o:2,br:0}}");
 await click(B,'[data-trade="2"]');await B.check('input[data-k="a"][value="6"]');await click(B,'#trGo');
 ok(await B.waitForFunction(()=>/отказывается|предложить|добавите/.test(document.getElementById('mbody').innerText)&&!document.getElementById('modal').hidden,null,{timeout:6000}).then(()=>true,()=>false),'ответ бота вернулся гостю в окно сделки');
 await click(B,'#trX');
 /* залог гостем из панели компаний */
 await click(B,'#mnav [data-tab="firms"]');await click(B,'[data-mg="1"]');ok(await wait(A,"S.own[1].m===1"),'гость заложил компанию');
 await click(B,'#mnav [data-tab="field"]');

 /* выкуп за полторы цены: решает гость-владелец */
 await set("S.turn=0;S.own={6:{o:1,br:0}};S.ps[0].pos=6;S.phase='take';S.offer=6;S.tk=money(value(6)*1.5)");
 await click(A,'.turn [data-a="take"]');await B.waitForSelector('#offOk');ok(!await A.$('#offOk')||await A.evaluate(()=>document.getElementById('modal').hidden),'окно ответа только у владельца');
 await click(B,'#offOk');ok(await wait(A,"S.own[6].o===0"),'гость продал компанию');

 /* долг гостя */
 await set("S.turn=1;S.own={1:{o:1,br:0},3:{o:1,br:0},41:{o:1,br:0}};S.ps[1].cash=20;S.phase='end';pay(S.ps[1],100)");
 await B.waitForSelector('#dBust',{timeout:6000});ok(await A.evaluate(()=>document.getElementById('modal').hidden),'окно долга только у должника');
 await B.screenshot({path:S+'/net-guest-debt.png'});
 await click(B,'[data-dmg="41"]');ok(await wait(A,"(!S.debts||!S.debts.length)&&S.own[41].m===1&&S.ps[1].cash>=0"),'гость закрыл долг залогом');
 ok(await B.waitForFunction(()=>document.getElementById('modal').hidden,null,{timeout:4000}).then(()=>true,()=>false),'окно долга закрылось');

 /* телепорт и донос гостем */
 await set("S.turn=1;S.ps[1].pos=24;S.tele=teleAhead(S.ps[1]);S.phase='tele'");await click(B,'#mbody [data-tp="26"]');ok(await wait(A,"S.ps[1].pos===26"),'гость переместился с Мальдив');
 await set("S.turn=1;S.ps[1].pos=36;S.phase='audit';S.ps[0].cash=1000");await click(B,'.turn [data-aud="0"]');ok(await wait(A,"S.ps[0].cash===850"),'гость выбрал цель доноса');

 /* свободная игра: обе вкладки жмут случайные доступные кнопки */
 await set("S.turn=0;S.phase='roll';S.own={};S.round=1;S.limit=0;S.ps.forEach(p=>{p.cash=3000;p.out=false;p.pos=0})");
 let x=7;const rnd=n=>{x=(x*48271)%2147483647;return x%n};let turns=0,prev='';const t0=Date.now();
 while(turns<30&&Date.now()-t0<240000){const k=await t(A,"S.turn+':'+S.round+':'+!!S.over");if(k!==prev){prev=k;turns++}if(k.endsWith('true'))break;
  for(const p of [A,B]){await p.evaluate(n=>{const m=document.getElementById('modal');const vis=e=>!e.disabled&&e.getClientRects().length;
     const list=!m.hidden?[...m.querySelectorAll('button')].filter(vis).filter(e=>!['dBust','again','shCp'].includes(e.id)):[...document.querySelectorAll('.turn button')].filter(vis);
     if(list.length)list[n%list.length].click()},rnd(1000)).catch(()=>{})}
  await A.waitForTimeout(350)}
 ok(turns>=30,'свободная игра: '+turns+' ходов');
 await A.waitForTimeout(2500);ok(await sync(),'после свободной игры состояния совпадают');
 const size=await t(A,"JSON.stringify(netSnapshot()).length");ok(size<60000,'размер снимка '+Math.round(size/1024)+' КБ, журнал '+await t(A,"S.log.length")+' строк');
 await A.screenshot({path:S+'/net-host-game.png'});await B.screenshot({path:S+'/net-guest-game.png'});

 /* перезагрузка вкладки гостя возвращает место */
 await B.reload();await click(B,'#netYes');ok(await wait(B,"S&&NET.me===1"),'гость после перезагрузки вернулся на своё место');
 /* конец игры */
 await t(A,"document.getElementById('modal').hidden=true;over()");ok(await B.waitForFunction(()=>/Игра окончена/.test(document.getElementById('mbody').innerText)&&!document.getElementById('modal').hidden,null,{timeout:6000}).then(()=>true,()=>false),'гость видит итоги партии');
 /* чужой код и занятая комната */
 const C=await open(srv.url+'?local',1300,950);await C.evaluate(()=>sessionStorage.clear());await click(C,'#netBtn');await C.fill('#netCode',code);await click(C,'#netFind');
 await C.waitForTimeout(800);ok((await C.textContent('#netErr')).includes('уже началась'),'третий не может войти в идущую партию');
 await C.fill('#netCode','ZZZZ');await click(C,'#netFind');await C.waitForTimeout(500);ok((await C.textContent('#netErr')).includes('не найдена'),'несуществующий код: понятное сообщение');

 /* NETWORK_ENABLED=false: константа подставляется при сборке, поэтому отдельная сборка dist-test-nonet (node build-nonet.js) */
 const off=await serve({dist:'dist-test-nonet'});const D=await open(off.url+'?local&room='+code,390,844);
 ok(await D.evaluate(()=>!document.getElementById('netBtn')&&!document.getElementById('netov')),'NETWORK_ENABLED=false: нет кнопки и меню, ссылка с кодом игнорируется');
 await click(D,'#go');await click(D,'.turn [data-a="roll"]');await D.waitForTimeout(1500);ok(await D.evaluate(()=>window.__t("S.log.length>1")),'NETWORK_ENABLED=false: одиночная игра работает',await D.evaluate(()=>window.__t("JSON.stringify({pos:S.ps[0].pos,turn:S.turn,ph:S.phase,log:S.log.slice(0,5)})")));off.close();

 ok(errs.length===0,'ошибок в консоли: '+errs.length,errs.slice(0,6));
 console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,600));process.exit(1)});
