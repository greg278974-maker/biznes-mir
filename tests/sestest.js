// возвращение в комнату по uid. node sestest.js        -> режим ?local
// Local: uid у каждой вкладки свой (sessionStorage), запись bm-session общая в localStorage. Закрытая вкладка теряет uid, поэтому новая вкладка получает uid и запись прежней
// (id: {uid,rec}), как при настоящем входе Supabase, где uid один на браузер.
//                        node sestest.js supa   -> настоящий Supabase, у игроков разные профили браузера
const {chromium}=require('playwright-core');const serve=require('./serve');
const SUPA=process.argv[2]==='supa',OUT='E:/Мои игры/Бизнес мир 2.0/screenshots';
let fails=0,quiet=false;const ok=(c,t,extra)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||extra===undefined?'':' -> '+JSON.stringify(extra)));if(!c)fails++};
const SIG="JSON.stringify([S.round,S.turn,S.phase,S.own,S.ps.map(p=>[p.cash,p.pos,p.out])])";
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];const base=srv.url+(SUPA?'':'?local');
 const watch=(p,n)=>{p.on('pageerror',e=>errs.push(n+': '+e.message));p.on('console',m=>m.type()==='error'&&!quiet&&errs.push(n+': '+m.text()))};
 const ctxA=await b.newContext({viewport:{width:1300,height:950}}),ctxB=SUPA?await b.newContext({viewport:{width:390,height:844}}):ctxA;
 const open=async(ctx,url,n,id)=>{const p=await ctx.newPage();if(!SUPA&&n==='B')await p.setViewportSize({width:390,height:844});watch(p,n);if(id&&!SUPA)await p.addInitScript(([u,r])=>{if(sessionStorage.getItem('bm-seed'))return;sessionStorage.setItem('bm-seed','1');sessionStorage.setItem('bm-uid',u);if(r)localStorage.setItem('bm-session',r)},[id.uid,id.rec||'']);await p.goto(url);return p};
 const ident=async p=>({uid:await p.evaluate(()=>window.__t('NET.uid')),rec:await p.evaluate(()=>sessionStorage.getItem('bm-session')||localStorage.getItem('bm-session')||'')});
 let A=await open(ctxA,base,'A'),B=await open(ctxB,base,'B');
 const t=(p,c)=>p.evaluate(x=>window.__t(x),c);
 const wait=async(p,c,ms=20000)=>{try{await p.waitForFunction(x=>{try{return !!window.__t(x)}catch(e){return false}},c,{timeout:ms,polling:50});return true}catch(e){return false}};
 const shown=(p,sel,ms=15000)=>p.waitForSelector(sel,{state:'visible',timeout:ms}).then(()=>true,()=>false);
 const rec=p=>p.evaluate(()=>JSON.parse(sessionStorage.getItem('bm-session')||localStorage.getItem('bm-session')||'null'));
 /* оба видят одно и то же и игра не движется между замерами */
 const same=async what=>{let a='',bb='';for(let k=0;k<60;k++){try{a=await t(A,SIG);bb=await t(B,SIG)}catch(e){}if(a&&a===bb){ok(true,what+': круг, деньги, ход и компании совпадают '+a.slice(0,8));return a}await A.waitForTimeout(250)}ok(false,what+': состояния расходятся',[a,bb]);return a};
 const set=async code=>{await t(A,"document.getElementById('modal').hidden=true;S.debts=[];S.au=null;delete S.trq;delete S.phase0;S.again=false;"+code+";render()");await A.waitForTimeout(SUPA?1500:300)};
 const back=async(p,code,who)=>{const has=await shown(p,'#netYes');ok(has,who+': окно «Вернуться в комнату '+code+'?»',await p.textContent('body').then(x=>x.slice(0,200)));if(!has)return false;
  ok((await p.textContent('#netbody')).includes(code),who+': в окне код комнаты');await p.screenshot({path:`${OUT}/return-${SUPA?'supa-':''}${who.replace(/ .*/,'')}.png`});await p.click('#netYes');const up=await wait(p,"S||document.getElementById('netSeats')");if(!up)ok(false,who+': не загрузилось',await p.textContent('#netbody'));return up};

 /* комната и лобби */
 await A.click('#netBtn');await A.fill('#netName','Алиса');await A.selectOption('#netN','3');await A.click('#netCreate');
 ok(await shown(A,'#netRoomCode',30000),'комната создана');const code=await A.textContent('#netRoomCode');
 const r0=await rec(A);ok(r0&&r0.code===code&&r0.host===true&&r0.seat===0&&!('token' in r0)&&r0.savedAt>0,'bm-session у ведущего: код и место, без токена '+JSON.stringify(r0));
 /* ведущий обновляет страницу ещё в лобби */
 await A.reload();if(await back(A,code,'ведущий в лобби'))ok(await shown(A,'#netStart')&&await t(A,'NET.host'),'ведущий снова в лобби и снова ведущий');
 await B.click('#netBtn');await B.fill('#netName','Борис');await B.fill('#netCode',code);await B.click('#netFind');
 ok(await shown(B,'[data-seat="1"]',30000),'гость вошёл по коду');await A.waitForTimeout(1500);await B.fill('#netSeatName','Борис');await B.click('[data-seat="1"]');
 ok(await wait(B,"NET.seats.list[1]&&NET.seats.list[1].uid===NET.uid&&!('token' in NET.seats.list[1])"),'гость занял место');
 const r1=await rec(B);ok(r1&&r1.code===code&&r1.host===false&&r1.seat===1,'bm-session у гостя: host=false, seat=1');
 await B.reload();if(await back(B,code,'гость в лобби'))ok(await wait(B,"NET.seats.list[1].uid===NET.uid")&&await shown(B,'#netSeats'),'гость вернулся в лобби на своё место');
 await A.click('#netStart');ok(await wait(B,"S&&NET.me===1"),'партия началась');
 await t(A,"S.ps[2].cards=[]");
 await set("S.round=3;S.turn=1;S.phase='roll';S.ps[0].cash=1111;S.ps[1].cash=2222;S.ps[2].cash=3333;S.ps[0].pos=5;S.ps[1].pos=7;S.own={1:{o:0,br:0},3:{o:1,br:0},6:{o:2,br:0}}");
 const s0=await same('середина партии');

 /* обновление вкладки гостя */
 await B.reload();if(await back(B,code,'гость F5')){ok(await wait(B,"S&&NET.me===1&&!NET.host"),'гость снова игрок 2');ok(await same('после F5 гостя')===s0,'ничего не изменилось');
  ok(await B.locator('.turn [data-a="roll"]:not([disabled])').count()===1,'ход остался за гостем, кнопка активна')}
 /* обновление вкладки ведущего */
 await A.reload();if(await back(A,code,'ведущий F5')){ok(await wait(A,"S&&NET.host&&NET.me===0"),'ведущий снова ведущий');ok(await same('после F5 ведущего')===s0,'ничего не изменилось')}
 /* после восстановления действия гостя применяются */
 await B.click('.turn [data-a="roll"]');ok(await wait(A,"S.ps[1].pos!==7"),'бросок гостя принят восстановленным ведущим');await A.waitForTimeout(1500);await same('после броска гостя');

 /* закрыть и открыть вкладку гостя */
 await set("S.turn=0;S.phase='roll';S.ps[1].cash=2000");await same('перед закрытием гостя');
 const idB=await ident(B);await B.close();B=await open(ctxB,base,'B',idB);if(await back(B,code,'гость закрыл вкладку')){ok(await wait(B,"S&&NET.me===1"),'гость на своём месте');await same('после повторного открытия гостя')}
 /* закрыть и открыть вкладку ведущего */
 const before=await t(A,SIG);const idA=await ident(A);await A.close();A=await open(ctxA,base,'A',idA);
 if(await back(A,code,'ведущий закрыл вкладку')){ok(await wait(A,"S&&NET.host"),'ведущий восстановлен');ok(await same('после повторного открытия ведущего')===before,'ничего не изменилось')}

 /* прерванные таймеры: ход бота */
 await set("S.turn=2;S.phase='roll';S.ps.forEach(p=>p.cards=[]);S.own={}");
 await A.reload();const botSpin=await t(B,"S.spin?S.spin.n:0");
 if(await back(A,code,'ведущий на ходу бота')){let done=false;for(let k=0;k<40&&!done;k++){await A.waitForTimeout(700);for(const p of[A,B]){const n=await p.$('#auNo,#offNo,#taNo');if(n)await n.click({timeout:500}).catch(()=>{})}done=await t(A,"S.turn!==2")}ok(done,'бот доиграл ход после возвращения ведущего');await same('после хода бота')}
 /* прерванный бросок: те же кубики, перебросить нельзя */
 await set("S.turn=0;S.phase='roll';S.ps[0].pos=2;S.ps[0].jail=0;S.own={}");await A.click('.turn [data-a="roll"]');await A.waitForTimeout(SUPA?600:250);
 const sp=await t(A,"JSON.stringify([S.spin.a,S.spin.b,S.ps[0].pos,!!S.spin.done])");await A.reload();
 if(await back(A,code,'ведущий во время броска')){const[a,c,pos,done]=JSON.parse(sp);ok(pos===2&&!done,'перезагрузка попала в анимацию кубиков');await wait(A,"S.ps[0].pos!==2");
  ok(await t(A,"S.spin.a")===a&&await t(A,"S.spin.done")&&await t(A,`S.dice[0]===${a}&&S.dice[1]===${c}`),'бросок доведён теми же кубиками '+a+'+'+c);await A.waitForTimeout(800);await same('после прерванного броска')}
 /* прерванный аукцион, ставит бот */
 await set("S.turn=0;S.phase='buy';S.offer=9;S.own={};S.ps[0].cash=1500;S.ps[1].cash=1500;S.ps[2].cash=1500");
 await A.click('.turn [data-a="skip"]');ok(await wait(B,"S.phase==='auction'&&S.au.cur===1"),'аукцион: ставит гость');await B.waitForSelector('#auUp');await B.click('#auUp');ok(await wait(A,"S.au&&S.au.cur===2",5000),'очередь бота');
 await A.reload();if(await back(A,code,'ведущий в аукционе')){let done=false;for(let k=0;k<60&&!done;k++){await A.waitForTimeout(500);for(const p of[A,B]){const n=await p.$('#auNo');if(n)await n.click({timeout:3000}).catch(()=>{})}done=await t(A,"S.phase!=='auction'")}ok(done&&await t(A,"!!S.own[9]"),'аукцион доигран, компания продана');await same('после аукциона')}
 /* гость вернулся, когда от него ждут ответа */
 await set("S.turn=0;S.ps[0].pos=6;S.own={6:{o:1,br:0}};S.phase='take';S.offer=6;S.tk=money(value(6)*1.5)");await A.click('.turn [data-a="take"]');ok(await shown(B,'#offOk'),'гостю пришло предложение выкупа');
 await B.reload();if(await back(B,code,'гость с вопросом')){ok(await shown(B,'#offOk'),'окно выкупа появилось снова');await B.click('#offNo');ok(await wait(A,"S.phase!=='offer'&&S.own[6].o===1"),'ответ принят');await same('после ответа')}

 /* пропала связь / вкладка в фоне: без перезагрузки */
 await set("S.turn=0;S.phase='roll';S.ps[0].cash=1500");await same('перед обрывом связи');
 await B.evaluate(()=>{window.__noreload=1});
 if(SUPA){quiet=true;await ctxB.setOffline(true)}else await t(B,"NET.t.close()");
 await set("S.ps[0].cash=777;S.round=7");await A.waitForTimeout(1500);
 ok(await t(B,"S.round!==7"),'без связи гость отстал');
 const hidden=v=>B.evaluate(v=>{Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>v});document.dispatchEvent(new Event('visibilitychange'))},v);
 if(SUPA){await ctxB.setOffline(false)}else{await hidden('hidden');await hidden('visible')}
 ok(await wait(B,"S.round===7&&S.ps[0].cash===777",SUPA?12000:3000),'после возвращения гость получил свежий снимок');ok(await B.evaluate(()=>window.__noreload===1),'без перезагрузки страницы');
 await set("S.ps[0].cash=888");ok(await wait(B,"S.ps[0].cash===888"),'дальнейшие обновления приходят');await A.waitForTimeout(SUPA?2000:100);quiet=false;await same('после переподключения');

 /* вторая вкладка при живой первой не предлагает стать вторым ведущим */
 const C=await open(ctxA,base,'C',idB);await C.waitForTimeout(SUPA?3000:1200);ok(!await C.$('#netYes'),'пока вкладка игрока открыта, новая вкладка не предлагает её подменить');await C.close();
 /* «Нет» */
 await B.reload();ok(await shown(B,'#netBack'),'окно возврата');await B.click('#netBack');ok(await rec(B)===null||!SUPA,'«Нет»: запись удалена');
 await B.reload();await B.waitForTimeout(SUPA?3000:1200);ok(!await B.$('#netYes'),'после «Нет» окно больше не появляется');
 /* ссылка на эту же комнату, просроченная запись, несуществующая комната */
 const link=srv.url+'?room='+code+(SUPA?'':'&local');
 const fake=async(p,o,u)=>p.evaluate(([o,u])=>{sessionStorage.clear();if(u)sessionStorage.setItem('bm-uid',u);localStorage.setItem('bm-session',JSON.stringify(o))},[o,u]);
 const hostRec=await A.evaluate(()=>JSON.parse(sessionStorage.getItem('bm-session')));await A.close();const hostUid=idA.uid;
 const D=await open(ctxA,base,'D');await D.waitForTimeout(800);await fake(D,hostRec,hostUid);await D.goto(link);ok(await shown(D,'#netYes'),'по ссылке своей комнаты тоже предлагается вернуться');
 await fake(D,Object.assign({},hostRec,{savedAt:Date.now()-13*3600e3}),hostUid);await D.goto(base);await D.waitForTimeout(SUPA?3000:1200);ok(!await D.$('#netYes')&&await rec(D)===null,'запись старше 12 часов: окна нет, запись удалена');
 await fake(D,Object.assign({},hostRec,{code:'ZZZZ'}),hostUid);await D.goto(base);await D.waitForTimeout(SUPA?4000:1200);ok(!await D.$('#netYes')&&await rec(D)===null,'комнаты нет: окна нет, запись удалена');
 await fake(D,hostRec,'LWRONGUID');await D.goto(base);await D.waitForTimeout(SUPA?4000:1200);ok(!await D.$('#netYes'),'чужой uid не даёт стать ведущим');
 /* «Выйти из комнаты» */
 await D.goto(base);await D.waitForTimeout(500);await D.click('#netBtn');await D.fill('#netName','Дана');await D.click('#netCreate');await shown(D,'#netRoomCode',30000);ok(!!await rec(D),'новая комната записана');
 await D.click('#netBack');await D.waitForTimeout(SUPA?3000:1200);ok(!await D.$('#netYes')&&await rec(D)===null,'«Выйти из комнаты»: запись удалена');

 ok(errs.length===0,'ошибок в консоли: '+errs.length+(SUPA?' (кроме намеренного отключения сети)':''),errs.slice(0,6));
 console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,500));process.exit(1)});
