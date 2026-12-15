const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots';let fails=0;
const ok=(c,t,extra)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||extra===undefined?'':' -> '+JSON.stringify(extra)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);const wait=(p,ms)=>p.waitForTimeout(ms);
async function newGame(p){await p.selectOption('#ty1','h');await p.fill('#nm0','Григорий');await p.fill('#nm1','Анна');await p.click('#go');await wait(p,300)}
const btns=p=>p.evaluate(()=>[...document.querySelectorAll('#players .trw:not(.off)')].map(w=>[w.querySelector('button').disabled,w.querySelector('.trn').textContent]));
const LIM='Сделок в этот ход: 2 из 2';
/* отправить предложение через окно: просим деньги за ничего, бот отказывается */
async function offer(p,to,money){await p.click(`#players [data-trade="${to}"]`);await p.fill('#trMa',String(money));await p.click('#trGo')}
const setup=p=>T(p,'S.turn=0;S.phase="end";S.debts=[];S.own={9:{o:2,br:0},13:{o:1,br:0},1:{o:0,br:0}};render()');
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 const open=async(ctx,url)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));await p.goto(url);return p};
 const ctx=await b.newContext({viewport:{width:1300,height:950}}),p=await open(ctx,srv.url);await newGame(p);await setup(p);
 let v=await btns(p);ok(v.length===2&&v.every(x=>!x[0]&&x[1]==='Осталось сделок: 2'),'в начале хода: кнопки активны, «Осталось сделок: 2»',v);
 /* боту: отказ */
 await offer(p,2,10);await wait(p,200);ok(await T(p,'S.trades')===1&&(await p.textContent('#mbody .trn'))==='Осталось сделок: 1','после первой (отклонённой) сделки: «Осталось сделок: 1» в окне');await p.click('#trX');
 ok((await btns(p)).every(x=>!x[0]&&x[1]==='Осталось сделок: 1'),'и у кнопок тоже');
 /* перезагрузка на середине хода и продолжение сохранённой партии */
 await p.reload();await p.click('#resume');await wait(p,300);ok(await T(p,'S.trades')===1&&(await btns(p)).every(x=>x[1]==='Осталось сделок: 1'),'перезагрузка и загрузка партии: счётчик 1 сохранился');
 /* человеку: считается отправка */
 await offer(p,1,10);await wait(p,200);ok(await T(p,'S.trades===2&&!!S.trq'),'вторая сделка человеку засчитана сразу, до ответа');
 await p.reload();await p.click('#resume');await wait(p,300);ok(await T(p,'S.trades')===2,'перезагрузка до ответа не возвращает попытку');
 await T(p,'delete S.trq;S.turn=0;S.phase="end";render()');await p.evaluate(()=>{document.getElementById('modal').hidden=true});
 v=await btns(p);ok(v.every(x=>x[0]&&x[1]===LIM),'лимит исчерпан: кнопки неактивны, «'+LIM+'»',v);
 await p.screenshot({path:`${OUT}/limit-игроки.png`});
 await T(p,'card(9)');ok(await p.evaluate(()=>{const b=[...document.querySelectorAll('#mbody button')].find(x=>x.textContent.startsWith('Предложить сделку'));return b.disabled&&document.querySelector('#mbody .trn').textContent})===LIM,'в окне компании кнопка неактивна с той же подписью');await p.click('#mclose');
 /* проверка не только в интерфейсе */
 const before=await T(p,'JSON.stringify([S.own,S.ps.map(q=>q.cash),S.log.length,S.trades,S.trq||null])');
 const r=await T(p,'dispatch({t:"trade",to:2,T:{a:[9],b:[],ma:0,mb:1000}})');
 ok(r&&!r.ok&&r.msg===LIM&&await T(p,'JSON.stringify([S.own,S.ps.map(q=>q.cash),S.log.length,S.trades,S.trq||null])')===before,'прямой вызов в обход кнопки: отказ, ничего не изменилось, в ленте новой строки нет',r);
 /* новый ход сбрасывает, дубль нет */
 await T(p,'S.phase="roll";S.again=true;render()');ok(await T(p,'S.trades')===2,'дубль (тот же ход) счётчик не сбрасывает');
 await T(p,'S.again=false;S.ps.forEach(q=>q.bot=false);S.turn=S.ps.length-1;nextTurn()');ok(await T(p,'S.turn===0&&S.trades===0')&&(await btns(p)).every(x=>!x[0]),'новый ход: снова две сделки');
 /* старое сохранение без поля */
 await T(p,'delete S.trades;S.phase="end";render()');await p.reload();await p.click('#resume');await wait(p,300);
 ok(await T(p,'S.trades===undefined')&&(await btns(p)).every(x=>!x[0]&&x[1]==='Осталось сделок: 2'),'старое сохранение без поля: считается ноль');
 /* согласие тоже считается: дарим боту деньги, он принимает */
 await T(p,'S.ps[2].bot=true;delete S.trq;S.trades=0');await setup(p);await p.click('#players [data-trade="2"]');await p.fill('#trMb','100000');await p.click('#trGo');await wait(p,200);
 ok(await T(p,'S.ps[0].cash===1400&&S.trades===1')&&await p.isHidden('#modal'),'принятая сделка тоже засчитана',await T(p,'[S.ps[0].cash,S.trades]'));
 /* бот */
 const bot=await T(p,`(()=>{S.ps[2].bot=true;S.ps[2].cash=5000;const grp=cells.filter(x=>x.g===cells[9].g);S.own={};grp.slice(1).forEach(c=>S.own[c.i]={o:2,br:0});S.own[grp[0].i]={o:0,br:0};
   S.turn=2;S.phase="end";const res=[];for(const used of[0,1,2]){S.trades=used;S.lastTr={};delete S.trq;S.phase="end";res.push([botOffer(S.ps[2]),S.trades])}
   /* много попыток подряд без паузы между кругами */
   S.trades=0;let n=0;for(let k=0;k<6;k++){S.lastTr={};delete S.trq;S.phase="end";if(botOffer(S.ps[2]))n++}delete S.trq;S.phase="end";return{res,n,t:S.trades}})()`);
 ok(JSON.stringify(bot.res)===JSON.stringify([[true,1],[true,2],[false,2]])&&bot.n===2&&bot.t===2,'бот предлагает не больше двух сделок за ход',bot);
 await p.evaluate(()=>{document.getElementById('modal').hidden=true});await ctx.close();
 /* телефон: карточка клетки */
 for(const[w,h]of[[390,844],[360,640],[844,390]]){const c=await b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,deviceScaleFactor:2}),m=await open(c,srv.url);await newGame(m);await setup(m);
  await T(m,'S.trades=2;UI.mobSel=9;render()');await wait(m,1600);
  const x=await m.evaluate(()=>{const b=document.querySelector('#ccard [data-act="trade"]'),n=document.querySelector('#ccard .trn'),r=n.getBoundingClientRect(),at=document.elementFromPoint(r.left+5,r.top+r.height/2),cr=document.querySelector('#ccard').getBoundingClientRect(),br=b.getBoundingClientRect();return{cut:br.top<cr.top-1||br.bottom>cr.bottom+1,dis:b.disabled,text:n.textContent,seen:at===n,hs:document.documentElement.scrollWidth>innerWidth}});
  ok(x.dis&&!x.cut&&x.text===LIM&&x.seen&&!x.hs,`${w}x${h}: в карточке клетки кнопка неактивна, подпись видна`,x);await m.screenshot({path:`${OUT}/limit-${w}x${h}.png`});await c.close()}
 /* сеть */
 {const c=await b.newContext({viewport:{width:1300,height:950}}),A=await open(c,srv.url+'?local');await A.click('#netBtn');await A.fill('#netName','Хост');await A.selectOption('#netN','3');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
  const B=await open(c,srv.url+'?room='+code+'&local');await B.waitForSelector('#netFind');await B.fill('#netName','Гость');await B.click('#netFind');await B.waitForSelector('[data-seat="1"]');await B.click('[data-seat="1"]');await wait(B,800);await A.click('#netStart');await B.waitForFunction(()=>{try{return!!window.__t('S')}catch(e){return false}});await wait(A,800);
  await T(A,'S.turn=1;S.phase="end";S.debts=[];S.own={9:{o:2,br:0},13:{o:0,br:0},1:{o:1,br:0}};render()');await wait(B,900);
  ok((await btns(B)).every(x=>!x[0]&&x[1]==='Осталось сделок: 2'),'сеть: у гостя в его ход две сделки');
  await offer(B,2,10);await wait(B,900);ok(await T(A,'S.trades')===1&&await T(B,'S.trades')===1,'сеть: первая сделка гостя боту посчитана у хоста и пришла гостю');
  if(await B.isVisible('#trX'))await B.click('#trX');
  await offer(B,0,10);await wait(A,900);await A.click('#taNo');await wait(B,900);ok(await T(B,'S.trades')===2,'сеть: вторая сделка (хосту, отклонена) тоже посчитана');
  const v=await btns(B);ok(v.every(x=>x[0]&&x[1]===LIM),'сеть: у гостя кнопки неактивны',v);
  const snap='JSON.stringify([S.own,S.ps.map(q=>q.cash),S.trades,S.trq||null,S.log.length])',was=await T(A,snap);
  await T(B,'dispatch({t:"trade",to:2,T:{a:[9],b:[],ma:0,mb:1000}})');await T(B,'netSend({t:"trade",to:0,T:{a:[13],b:[],ma:0,mb:10}})');await wait(A,1500);
  ok(await T(A,snap)===was&&await A.isHidden('#modal'),'сеть: гость в обход кнопки лимит не обходит',{was,now:await T(A,snap)});
  await B.reload();await B.waitForSelector('#netYes');await B.click('#netYes');await B.waitForFunction(()=>{try{return!!window.__t('S')}catch(e){return false}});await wait(B,600);
  ok(await T(B,'S.trades')===2&&(await btns(B)).every(x=>x[0]),'сеть: гость перезагрузил страницу, лимит на месте');
  await A.reload();await A.waitForSelector('#netYes');await A.click('#netYes');await A.waitForFunction(()=>{try{return!!window.__t('S&&NET.host')}catch(e){return false}});await wait(A,900);
  ok(await T(A,'S.trades')===2,'сеть: хост перезагрузил страницу, лимит на месте');
  await B.click('.turn [data-a="end"]');await wait(A,1500);ok(await T(A,'S.trades===0||S.trades===1'),'сеть: на следующем ходу счётчик начат заново',await T(A,'S.trades'));
  await c.close()}
 ok(errs.length===0,'ошибок в консоли: '+errs.length,errs.slice(0,6));
 console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
