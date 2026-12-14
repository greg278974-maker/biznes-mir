// Этап 1: окно, ждущее ответа, нельзя потерять (офлайн и две вкладки)
const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots/stage1';require('fs').mkdirSync(OUT,{recursive:true});let fails=0;
const ok=(c,t,x)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||x===undefined?'':' -> '+JSON.stringify(x)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
const state=p=>p.evaluate(()=>({h:document.getElementById('modal').hidden?'':(document.querySelector('#mbody h2')||{}).textContent,peek:document.getElementById('peek').hidden?'':document.querySelector('#peek h2').textContent,back:[...document.querySelectorAll('#acts [data-a=auback]')].map(b=>b.textContent+(b.disabled?' (выкл)':''))}));
const snap=p=>T(p,'JSON.stringify([S.phase,S.au&&[S.au.i,S.au.bid,S.au.cur,S.au.lead],S.ps.map(q=>q.cash),S.own,S.debts,S.trq])');
/* точка над клеткой, не закрытая самим окном */
const outside=(p)=>p.evaluate(()=>{const d=document.querySelector('#modal .dlg').getBoundingClientRect();for(const e of document.querySelectorAll('.c,.tc')){const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;if(!r.width||x<2||x>innerWidth-2||y<2||y>innerHeight-2)continue;if(x<d.left-2||x>d.right+2||y<d.top-2||y>d.bottom+2){const at=document.elementsFromPoint(x,y);if(at[0].id==='modal'&&at.some(z=>z.closest('.c,.lane,.tc')&&z.closest('.c,.lane,.tc').dataset.i!==undefined))return[x,y,+e.dataset.i]}}return null});
const WIN={'аукцион':['S.turn=0;S.own={};S.ps.forEach(q=>q.cash=1500);startAuction(9)','Аукцион','Вернуться к аукциону'],
 'долг':['S.turn=0;S.phase="end";S.own={1:{o:0,br:0},3:{o:0,br:0},6:{o:0,br:0}};S.ps[0].cash=10;pay(S.ps[0],80);render()','Не хватает денег','Вернуться к долгу'],
 'сделка':['S.turn=0;S.phase="roll";S.trades=0;S.own={9:{o:1,br:0}};S.trq={from:0,to:1,T:{a:[9],b:[],ma:0,mb:100}};tradeAsk(S.ps[0],S.ps[1],S.trq.T);render()','Предложение для','Вернуться к сделке'],
 'решение владельца':['S.turn=0;S.own={9:{o:1,br:0}};S.phase="offer";S.offer=9;S.tk=180;render();askOwner()','Предложение для','Вернуться к предложению'],
 'перелёт':['S.turn=0;S.ps[0].pos=24;S.phase="tele";S.tele=teleRandom(S.ps[0]);render()','Куда летим','']};
