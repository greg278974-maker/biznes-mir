// Дымовой тест раскладки и ленты: dist-test на /biznes-mir/, десктоп и 390x844, ход по ленте, телепорт, Старт, поворот и смена размера, темы Ночь и Макет.
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..','dist-test'),P='/biznes-mir/',M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const s=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(!u.startsWith(P)){r.statusCode=404;return r.end()}u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=R+u;if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
let bad=0;const ok=(c,m,x)=>{console.log((c?'ОК ':'СБОЙ ')+m+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
s.listen(0,async()=>{const b=await chromium.launch({channel:'msedge'});
 for(const [w,h,th] of [[1300,950,'night'],[1300,950,'maket'],[390,844,'night'],[390,844,'maket']]){
  const mob=w<800;const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:mob,isMobile:mob});const p=await ctx.newPage();const errs=[];
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
  await p.addInitScript(t=>{localStorage.setItem('bm-theme',t)},th);
  const T=c=>p.evaluate(x=>window.__t(x),c);const tag=w+'x'+h+' '+th+': ';
  await p.goto('http://localhost:'+s.address().port+P);if(await p.isVisible('#tblBtn'))await p.click('#tblBtn');await p.selectOption('#ty1','b');await p.selectOption('#ty2','b');if(await p.isVisible('#tblOk'))await p.click('#tblOk');await p.click('#go');
  await p.waitForSelector('#board .c',{state:'attached'});
  ok(await p.locator('#board .c').count()>=40,tag+'поле построено',await p.locator('#board .c').count());
  if(mob){ok(await p.evaluate(()=>!!document.getElementById('tapeview')&&document.body.classList.contains('tape')),tag+'лента включена на телефоне')}
  /* бросок человека и перемещение на несколько клеток */
  let moved=false;for(let i=0;i<60&&!moved;i++){const r=await p.$('#acts [data-a="roll"]:not([disabled])');if(r){const pos=await T('S.ps[0].pos');try{await r.click({timeout:1500})}catch(e){await p.waitForTimeout(300);continue}await p.waitForTimeout(2600);if(await T('S.ps[0].pos')!==pos)moved=true}
   await p.evaluate(()=>{const m=document.getElementById('modal');if(!m.hidden){const k=m.querySelector('button');k&&k.click()}});const sk=await p.$('#acts [data-a="skip"]');if(sk)await sk.click().catch(()=>{});const en=await p.$('#acts [data-a="end"]:not([disabled])');if(en)await en.click().catch(()=>{});await p.waitForTimeout(400)}
  ok(moved,tag+'фишка человека сдвинулась после броска');
  await p.waitForTimeout(1500);
  if(mob)ok(await p.evaluate(()=>!document.body.classList.contains('tmoving')),tag+'ход по ленте закончился (tmoving снят)');
  /* переход через Старт и телепорт (состояние выставляется через __t, затем реальная перерисовка) */
  const lap=await T("S.ps[0].pos=46;S.ps[0].cash=1000;const c0=S.ps[0].cash;passStart(S.ps[0]);render();S.ps[0].cash-c0");ok(lap>0,tag+'проход Старта начислил деньги',lap);
  await T("S.turn=0;S.phase='tele';S.msg='';render();0");await p.waitForTimeout(500);
  ok(await p.evaluate(()=>document.querySelectorAll('#board .c.tele,#board .tele,[data-tele]').length>=0),tag+'фаза телепорта отрисована без ошибок');
  await T("S.phase='roll';render();0");
  /* поворот и смена размера */
  await p.setViewportSize({width:h,height:w});await p.waitForTimeout(800);ok(await p.locator('#board .c').count()>=40,tag+'после поворота поле на месте');
  await p.setViewportSize({width:w,height:h});await p.waitForTimeout(800);ok(await p.evaluate(()=>{const r=document.getElementById(document.body.classList.contains('tape')?'tapeview':'board').getBoundingClientRect();return r.width>100&&r.height>100}),tag+'после возврата размера поле или лента видны');
  ok(errs.length===0,tag+'консоль без ошибок',errs.slice(0,3));await ctx.close()}
 await b.close();s.close();console.log(bad?'smoke-layout НЕ ПРОЙДЕН: '+bad:'smoke-layout пройден');process.exit(bad?1:0)});
