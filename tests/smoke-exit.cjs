// Выход из своей партии на главную в разные моменты и возврат в неё. node tests/smoke-exit.cjs (нужен dist-test)
const {chromium}=require('playwright-core');const serve=require('./serve.js');
let bad=0;const ok=(c,t,x)=>{console.log((c?'ОК ':'СБОЙ ')+t+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
(async()=>{const srv=await serve(),b=await chromium.launch({channel:'msedge'});
 await Promise.all([[1300,950,200],[1300,950,1100],[1280,720,2300],[390,844,3700],[390,844,5200]].map(async([w,h,wait])=>{const tag=w+' через '+wait+' мс: ',p=await b.newPage({viewport:{width:w,height:h}}),errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await p.addInitScript(()=>localStorage.setItem('bm-tut','1'));await p.goto(srv.url);await p.waitForSelector('#go');
  const T=c=>p.evaluate(x=>window.__t(x),c);
  await p.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(400);await T('S.turn=1;S.phase="roll";render();botAct()');await p.waitForTimeout(wait);
  await p.click('#homeBtn');await p.click('#askNo');ok(await T('!!S'),tag+'отказ оставляет в партии');
  await p.click('#homeBtn');await p.click('#askYes');await p.waitForFunction(()=>!document.getElementById('setup').hidden,null,{timeout:8000});
  ok(await T('S===null'),tag+'главный экран, партия закрыта');const at=await p.evaluate(()=>localStorage.getItem('bm-save'));
  await p.waitForTimeout(3500);ok(await p.evaluate(a=>localStorage.getItem('bm-save')===a,at),tag+'после выхода партия не идёт дальше');
  const cash=JSON.parse(at).S.ps.map(q=>q.cash);ok(await p.isVisible('#resume'),tag+'кнопка «Продолжить партию» видна');
  await p.click('#resume');ok(JSON.stringify(await T('S.ps.map(q=>q.cash)'))===JSON.stringify(cash),tag+'деньги те же после возврата',cash);
  await T('S.ps.forEach(q=>q.bot=true);botAct()');const n=await T('S.ps.map(q=>q.pos).join()+S.turn');await p.waitForTimeout(3500);ok(await T('S.ps.map(q=>q.pos).join()+S.turn')!==n,tag+'партия идёт дальше');
  ok(!errs.length,tag+'без ошибок',errs);await p.close()}));
 await b.close();srv.close();console.log(bad?'ПРОВАЛ: '+bad:'smoke-exit пройден');process.exit(bad?1:0)})().catch(e=>{console.log(e);process.exit(1)});