const RESET='S.au=null;S.debts=[];delete S.trq;delete S.phase0;S.phase="roll";S.again=false;S.offer=null;document.getElementById("modal").hidden=true;document.getElementById("peek").hidden=true;S.ps.forEach(q=>{q.cash=1500;q.out=false})';
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 for(const size of['1366x768','1920x1080','390x844','360x640','844x390']){const[w,h]=size.split('x').map(Number),phone=w<900;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone}),p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(size+' '+e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
  await p.goto(srv.url);await p.selectOption('#ty1','h');await p.selectOption('#ty3','b').catch(()=>{});await p.click('#go');await p.waitForTimeout(500);
  for(const[name,[code,title,back]]of Object.entries(WIN)){
   await T(p,RESET+';render()');await p.waitForTimeout(150);await T(p,code);await p.waitForTimeout(name==='перелёт'?2600:1400);
   if(name==='аукцион')await p.waitForSelector('#auUp,.au-bar');
   let s=await state(p);if(!(s.h||'').startsWith(title)){ok(false,size+' '+name+': окно открылось',s);continue}
   const before=await snap(p);
   await p.mouse.click(2,2);await p.keyboard.press('Escape');s=await state(p);
   ok((s.h||'').startsWith(title),size+' '+name+': клик по фону и Escape не закрывают',s);
   const pt=await outside(p);
   if(pt){await p.mouse.click(pt[0],pt[1]);s=await state(p);const nm=await T(p,`CORNER[cells[${pt[2]}].t]?CORNER[cells[${pt[2]}].t].n:cells[${pt[2]}].n.replace('\\u00ad','')`);
     ok(s.peek===nm&&(s.h||'').startsWith(title),size+' '+name+': нажатие по клетке «'+nm+'» открывает карточку поверх',s);await p.keyboard.press('Escape');s=await state(p);
     ok(!s.peek&&(s.h||'').startsWith(title),size+' '+name+': после карточки окно на месте',s)}
   else console.log('     '+size+' '+name+': окно закрывает всё поле, клетки под ним не нажать');
   /* поворот экрана */
   await p.setViewportSize({width:h,height:w});await p.waitForTimeout(400);await p.setViewportSize({width:w,height:h});await p.waitForTimeout(500);s=await state(p);
   ok((s.h||'').startsWith(title),size+' '+name+': переживает поворот экрана',s);
   if(name!=='аукцион')ok(await snap(p)===before,size+' '+name+': состояние партии не изменилось',[before,await snap(p)]);
   /* если окно всё-таки пропало, его возвращает кнопка */
   if(back){await p.evaluate(()=>{document.getElementById('modal').hidden=true});await T(p,'render()');s=await state(p);ok(s.back[0]===back,size+' '+name+': кнопка «'+back+'»',s);
     await p.evaluate(()=>document.querySelector('#acts [data-a=auback]').click());s=await state(p);ok((s.h||'').startsWith(title),size+' '+name+': кнопка возвращает окно',s)}
   if(name==='аукцион'){await p.screenshot({path:`${OUT}/${size}-аукцион.png`});
     for(let k=0;k<80&&await T(p,'S.phase==="auction"');k++){await p.evaluate(()=>{const n=document.querySelector('#auNo');if(n)n.click()});await p.waitForTimeout(250)}
     ok(await T(p,'S.phase!=="auction"&&!S.au'),size+' аукцион доведён до конца')}
  }
  /* информационные окна закрываются как раньше */
  await T(p,RESET+';render();card(3)');await p.keyboard.press('Escape');let s=await state(p);ok(!s.h&&!s.peek,size+': карточка клетки закрывается Escape',s);
  await T(p,'card(3)');await p.mouse.click(2,2);s=await state(p);ok(!s.h,size+': карточка клетки закрывается кликом по фону',s);
  /* все 48 клеток */
  const bad=await p.evaluate(()=>{const out=[];for(let i=0;i<48;i++){window.__t('UI.mobSel=null;document.getElementById("modal").hidden=true');const e=document.getElementById('c'+i)&&document.getElementById('c'+i).offsetWidth?document.getElementById('c'+i):document.querySelector('.tc[data-i="'+i+'"]');e.click();const m=document.getElementById('modal');const okk=innerWidth>=900?!m.hidden:window.__t('UI.mobSel==='+i);if(!okk)out.push(i)}document.getElementById('modal').hidden=true;return out});
  ok(!bad.length,size+': все 48 клеток нажимаются',bad);ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),size+': нет горизонтальной прокрутки');
  ok(await T(p,'new Set(Array.from({length:600},()=>rnd(6))).size===6&&[...Array(600)].every(()=>{const v=rnd(6);return v>=1&&v<=6})'),size+': кубик даёт 1-6');
  await ctx.close()}
 /* две вкладки */
 const ctx=await b.newContext({viewport:{width:1366,height:768}});const A=await ctx.newPage(),B=await ctx.newPage();for(const q of[A,B]){q.on('pageerror',e=>errs.push(e.message));q.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()))}
 await A.goto(srv.url+'?local');await A.click('#netBtn');await A.fill('#netName','Алиса');await A.selectOption('#netN','3');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
 await B.goto(srv.url+'?local&room='+code);await B.fill('#netName','Борис');await B.click('#netFind');await B.click('[data-seat="1"]');await A.waitForFunction(()=>/Борис/.test(document.getElementById('netSeats').textContent));await A.click('#netStart');await B.waitForFunction(()=>window.__t('!!S'));await A.waitForTimeout(800);
 await T(A,'S.turn=0;S.own={};S.ps[0].cash=1500;S.ps[1].cash=1500;S.ps[2].cash=1500;startAuction(9);netPublish()');await B.bringToFront();await B.waitForSelector('#auUp,.au-bar',{timeout:8000});
 for(const[q,n]of[[A,'ведущий'],[B,'гость']]){await q.bringToFront();await q.waitForTimeout(600);await q.mouse.click(2,2);await q.keyboard.press('Escape');let s=await state(q);ok((s.h||'').startsWith('Аукцион'),'сеть, '+n+': фон и Escape не закрывают аукцион',s);
   const pt=await outside(q);if(pt){await q.mouse.click(pt[0],pt[1]);s=await state(q);ok(!!s.peek&&(s.h||'').startsWith('Аукцион'),'сеть, '+n+': карточка поверх аукциона',s);await q.keyboard.press('Escape')}
   await q.evaluate(()=>{document.getElementById('modal').hidden=true});await T(q,'netModal()');s=await state(q);ok((s.h||'').startsWith('Аукцион'),'сеть, '+n+': скрытое окно рисуется заново при том же ключе',s);
   await q.evaluate(()=>{document.getElementById('mbody').innerHTML='<h2>чужое</h2>'});await T(q,'netModal()');s=await state(q);ok((s.h||'').startsWith('Аукцион'),'сеть, '+n+': затёртое окно рисуется заново',s);
   await q.evaluate(()=>{document.getElementById('modal').hidden=true});await T(q,'render()');await q.waitForTimeout(100);s=await state(q);await q.evaluate(()=>{const e=document.querySelector('#acts [data-a=auback]');e&&e.click()});s=await state(q);ok((s.h||'').startsWith('Аукцион'),'сеть, '+n+': окно возвращается',s)}
 for(let k=0;k<80&&await T(A,'S.phase==="auction"');k++){for(const q of[A,B]){await q.bringToFront();await q.evaluate(()=>{const n=document.querySelector('#auNo:not([disabled])');if(n)n.click()});await q.waitForTimeout(300)}}
 await B.waitForTimeout(1200);ok(await T(A,'S.phase!=="auction"')&&await T(B,'S.phase!=="auction"'),'сеть: торги доведены до конца у обоих');
 ok(!errs.length,'ошибок в консоли: '+errs.length,errs.slice(0,6));console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
