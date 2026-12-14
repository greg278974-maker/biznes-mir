// Этап 1: фишки, выбор фишки, кубики (200 бросков), 404 на спрайты, онлайн из двух вкладок
const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots/design';let fails=0;
const ok=(c,t,x)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||x===undefined?'':' -> '+JSON.stringify(x)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
/* какая грань кубика смотрит на игрока, по матрице из DOM */
const front=p=>p.evaluate(()=>[0,1].map(k=>{const c=document.querySelector('#d'+k+' .cube'),m=new DOMMatrix(getComputedStyle(c).transform);const N={1:[0,0,1],6:[0,0,-1],2:[1,0,0],5:[-1,0,0],3:[0,-1,0],4:[0,1,0]};let best=0,z=-9;for(const[v,n]of Object.entries(N)){const q=m.m13*n[0]+m.m23*n[1]+m.m33*n[2];if(q>z){z=q;best=+v}}return best}));
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 const open=async(size,extra,block)=>{const[w,h]=size.split('x').map(Number),phone=w<900;const ctx=await b.newContext(Object.assign({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone},extra)),p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(size+' '+e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
  if(block)await p.route(u=>/[.](webp|png|jpe?g|svg)$/.test(u.pathname),r=>r.fulfill({status:404}));await p.goto(srv.url);return p};
 const start=async p=>{await p.selectOption('#ty1','h');await p.selectOption('#ty3','b').catch(()=>{});await p.click('#go');await p.waitForTimeout(600)};
 /* кубики: 200 бросков */
 let p=await open('1366x768');await p.evaluate(()=>{for(const s of document.querySelectorAll('[data-opt]'))if(s.dataset.opt==='dice'){s.value='s';s.dispatchEvent(new Event('change',{bubbles:true}))}});await start(p);
 ok(await p.evaluate(()=>document.body.classList.contains('tex')&&getComputedStyle(document.querySelector('.cube .f3')).backgroundImage.includes('d3.webp')),'грани кубика с текстурами d1..d6');
 const sum=await T(p,'(()=>{const r=[];return r.length})()');
 let bad=[],n=0;
 /* 20 настоящих бросков с анимацией, затем 180 без ожидания анимации */
 for(let k=0;k<20;k++){const a=1+k%6,b2=1+(k*5+2)%6;await T(p,`S.dice=[${a},${b2}];new Promise(r=>throwDice(false,${a},${b2},r))`);await p.waitForTimeout(80);const f=await front(p);if(f[0]!==a||f[1]!==b2)bad.push([a,b2,f]);n++}
 for(let k=0;k<180;k++){const r=await p.evaluate(()=>window.__t(`(()=>{const a=rnd(6),b=rnd(6);const c=[0,1].map(i=>document.querySelector('#d'+i+' .cube'));S.dice=[a,b];setDie(0,a,[2,3]);setDie(1,b,[3,2]);c.forEach(e=>{e.style.transition='none';void e.offsetWidth});return[a,b]})()`));const f=await front(p);await p.evaluate(()=>document.querySelectorAll('.cube').forEach(e=>e.style.transition=''));if(f[0]!==r[0]||f[1]!==r[1])bad.push([r,f]);n++}
 ok(!bad.length,n+' бросков: грань на экране равна значению игры',bad.slice(0,5));
 await p.click('.turn [data-a="roll"]');await p.waitForTimeout(250);await p.screenshot({path:OUT+'/st1-1366x768-бросок.png'});await p.waitForTimeout(900);
 const st=await T(p,'S.dice'),f=await front(p);ok(f[0]===st[0]&&f[1]===st[1],'настоящий ход: грани '+f+' равны S.dice '+st);
 /* фишки */
 ok(await p.evaluate(()=>document.querySelectorAll('.fxl>.tk img').length===4&&document.querySelectorAll('#players .pth .avw img').length===4),'на поле 4 спрайта фишек, в панели 4 миниатюры');
 ok(await T(p,'new Set(S.ps.map(q=>q.token)).size===4'),'фишки у игроков не повторяются');
 await T(p,'S.turn=0;S.phase="roll";S.debts=[];S.own={};S.ps.forEach((q,k)=>{q.pos=[3,3,3,3][k]});render()');await p.waitForTimeout(300);await p.screenshot({path:OUT+'/st1-1366x768-четыре-на-клетке.png'});
 await T(p,'S.ps[0].pos=0;S.ps[1].pos=14;S.ps[2].pos=30;S.ps[3].pos=40;render()');await p.waitForTimeout(300);await p.screenshot({path:OUT+'/st1-1366x768-фишки.png'});
 await p.context().close();
 /* выбор фишки */
 for(const size of['390x844','844x390']){p=await open(size);await p.click('#tk0');await p.click('[data-kind="p"]');await p.screenshot({path:`${OUT}/st1-${size}-выбор.png`});await p.click('[data-skin="p3"]');
  await p.selectOption('#ty1','h');await p.click('#tk1');await p.click('[data-kind="p"]');ok(await p.isDisabled('[data-skin="p3"]'),size+': занятую фишку второй игрок взять не может');await p.click('[data-skin="p5"]');await p.click('#go');await p.waitForTimeout(700);
  ok(await T(p,'S.ps[0].token==="p3"&&S.ps[1].token==="p5"&&S.ps.every(q=>/^[tp][1-8]$/.test(q.token))'),size+': выбранные фишки в состоянии, ботам выданы свободные');
  ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('bm-cos')).slots[0]==='p3'),size+': выбор запомнен');await p.screenshot({path:`${OUT}/st1-${size}-поле.png`});
  /* старое сохранение без token */
  ok(await T(p,'S.ps.forEach(q=>delete q.token);render();S.ps.map(tokenOf).every((t,k)=>t==="t"+(k+1))'),size+': без поля token фишки по порядку');await p.context().close()}
 /* картинки не загружаются */
 for(const size of['1366x768','390x844']){p=await open(size,{},'**/assets/**');await start(p);await p.waitForTimeout(500);
  ok(await p.evaluate(()=>!document.body.classList.contains('tex')&&document.querySelectorAll('.tk img,.pth img').length===0&&(document.querySelectorAll('.fxl>.tk i,.ttok .tk i').length>0)&&document.querySelectorAll('.cube .f1 span.on').length>0),size+': без картинок кружки и кубики с точками');
  await T(p,'S.turn=0;S.phase="roll";S.debts=[];render()');await p.click('.turn [data-a="roll"]');await p.waitForTimeout(2000);ok(await T(p,'S.phase!=="roll"||S.again'),size+': ход без картинок проходит');await p.screenshot({path:`${OUT}/st1-${size}-без-картинок.png`});await p.context().close()}
 /* онлайн: хост и гость */
 const ctx=await b.newContext({viewport:{width:1366,height:768}});const A=await ctx.newPage(),B=await ctx.newPage();for(const q of[A,B]){q.on('pageerror',e=>errs.push(e.message));q.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()))}
 await A.goto(srv.url+'?local');await A.click('#netBtn');await A.fill('#netName','Алиса');await A.click('#netTk');await A.click('[data-face="5"]');await A.selectOption('#netN','3');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
 await B.goto(srv.url+'?local&room='+code);await B.fill('#netName','Борис');await B.click('#netTk');await B.click('[data-face="8"]');await B.click('#netFind');await B.click('[data-seat="1"]');
 await A.waitForFunction(()=>/Борис/.test(document.getElementById('netSeats').textContent));await A.click('#netStart');await B.waitForFunction(()=>window.__t('!!S'));await A.waitForTimeout(800);
 const toks=p=>T(p,'JSON.stringify(S.ps.map(q=>q.token))');const a=await toks(A),c=await toks(B);ok(a===c&&await T(B,'S.ps[1].avatar===8'),'онлайн: фишки у хоста и гостя совпадают '+a,c);
 await A.bringToFront();await A.evaluate(()=>document.querySelector('.turn [data-a="roll"]').click());await A.waitForTimeout(2500);await B.bringToFront();await B.waitForTimeout(1500);
 ok(JSON.stringify(await front(A))===JSON.stringify(await front(B))&&await T(A,'JSON.stringify(S.dice)')===await T(B,'JSON.stringify(S.dice)'),'онлайн: кубики совпадают',[await front(A),await front(B)]);
 ok(await T(A,'S.ps[0].pos')===await T(B,'S.ps[0].pos'),'онлайн: позиция фишки совпадает');
 await B.screenshot({path:OUT+'/st1-онлайн-гость.png'});
 ok(!errs.length,'ошибок в консоли: '+errs.length,errs.slice(0,6));console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
