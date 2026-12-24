// Новые картинки (широкий экран): рамки по стадиям, аватары и фигурки, эмблемы, старые сохранения. node design-img.js [1|2|3|4]
const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots/img';require('fs').mkdirSync(OUT,{recursive:true});let fails=0;const UPTO=+process.argv[2]||4;
const ok=(c,t,x)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||x===undefined?'':' -> '+JSON.stringify(x)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
const fame=total=>JSON.stringify({'игрок':{name:'Игрок',total,wins:1,games:3}});
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 const open=async(size,total,block)=>{const[w,h]=size.split('x').map(Number),phone=w<900;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone}),p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(size+' '+e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
  await p.addInitScript(f=>{if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('bm-fame',f)}},fame(total||0));if(block)await p.route(block,r=>r.fulfill({status:404}));await p.goto(srv.url);return p};
 const four=async p=>{await p.selectOption('#ty1','h');await p.fill('#nm1','Вторая');await p.selectOption('#ty3','b');await p.click('#go');await p.waitForTimeout(900)};
 const frame=p=>p.evaluate(()=>{const i=document.querySelector('#me .ava>img');return i?[i.getAttribute('src').replace('assets/frames/',''),i.naturalWidth]:null});
 /* 1. рамка по титулу и стадии */
 for(const[total,want]of[[0,'f1_1'],[1600,'f1_1'],[1700,'f1_2'],[3300,'f1_2'],[3400,'f1_3'],[4999,'f1_3'],[5000,'f2_1'],[9000,'f2_2'],[14000,'f2_3'],[15000,'f3_1'],[39000,'f3_3'],[40000,'f4_1'],[100000,'f5_1'],[700000,'f5_3'],[1000000,'f6_3']]){
  const p=await open('1440x800',total);await p.click('#go');await p.waitForTimeout(700);const f=await frame(p);ok(f&&f[0]===want+'.webp'&&f[1]===512,'накоплено '+total+': рамка '+want,f);
  if(total===39000)await p.screenshot({path:OUT+'/рамка-f3_3.png'});await p.context().close()}
 {const p=await open('1440x800',9000,'**/assets/frames/f2_2.webp');await p.click('#go');await p.waitForTimeout(900);const f=await frame(p);ok(f&&f[0]==='f2.webp','нет файла стадии: старая рамка f2',f);await p.context().close()}
 {const p=await open('390x844',9000);await p.click('#go');await p.waitForTimeout(700);const f=await frame(p);ok(f&&f[0]==='f2.webp','телефон: рамка прежняя',f);await p.context().close()}
 if(UPTO>=2){
  /* 2. партия на четверых: аватары в рамках, фигурки на поле */
  for(const size of['1440x800','1920x1080']){const p=await open(size,9000);await p.click('#tk0');await p.waitForTimeout(900);
   ok(await p.evaluate(()=>document.querySelectorAll('#pickov [data-face]').length===12&&[...document.querySelectorAll('#pickov img')].every(i=>i.complete&&i.naturalWidth>0)),size+': в выборе 12 аватаров с фигурками');
   await p.screenshot({path:`${OUT}/${size}-выбор.png`});await p.click('[data-face="7"]');await p.selectOption('#ty1','h');await p.fill('#nm1','Вторая');await p.click('#tk1');ok(await p.isDisabled('[data-face="7"]'),size+': занятый аватар второму недоступен');await p.click('[data-face="9"]');
   await p.selectOption('#ty3','b');await p.click('#go');await p.waitForTimeout(900);
   const r=await p.evaluate(()=>({st:window.__t('S.ps.map(q=>q.avatar)'),fig:window.__t('S.ps.map(q=>q.id)').map(i=>{const e=document.querySelector('.fxl>.tk[data-p="'+i+'"] img');return e&&e.getAttribute('src').replace('assets/figures/','')+':'+(e.naturalWidth>0)}),
     list:[...document.querySelectorAll('#players .avw>img')].map(e=>e.getAttribute('src').replace('assets/avatars/','')),me:document.querySelector('#me .avw>img').getAttribute('src'),size:Math.round(document.querySelector('#me .ava').getBoundingClientRect().width)}));
   ok(r.st[0]===7&&r.st[1]===9&&new Set(r.st).size===4&&r.st.every(n=>n>=1&&n<=12),size+': выбранные аватары в состоянии, ботам свободные',r.st);
   ok(r.fig.every((f,k)=>f==='g'+r.st[k]+'.webp:true')&&r.list.join()===r.st.map(n=>'a'+n+'.webp').join(),size+': на поле фигурка того же номера, в списке аватары',[r.fig,r.list]);
   ok(r.me==='assets/avatars/a7.webp'&&r.size===120,size+': в правом верхнем блоке аватар 120 px',[r.me,r.size]);await p.screenshot({path:`${OUT}/${size}-партия.png`});
   if(size==='1440x800'){
    /* все 12 аватаров в крупной рамке */
    const bad=[];for(let n=1;n<=12;n++){await T(p,`S.turn=0;S.ps.forEach((q,k)=>q.avatar=k?((${n}+k*3)%12)+1:${n});render()`);await p.waitForTimeout(200);
      const v=await p.evaluate(()=>{const a=document.querySelector('#me .ava'),i=a.querySelector('.avw>img'),A=a.getBoundingClientRect(),w=a.querySelector('.avw').getBoundingClientRect(),I=i.getBoundingClientRect(),f=document.querySelector('.fxl>.tk[data-p="0"] img');return[i.getAttribute('src'),i.naturalWidth,Math.round(A.width),Math.round(I.width-w.width),f.getAttribute('src'),f.naturalWidth>0]});
      if(v[0]!=='assets/avatars/a'+n+'.webp'||v[1]!==512||v[2]!==120||Math.abs(v[3])>1||v[4]!=='assets/figures/g'+n+'.webp'||!v[5])bad.push([n,v]);
      await p.locator('#me').screenshot({path:`${OUT}/аватар-${n}.png`})}
    ok(!bad.length,'все 12 аватаров в блоке 120 px, фигурки совпадают по номеру',bad.slice(0,3));
    await p.click('#me');await p.click('#profTk');const free=await p.evaluate(()=>+document.querySelector('#pickov [data-face]:not([disabled]):not(.on)').dataset.face);await p.click(`[data-face="${free}"]`);await p.waitForTimeout(300);
    ok(await T(p,`viewer().avatar===${free}`)&&await p.evaluate(n=>document.querySelector('.fxl>.tk[data-p="0"] img').getAttribute('src')==='assets/figures/g'+n+'.webp',free),'смена аватара из профиля меняет и фигурку')}
   const miss=await p.evaluate(()=>{const out=[];for(let i=0;i<48;i++){window.__t('S.ps[0].pos='+i+';S.turn=0;render()');const c=document.getElementById('c'+i).getBoundingClientRect(),q=document.querySelector('.fxl>.tk[data-p="0"]').getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2;if(!(x>c.left&&x<c.right&&y>c.top&&y<c.bottom))out.push(i)}return out});
   ok(!miss.length,size+': середина фигурки внутри своей клетки на всех 48',miss);await p.context().close()}
  {const p=await open('1440x800',0,'**/assets/{avatars,figures}/**');await four(p);await p.waitForTimeout(600);ok(await p.evaluate(()=>!!document.querySelector('.fxl>.tk img[data-spr^="tokens/"]')&&!!document.querySelector('#me .avw>img[data-spr^="tokens/"]')),'нет аватаров и фигурок: остаются прежние фишки');await p.context().close()}
  {const p=await open('390x844',0);await four(p);ok(await p.evaluate(()=>!document.querySelector('img[data-spr^="avatars/"],img[data-spr^="figures/"]')),'телефон: фишки прежние');await p.context().close()}
  /* сеть: выбор в лобби виден обоим */
  const ctx=await b.newContext({viewport:{width:1440,height:800}}),A=await ctx.newPage(),B=await ctx.newPage();for(const q of[A,B])q.on('pageerror',e=>errs.push(e.message));
  await A.goto(srv.url+'?local');await A.click('#netBtn');await A.fill('#netName','Greg');await A.click('#netTk');await A.click('[data-face="3"]');await A.selectOption('#netN','4');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
  await B.goto(srv.url+'?local&room='+code);await B.fill('#netName','Алекс');await B.click('#netFind');await B.click('[data-seat="1"]');await B.waitForTimeout(600);await B.click('#netTk');await B.click('[data-face="11"]');await A.waitForTimeout(900);await A.bringToFront();await A.click('#netStart');await B.waitForFunction(()=>window.__t('!!S'));await A.waitForTimeout(900);
  const s=p=>T(p,'JSON.stringify(S.ps.map(q=>q.avatar))');const a=await s(A),c=await s(B),v=JSON.parse(a);ok(a===c&&v[0]===3&&v[1]===11&&new Set(v).size===4,'сеть: выбор из лобби у обоих, у ботов свободные',[a,c]);
  await B.bringToFront();await B.waitForTimeout(400);await B.click('#me');await B.click('#profTk');const f2=await B.evaluate(()=>+document.querySelector('#pickov [data-face]:not([disabled]):not(.on)').dataset.face);await B.click(`[data-face="${f2}"]`);await A.waitForTimeout(1500);ok(await T(A,`S.ps[1].avatar===${f2}`),'сеть: смена аватара гостем дошла до ведущего');await ctx.close()}
 if(UPTO>=3){
  const p=await open('1440x800',16000);await p.click('#go');await p.waitForTimeout(700);await p.click('#me');await p.waitForTimeout(700);
  let e=await p.evaluate(()=>{const i=document.querySelector('#mbody img.emb');return[i&&i.getAttribute('src'),i&&i.naturalWidth,document.getElementById('mbody').innerText]});
  ok(e[0]==='assets/emblems/e3.webp'&&e[1]===512&&/Лига 3 · Торговец/.test(e[2]),'профиль: эмблема e3 рядом с «Лига 3 · Торговец»',e);await p.screenshot({path:OUT+'/профиль-эмблема.png'});
  await T(p,'document.getElementById("modal").hidden=true;S.ps[0].cash=30000;S.own={};endGame()');await p.waitForTimeout(900);
  e=await p.evaluate(()=>[[...document.querySelectorAll('#mbody .tres img.emb')].map(i=>i.getAttribute('src')+':'+i.naturalWidth),document.getElementById('mbody').innerText,[...document.querySelectorAll('.ovg,#mbody')].some(x=>x.scrollHeight>x.clientHeight+1)]);
  ok(e[0][0]==='assets/emblems/e4.webp:512'&&/Лига 4 · Купец/.test(e[1])&&!e[2],'итоги: эмблема новой лиги e4, окно без прокрутки',e);await p.screenshot({path:OUT+'/итоги-эмблема.png'});await p.context().close()}
 if(UPTO>=4){
  const p=await open('1440x800',0);await p.evaluate(()=>localStorage.setItem('bm-cos',JSON.stringify({slots:['p3','t2','t3','t4'],dice:'classic'})));await p.reload();
  ok(await p.evaluate(()=>document.querySelector('#tk0 img').getAttribute('src')==='assets/avatars/a1.webp'),'старая запись выбора без аватаров: берётся аватар по порядку');await four(p);
  await T(p,'S.ps.forEach(q=>{delete q.avatar;delete q.stage;delete q.title;delete q.token});saveGame()');await p.reload();await p.click('#resume');await p.waitForTimeout(900);
  const r=await p.evaluate(()=>({a:[...document.querySelectorAll('#players .avw>img')].map(e=>e.getAttribute('src').replace('assets/avatars/','')),f:[...document.querySelectorAll('.fxl>.tk img')].map(e=>e.getAttribute('src').replace('assets/figures/','')).sort()}));
  ok(r.a.join()==='a1.webp,a2.webp,a3.webp,a4.webp'&&r.f.join()==='g1.webp,g2.webp,g3.webp,g4.webp','старое сохранение без аватаров: по порядку, без повторов',r);
  await T(p,'S.turn=0;S.phase="roll";render()');await p.click('.turn [data-a="roll"]');await p.waitForTimeout(2500);ok(await T(p,'S.ps[0].pos!==0||S.phase!=="roll"'),'партия из старого сохранения продолжается');await p.context().close()}
 ok(!errs.length,'ошибок в консоли: '+errs.length,errs.slice(0,5));console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,700));process.exit(1)});
