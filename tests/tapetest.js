const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots';let fails=0;
const ok=(c,t,extra)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||extra===undefined?'':' -> '+JSON.stringify(extra)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
const wait=(p,ms)=>p.waitForTimeout(ms);
/* какая клетка стоит по центру ленты */
const centre=p=>p.evaluate(()=>{const t=document.getElementById('tape').getBoundingClientRect(),x=t.left+t.width/2;let best=null,d=1e9;for(const el of document.querySelectorAll('.tc')){const r=el.getBoundingClientRect(),q=Math.abs(r.left+r.width/2-x);if(q<d){d=q;best=el}}return{i:+best.dataset.i,off:Math.round(d),sel:best.classList.contains('sel')}});
const layout=p=>p.evaluate(()=>{const R=e=>e.getBoundingClientRect(),q=s=>document.querySelector(s),dock=R(q('.turn.dock')),nav=R(q('#mnav'));
 const btns=[...document.querySelectorAll('.turn.dock button,#vsw button,#mnav button')].filter(b=>b.getClientRects().length);
 const small=btns.filter(b=>R(b).height<44).map(b=>b.textContent+':'+Math.round(R(b).height));
 const hidden=btns.filter(b=>{const r=R(b),at=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return!(at===b||b.contains(at))}).map(b=>b.textContent);
 return{hs:document.documentElement.scrollWidth>innerWidth,mini:Math.round(R(q('#mini')).height),tapeUnder:Math.round(dock.top-R(q('#tape')).bottom),dockNav:Math.round(nav.top-dock.bottom),small,hidden,
  log:R(q('#mlog')).bottom<=dock.top+1,psum:R(q('#psum')).bottom<=dock.top+1,card:Math.round(R(q('#ccard')).height),cardScroll:q('#ccard').scrollHeight-q('#ccard').clientHeight,dockScroll:q('.turn.dock').scrollHeight-q('.turn.dock').clientHeight}});
async function check(p,name,phase){const pos=await T(p,'cur().pos'),c=await centre(p);
 ok(c.i===pos&&c.off<=2&&c.sel,`${name} ${phase}: лента по центру на клетке ${pos}`,c);
 const L=await layout(p);
 ok(!L.hs,`${name} ${phase}: нет горизонтальной прокрутки`);
 ok(L.mini<=110&&L.tapeUnder>=0&&L.dockNav>=-1&&!L.small.length&&!L.hidden.length&&L.dockScroll<=1,`${name} ${phase}: ничего не перекрыто, кнопки от 44 px`,L);
 console.log(`     миникарта ${L.mini}, карточка ${L.card}, лог на экране: ${L.log}, игроки на экране: ${L.psum}`);
 await p.screenshot({path:`${OUT}/tape-${name}-${phase}.png`})}
