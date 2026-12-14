const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots';let fails=0;
const ok=(c,t,extra)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||extra===undefined?'':' -> '+JSON.stringify(extra)));if(!c)fails++};
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 const watch=p=>{p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()))};
 const t=(p,c)=>p.evaluate(x=>window.__t(x),c);
 const wait=async(p,c,ms=8000)=>{try{await p.waitForFunction(x=>{try{return !!window.__t(x)}catch(e){return false}},c,{timeout:ms,polling:50});return true}catch(e){return false}};
 const shown=(p,s,ms=8000)=>p.waitForSelector(s,{state:'visible',timeout:ms}).then(()=>true,()=>false);
 const list=p=>p.$$eval('#mbody [data-tp]',a=>a.map(e=>+e.dataset.tp));
 const open=p=>p.evaluate(()=>!document.getElementById('modal').hidden);
 /* фишка на Мальдивы настоящим броском: за 7 клеток до них, кубики 3+4 */
 const fly=async(p,who)=>{await t(p,`document.getElementById('modal').hidden=true;S.turn=${who};S.phase='roll';S.again=false;S.dbl=0;S.debts=[];S.ps[${who}].jail=0;S.ps[${who}].pos=17;render();roll(false,3,4);render()`)};

 /* набор: 5000 раз */
 const A=await (await b.newContext({viewport:{width:390,height:844},hasTouch:true})).newPage();watch(A);await A.goto(srv.url);await A.click('#go');await A.waitForTimeout(800);
 const stat=await t(A,`(()=>{const p=S.ps[0];p.pos=24;let bad=0,seen=new Set(),sets=new Set(),minFree=99;const keep=S.own;
   for(let n=0;n<5000;n++){S.own={};const k=n%40;OWN.slice().sort(()=>Math.random()-.5).slice(0,k).forEach(i=>S.own[i]={o:1,br:0});
    const a=teleRandom(p),free=a.filter(i=>cells[i].g&&!S.own[i]).length,all=OWN.filter(i=>!S.own[i]).length;
    if(a.length!==12||new Set(a).size!==12||a.includes(24)||free<Math.min(3,all))bad++;a.forEach(i=>seen.add(i));sets.add(a.join());minFree=Math.min(minFree,free-Math.min(3,all))}
   S.own={};OWN.slice(2).forEach(i=>S.own[i]={o:1,br:0});const two=teleRandom(p).filter(i=>cells[i].g&&!S.own[i]).length;
   p.pos=5;const here=Array.from({length:300},()=>teleRandom(p)).some(a=>a.includes(5)||a.includes(24));S.own=keep;return{bad,seen:seen.size,sets:sets.size,two,here}})()`);
 ok(stat.bad===0,'5000 наборов: всегда 12 разных клеток без Мальдив, не меньше трёх свободных компаний',stat);
 ok(stat.seen===47,'в наборы попадают все 47 клеток поля, кроме Мальдив');ok(stat.sets>4900,'наборы каждый раз новые: '+stat.sets+' разных');
 ok(stat.two===2,'когда свободных компаний всего две, в наборе обе');ok(!stat.here,'текущая клетка не предлагается');

 /* одиночная игра */
 await t(A,"S.own={};S.own[OWN[2]]={o:1,br:2};S.own[OWN[4]]={o:0,br:0};S.own[OWN[6]]={o:2,br:0,m:true};S.ps[0].cash=1500");
 await fly(A,0);ok(await shown(A,'#mbody [data-tp]'),'одиночная: окно открылось само после остановки на Мальдивах');
 const set1=await list(A);ok(set1.length===12&&JSON.stringify(set1)===JSON.stringify(await t(A,'S.tele'))||set1.length===12&&set1.join()===(await t(A,'S.tele.join()')),'в окне 12 кнопок из S.tele: '+set1.join(' '));
 await A.screenshot({path:OUT+'/maldivy-390x844.png'});
 await A.click('#tpField');ok(!await open(A),'«Посмотреть поле» прячет окно');await A.waitForTimeout(3500);ok(!await open(A),'и оно не выскакивает обратно');
 ok((await t(A,"[...document.querySelectorAll('.c.tgt')].map(e=>+e.id.slice(1)).sort((a,b)=>a-b).join()"))===[...set1].sort((a,b)=>a-b).join(),'на поле подсвечены те же клетки');
 await A.click('.turn [data-a="telewin"]');ok(await shown(A,'#mbody [data-tp]')&&(await list(A)).join()===set1.join(),'«Выбрать клетку» открывает тот же набор');
 const target=set1.find(i=>i!==36)||set1[0];await A.click(`#mbody [data-tp="${target}"]`);ok(await wait(A,`S.ps[0].pos===${target}&&S.phase!=='tele'`),'выбор применён: фишка на клетке '+target);
 await fly(A,0);await shown(A,'#tpStay');const set2=await list(A);ok(set2.join()!==set1.join(),'в следующий раз набор другой');
 await A.click('#tpStay');ok(await wait(A,"S.ps[0].pos===24&&S.phase!=='tele'")&&!await open(A),'«Остаться на месте» работает, окно закрылось');
 await fly(A,0);await shown(A,'#mbody [data-tp]');const back=(await list(A)).filter(i=>i<24);
 if(back.length){const cash=await t(A,'S.ps[0].cash');await A.click(`#mbody [data-tp="${back[0]}"]`);await wait(A,"S.phase!=='tele'");ok(await t(A,"S.log.some(x=>/Старт|круг/i.test(x))"),'перелёт назад идёт через Старт: наличные '+cash+' -> '+await t(A,'S.ps[0].cash'))}
 /* клик по полю */
 await fly(A,0);await shown(A,'#tpField');await A.click('#tpField');const off=await t(A,"cells.map(c=>c.i).find(i=>!S.tele.includes(i)&&i!==24&&i%12)");await A.click('#c'+off);ok(await t(A,"S.phase==='tele'"),'клетку не из набора выбрать нельзя');
 const on=await t(A,"S.tele.find(i=>i%12)");await A.click('#c'+on);ok(await wait(A,`S.ps[0].pos===${on}`),'нажатие на подсвеченную клетку поля работает');
 /* карточка «Срочный перелёт» по-старому */
 await t(A,"document.getElementById('modal').hidden=true;S.turn=0;S.ps[0].pos=7;S.phase='roll';S.tele=teleAhead(S.ps[0]);S.phase='tele';render()").catch(()=>{});
 ok(await t(A,"S.tele.join()===[8,9,10,11,12,13,14,15,16,17,18,19].join()"),'карточка «Срочный перелёт»: по-прежнему 12 клеток впереди');
 await A.click('#tpStay');
 /* бот */
 let fromSet=0,stayed=0;for(let k=0;k<12;k++){await t(A,"document.getElementById('modal').hidden=true;S.turn=1;S.again=false;S.debts=[];S.au=null;S.own={};S.ps[1].cash=1500;S.ps[1].pos=24;S.ps[1].jail=0;S.tele=teleRandom(S.ps[1]);S.phase='tele'");
  const tele=await t(A,'S.tele.slice()');const want=await t(A,"S.tele.filter(i=>OWN.includes(i)&&!S.own[i]&&value(i)<=S.ps[1].cash-100).sort((a,b)=>cells[b].cost-cells[a].cost)[0]");
  await t(A,'FX.until=0;botAct()');const pos=await t(A,'S.ps[1].pos');if(want!==undefined&&pos===want&&tele.includes(pos))fromSet++;else if(want===undefined&&pos===24)stayed++;await t(A,"S=Object.assign(S,{phase:'end'})")}
 ok(fromSet+stayed===12,'бот 12 раз из 12 выбрал из набора лучшую свободную компанию по карману (или остался): '+fromSet+'+'+stayed);

 /* окно на телефоне: вертикаль и горизонталь */
 for(const[w,h]of[[390,844],[844,390],[568,320],[360,640]]){const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,deviceScaleFactor:2});const p=await ctx.newPage();watch(p);await p.goto(srv.url);await p.tap('#go');await p.waitForTimeout(700);
  await t(p,"S.own={};S.own[OWN[2]]={o:1,br:5};S.own[OWN[4]]={o:2,br:3};S.own[OWN[6]]={o:0,br:0}");await fly(p,0);await shown(p,'#mbody [data-tp]');await p.waitForTimeout(300);
  const r=await p.evaluate(()=>{const W=innerWidth,H=innerHeight,out=[];const hit=e=>{const q=e.getBoundingClientRect();if(q.left<0||q.right>W+.5||q.top<-.5||q.bottom>H+.5||q.height<43.5)return false;const at=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return e===at||e.contains(at)};
    for(const s of['#tpStay','#tpField'])if(!hit(document.querySelector(s)))out.push(s+' не виден без прокрутки');
    const all=[...document.querySelectorAll('#mbody [data-tp]')];all.forEach((e,k)=>{e.scrollIntoView({block:'center'});if(!hit(e))out.push('кнопка '+k+' недоступна')});
    for(const s of['#tpStay','#tpField'])if(!hit(document.querySelector(s)))out.push(s+' пропал при прокрутке');
    const d=document.querySelector('#mbody');if(d.scrollWidth>d.clientWidth+1)out.push('горизонтальная прокрутка в окне');if(document.documentElement.scrollWidth>W)out.push('прокрутка страницы');d.scrollTop=0;return{out,n:all.length}});
  ok(r.n===12&&!r.out.length,w+'x'+h+': 12 клеток и две кнопки внизу видны и нажимаются',r.out.slice(0,4));await p.screenshot({path:`${OUT}/maldivy-${w}x${h}.png`});
  const i=(await list(p))[11];await p.tap(`#mbody [data-tp="${i}"]`);ok(await wait(p,`S.ps[0].pos===${i}`),w+'x'+h+': касание по последней кнопке перемещает');await ctx.close()}

 /* две вкладки */
 const ctx=await b.newContext({viewport:{width:1300,height:950}});const H=await ctx.newPage();watch(H);await H.goto(srv.url+'?local');
 await H.click('#netBtn');await H.fill('#netName','Алиса');await H.selectOption('#netN','3');await H.click('#netCreate');await H.waitForSelector('#netRoomCode');const code=await H.textContent('#netRoomCode');
 const G=await ctx.newPage();watch(G);await G.setViewportSize({width:390,height:844});await G.goto(srv.url+'?local&room='+code);await G.fill('#netName','Борис');await G.click('#netFind');await G.click('[data-seat="1"]');
 await H.waitForFunction(()=>document.getElementById('netSeats').textContent.includes('Борис'));await H.click('#netStart');ok(await wait(G,"S&&NET.me===1"),'две вкладки: партия началась');await t(H,"S.ps.forEach(p=>p.cards=[])");
 for(const[who,P1,P2,name]of[[1,G,H,'гость'],[0,H,G,'ведущий']]){
  await fly(H,who);ok(await shown(P1,'#mbody [data-tp]'),name+' на Мальдивах: окно у него');await P2.waitForTimeout(500);
  ok(!await P2.$('#modal:not([hidden]) [data-tp]'),'у другого игрока окна нет');
  const a=await t(H,'JSON.stringify(S.tele)'),c=await t(G,'JSON.stringify(S.tele)');ok(a===c&&JSON.parse(a).length===12,'набор одинаковый на обеих вкладках '+a);
  ok((await list(P1)).join()===JSON.parse(a).join(),'в окне тот же набор');
  const i=JSON.parse(a).find(x=>x!==36);await P1.click(`#mbody [data-tp="${i}"]`);ok(await wait(H,`S.ps[${who}].pos===${i}`)&&await wait(G,`S.ps[${who}].pos===${i}`),'выбор клетки '+i+' применён на обеих вкладках');
  await P1.waitForTimeout(500);ok(!await P1.$('#modal:not([hidden]) [data-tp]'),'окно перелёта закрылось')}
 await fly(H,1);await shown(G,'#tpStay');await G.click('#tpStay');ok(await wait(H,"S.ps[1].pos===24&&S.phase!=='tele'"),'гость остался на месте');
 /* подделка: клетка не из набора */
 await fly(H,1);await shown(G,'#tpField');const bad=await t(H,"cells.map(c=>c.i).find(i=>!S.tele.includes(i)&&i!==24)");await t(G,`netSend({t:'tele',i:${bad}})`);await H.waitForTimeout(600);ok(await t(H,"S.phase==='tele'&&S.ps[1].pos===24"),'ведущий отклонил клетку не из набора');
 await G.click('#tpStay');await H.waitForTimeout(500);
 /* бот по сети */
 await t(H,"S.turn=2;S.again=false;S.own={};S.ps[2].pos=24;S.ps[2].cash=1500;S.tele=teleRandom(S.ps[2]);S.phase='tele';render()");const bs=await t(H,'S.tele.slice()');await t(H,'botAct()');
 ok(bs.includes(await t(H,'S.ps[2].pos'))&&await wait(G,`S.ps[2].pos===${await t(H,'S.ps[2].pos')}`),'бот перелетел на клетку из набора, гость это видит');
 ok(!await G.$('#modal:not([hidden]) [data-tp]'),'у гостя при ходе бота окна нет');

 ok(errs.length===0,'ошибок в консоли: '+errs.length,errs.slice(0,6));
 console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,500));process.exit(1)});