async function newGame(p){await p.selectOption('#ty1','h');await p.fill('#nm0','Григорий');await p.fill('#nm1','Анна');await p.click('#go');await wait(p,300)}
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 const open=async(ctx,url)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));await p.goto(url);return p};
 const phone=(w,h,extra)=>b.newContext(Object.assign({viewport:{width:w,height:h},isMobile:true,hasTouch:true,deviceScaleFactor:2},extra));
 for(const[w,h]of[[390,844],[360,640]]){const name=w+'x'+h,ctx=await phone(w,h),p=await open(ctx,srv.url);await newGame(p);
  ok(await p.evaluate(()=>document.body.classList.contains('tape')&&!document.querySelector('.board').getClientRects().length),name+': по умолчанию лента, квадратное поле скрыто');
  await T(p,'S.turn=0;S.phase="roll";S.ps[0].pos=0;UI.mobSel=null;render()');await wait(p,1700);await check(p,name,'бросок');
  /* бросок: лента едет с замедлением */
  await T(p,'window.__r=Math.random;let k=0;Math.random=()=>[0.4,0.7][k++%2];');
  await p.click('.turn [data-a="roll"]');const t0=Date.now();const xs=[];
  while(Date.now()-t0<2600){xs.push(await p.evaluate(()=>[performance.now(),new DOMMatrix(getComputedStyle(document.getElementById('ttrack')).transform).m41,document.body.classList.contains('tmoving')]));await wait(p,60)}
  await T(p,'Math.random=window.__r');
  const mv=xs.filter(x=>x[2]),dur=mv.length?mv[mv.length-1][0]-mv[0][0]:0,steps=mv.slice(1).map((x,i)=>Math.abs(x[1]-mv[i][1])).filter(v=>v>0);
  ok(dur>=700&&dur<=1500&&steps.length>5&&steps[0]>steps[steps.length-1]*3,`${name} бросок: прокрутка ${Math.round(dur)} мс, замедляется (${Math.round(steps[0])} -> ${Math.round(steps[steps.length-1])} px за кадр)`);
  ok((await centre(p)).i===await T(p,'cur().pos'),name+' бросок: остановилась на целевой клетке '+await T(p,'cur().pos'));
  /* покупка */
  await p.evaluate(()=>{const m=document.getElementById('modal');m.hidden=true;m.dataset.kind=''});
  await T(p,'S.turn=0;S.own={};S.debts=[];S.ps[0].pos=9;S.dice=[1,1];S.again=false;land(S.ps[0]);render()');await wait(p,150);
  ok(await p.evaluate(()=>getComputedStyle(document.getElementById('ccard')).opacity==='0'),name+' покупка: пока лента едет, карточка спрятана');await wait(p,1700);
  await check(p,name,'покупка');
  const pr=await p.evaluate(()=>{const m=s=>(s.match(/\$[\d\s]+\d/)||[''])[0].replace(/\s/g,'');const card=[...document.querySelectorAll('#ccard .g span')].find(s=>s.textContent.startsWith('Цена'));
   return{card:m(card.textContent),btn:m(document.querySelector('.turn [data-a="buy"]').textContent),tile:m(document.querySelector('.tc.sel .tpz').textContent),inside:!!document.querySelector('.turn.dock #ccard'),n:document.querySelectorAll('[data-a="buy"]').length}});
  ok(pr.card===pr.btn&&pr.tile===pr.btn&&pr.inside&&pr.n===1,`${name} покупка: цена в карточке, в ленте и на кнопке одна (${pr.btn}), кнопка одна и та же`,pr);
  /* аукцион */
  await p.click('.turn [data-a="skip"]');await wait(p,500);
  ok(await p.evaluate(()=>!document.getElementById('modal').hidden&&!!document.querySelector('#modal #auNo')),name+' аукцион: открылось окно торгов');
  await p.screenshot({path:`${OUT}/tape-${name}-аукцион.png`});
  for(let k=0;k<40;k++){if(await T(p,'S.phase!=="auction"&&document.getElementById("modal").hidden'))break;await p.evaluate(()=>{const x=document.querySelector('#modal:not([hidden]) #auNo');if(x&&!x.disabled)x.click()});await wait(p,500)}await wait(p,600);await check(p,name,'после-аукциона');
  /* сделка: смотрим чужую клетку через миникарту */
  await T(p,'S.turn=0;S.phase="end";S.own={31:{o:1,br:0}};UI.mobSel=null;render()');await wait(p,1600);
  const posBefore=await T(p,'JSON.stringify([S.ps.map(q=>q.pos),S.phase])');
  await p.click('#mini [data-m="31"]',{force:true});await wait(p,1600);
  const v=await centre(p);ok(v.i===31&&v.off<=2,name+' сделка: нажатие на миникарту перематывает ленту на клетку 31',v);
  ok(await T(p,'JSON.stringify([S.ps.map(q=>q.pos),S.phase])')===posBefore,name+' сделка: это только просмотр, ход не сделан');
  ok(await p.isVisible('#ccard [data-act="trade"]')&&await p.isVisible('#ccard [data-act="back"]'),name+' сделка: в карточке есть «Предложить сделку» и возврат');
  const L=await layout(p);ok(!L.small.length&&!L.hidden.length&&!L.hs&&L.tapeUnder>=0,name+' сделка: ничего не перекрыто',L);
  await p.screenshot({path:`${OUT}/tape-${name}-сделка.png`});
  await p.click('#ccard [data-act="trade"]');ok(await p.isVisible('#trGo'),name+' сделка: открылось окно сделки');await p.click('#trX');
  await p.click('#ccard [data-act="back"]');await wait(p,1600);ok((await centre(p)).i===await T(p,'cur().pos'),name+' сделка: возврат к своей клетке');
  /* нажатие на клетку ленты */
  const nb=await T(p,'(cur().pos+1)%48');await p.locator(`.tc[data-i="${nb}"]:visible`).nth(1).click();await wait(p,1600);ok((await centre(p)).i===nb,name+': нажатие на соседнюю клетку ленты показывает её');
  /* Мальдивы */
  await T(p,'UI.mobSel=null;S.turn=0;S.own={};S.ps[0].pos=24;land(S.ps[0]);render()');await wait(p,200);
  ok(await p.evaluate(()=>document.getElementById('modal').hidden),name+' Мальдивы: окно не лезет поверх движущейся ленты');await wait(p,1800);
  ok(await p.isVisible('#tpStay'),name+' Мальдивы: после остановки открылся выбор клетки');await p.screenshot({path:`${OUT}/tape-${name}-Мальдивы-выбор.png`});
  await p.click('#tpField');await wait(p,200);await check(p,name,'Мальдивы');
  const tg=await T(p,'teleTargets(cur())');await p.click(`#mini [data-m="${tg[6]}"]`,{force:true});await wait(p,300);
  ok(await T(p,'cur().pos===24&&S.phase==="tele"'),name+' Мальдивы: миникарта и тут только смотрит, без перелёта');
  await T(p,'UI.mobSel=null;render()');await p.click('.turn [data-a="telewin"]');await p.click(`#modal [data-tp="${tg[6]}"]`);await wait(p,1800);
  await p.evaluate(()=>{const m=document.getElementById('modal');m.hidden=true});
  ok((await centre(p)).i===await T(p,'cur().pos'),name+' Мальдивы: после перелёта лента на новой клетке');
  /* кратчайший путь */
  await T(p,'S.turn=0;S.phase="end";S.ps[0].pos=2;UI.mobSel=null;render()');await wait(p,1600);
  const x0=await p.evaluate(()=>new DOMMatrix(getComputedStyle(document.getElementById('ttrack')).transform).m41);
  await T(p,'S.ps[0].pos=46;render()');await wait(p,1700);
  const x1=await p.evaluate(()=>new DOMMatrix(getComputedStyle(document.getElementById('ttrack')).transform).m41);
  ok((x1-x0+48*104*3)%(48*104)===4*104,name+': с клетки 2 на 46 лента идёт назад на 4, а не вперёд на 44',(x1-x0)/104);
  /* особые клетки */
  for(const[pos,label]of[[2,'новости'],[4,'налог'],[36,'донос'],[12,'проверка']]){await T(p,`S.turn=0;S.phase="end";S.ps[0].cash=3000;S.ps[1].cash=2000;S.ps[0].pos=${pos};S.dice=[1,2];land(S.ps[0]);render()`);await wait(p,1700);
   await p.evaluate(()=>{document.getElementById('modal').hidden=true});if(await T(p,`cur().pos===${pos}`))await check(p,name,label);else console.log('     карточка новости переместила фишку, пропуск')}
  /* поворот */
  await p.setViewportSize({width:h,height:w});await wait(p,600);
  const land=await p.evaluate(()=>({tape:document.body.classList.contains('tape'),board:!!document.querySelector('.board').getClientRects().length,tv:!!document.getElementById('tapeview').getClientRects().length,vsw:!!(document.getElementById('vsw')&&document.getElementById('vsw').getClientRects().length),cc:document.getElementById('ccard').parentElement.className,dice:document.querySelectorAll('#d0').length,dp:document.getElementById('dice').parentElement.className}));
  ok(land.tape&&!land.board&&land.tv&&land.cc==='wrap'&&land.dice===1,name+' поворот: в горизонтали лента вместо поля, карточка в правой колонке',land);
  await p.screenshot({path:`${OUT}/tape-${name}-горизонталь.png`});
  await p.setViewportSize({width:w,height:h});await wait(p,600);
  ok(await p.evaluate(()=>document.body.classList.contains('tape')&&!!document.querySelector('.turn.dock #ccard')&&document.querySelectorAll('#d0').length===1&&document.getElementById('dice').parentElement.id==='tdice'),name+' поворот: обратно в вертикаль снова лента');
  ok((await centre(p)).i===await T(p,'cur().pos'),name+' поворот: лента сразу на нужной клетке');
  /* переключатель */
  await p.click('#vsw [data-view="field"]');await wait(p,500);
  ok(await p.evaluate(()=>!document.body.classList.contains('tape')&&!!document.querySelector('.board').getClientRects().length&&localStorage.getItem('bm-view')==='field'&&!document.querySelector('.turn #ccard')),name+': «Вид: Поле» возвращает квадратное поле');ok(await T(p,'UI.mobSel===null'),name+': переключатель не открывает чужую клетку');
  const vb=await p.evaluate(()=>[...document.querySelectorAll('#vsw button')].map(b=>{const r=b.getBoundingClientRect(),at=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return[Math.round(r.height),at===b]}));
  ok(vb.every(v=>v[0]>=44&&v[1]),name+': переключатель на поле доступен и не меньше 44 px',vb);
  await p.screenshot({path:`${OUT}/tape-${name}-вид-поле.png`});
  await p.reload();await p.click('#resume');await wait(p,500);ok(await p.evaluate(()=>!document.body.classList.contains('tape')),name+': выбор запоминается после перезагрузки');
  await p.click('#vsw [data-view="tape"]');await wait(p,500);ok((await centre(p)).i===await T(p,'cur().pos'),name+': обратно в ленту');
  /* вкладки */
  await p.click('#mnav [data-tab="players"]');ok(await p.evaluate(()=>!document.getElementById('tapeview').getClientRects().length&&!!document.querySelector('.pl-right').getClientRects().length),name+': вкладка «Игроки» без ленты');
  await p.click('#mnav [data-tab="field"]');ok((await centre(p)).i===await T(p,'cur().pos'),name+': вкладка «Поле» снова с лентой');
  /* названия клеток, оба набора */
  for(const real of ['real','parody']){await p.evaluate(()=>localStorage.removeItem('bm-save'));await p.reload();await p.evaluate(v=>{document.getElementById('names').value=v},real);await newGame(p);await wait(p,300);
   const bad=await p.evaluate(()=>[...document.querySelectorAll('#ttrack .tc')].slice(48,96).filter(el=>{const b=el.querySelector('b');return b.scrollWidth>b.clientWidth+1||el.scrollHeight>el.clientHeight+1||b.getBoundingClientRect().height>2*parseFloat(getComputedStyle(b).fontSize)*1.15+2}).map(el=>el.querySelector('b').textContent));
   ok(!bad.length,`${name}: названия (${real}) целиком, не длиннее двух строк`,bad)}
  await ctx.close()}
 /* без анимации */
 {const ctx=await phone(390,844,{reducedMotion:'reduce'}),p=await open(ctx,srv.url);await newGame(p);
  await T(p,'S.turn=0;S.phase="end";S.ps[0].pos=17;render()');await wait(p,60);
  ok((await centre(p)).i===17&&await p.evaluate(()=>!document.body.classList.contains('tmoving')),'меньше движения: переход сразу, без прокрутки');await ctx.close()}
 /* портрет 650 px: тоже лента; компьютер и планшет: поле */
 for(const[w,h,want]of[[650,1000,true],[820,1180,false],[1300,950,false]]){const ctx=await b.newContext({viewport:{width:w,height:h}}),p=await open(ctx,srv.url);await newGame(p);
  const r=await p.evaluate(()=>({tape:document.body.classList.contains('tape'),tv:!!document.getElementById('tapeview').getClientRects().length,vsw:!!(document.getElementById('vsw')&&document.getElementById('vsw').getClientRects().length),board:!!document.querySelector('.board').getClientRects().length,hs:document.documentElement.scrollWidth>innerWidth}));
  ok(r.tape===want&&r.tv===want&&r.board!==want&&!r.hs&&(want||!r.vsw),`${w}x${h}: ${want?'лента':'обычное поле'}`,r);await p.screenshot({path:`${OUT}/tape-${w}x${h}.png`});await ctx.close()}
 /* боты и новая партия */
 {const ctx=await phone(390,844),p=await open(ctx,srv.url);await p.selectOption('#ty0','h');for(const k of[1,2,3])await p.selectOption('#ty'+k,'b').catch(()=>{});await p.click('#go');
  let seen=0,miss=[];for(let k=0;k<60&&seen<8;k++){await wait(p,350);
   const s=await T(p,'!!S&&!S.over&&cur().bot&&!UI.rolling&&!document.body.classList.contains("tmoving")&&document.getElementById("modal").hidden?cur().pos:-1');
   if(s>=0){const c=await centre(p);if(await T(p,`cur().pos===${s}&&!document.body.classList.contains("tmoving")`)){seen++;if(c.i!==s)miss.push([s,c.i])}}
   const m=await p.$('#modal:not([hidden]) button:not([disabled])');if(m){const id=await p.evaluate(()=>{const x=document.querySelector('#modal #auNo,#modal #offNo,#modal #taNo,#modal #tpStay');if(x){x.click();return x.id}return null})}
   const h=await p.$('.turn [data-a="roll"]:not([disabled]),.turn [data-a="skip"],.turn [data-a="notake"],.turn [data-a="stay"],.turn [data-a="end"],.turn [data-aud]');if(h&&await T(p,'!cur().bot'))await h.click().catch(()=>{})}
  ok(seen>=5&&!miss.length,`ходы ботов: лента на клетке того, кто ходит (${seen} проверок)`,miss);
  await T(p,'over()');await wait(p,300);await p.click('#again');await p.click('#go');await wait(p,600);
  ok(await p.evaluate(()=>document.querySelectorAll('#d0').length===1&&document.querySelectorAll('#ccard').length===1&&document.querySelectorAll('.turn').length===1&&!!document.querySelector('.turn.dock #ccard')),'новая партия после конца: без дублей элементов');
  {const cc=await centre(p);ok(cc.i===0,'новая партия: лента на Старте',cc)};await ctx.close()}
 /* две вкладки по сети */
 {const ctx=await phone(390,844),A=await open(ctx,srv.url+'?local');await A.click('#netBtn');await A.fill('#netName','Хост');await A.selectOption('#netN','2');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
  const B=await open(ctx,srv.url+'?room='+code+'&local');await B.waitForSelector('#netFind');await B.fill('#netName','Гость');await B.click('#netFind');await B.waitForSelector('button[data-seat]');
  await B.click('button[data-seat]');await wait(B,800);await A.click('#netStart');await B.waitForFunction(()=>{try{return!!window.__t('S')}catch(e){return false}});await wait(A,1500);
  const same=async label=>{await wait(A,3200);const a=await centre(A);await B.bringToFront();await wait(B,1800);const b2=await centre(B);await A.bringToFront();const _x=0,pos=await T(A,'cur().pos');ok(a.i===b2.i&&a.i===pos&&b2.off<=2,`сеть, ${label}: у гостя та же клетка, что у хоста (${a.i})`,{a,b:b2,pos})};
  await A.bringToFront();await same('старт');
  await T(A,'S.turn=0;S.phase="roll";render()');await wait(A,600);await A.click('.turn [data-a="roll"]');await wait(A,600);await same('бросок хоста');
  await T(A,'S.turn=1;S.phase="roll";S.debts=[];render()');await A.evaluate(()=>{document.getElementById('modal').hidden=true});await wait(A,900);
  await B.click('.turn [data-a="roll"]');await wait(A,600);await same('бросок гостя');
  /* несколько снимков подряд: анимации не копятся */
  await T(A,'S.turn=0;S.phase="end";render()');await wait(A,400);
  for(const q of[5,14,30,41]){await T(A,`S.ps[0].pos=${q};render()`);await wait(A,130)}
  await B.bringToFront();await wait(B,2600);const g=await centre(B);ok(g.i===41&&g.off<=2&&await B.evaluate(()=>!document.body.classList.contains('tmoving')),'сеть: четыре снимка подряд, гость сразу доехал до последней клетки',g);
  await B.screenshot({path:`${OUT}/tape-сеть-гость.png`});await A.screenshot({path:`${OUT}/tape-сеть-хост.png`});await ctx.close()}
 ok(errs.length===0,'ошибок в консоли: '+errs.length,errs.slice(0,6));
 console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
