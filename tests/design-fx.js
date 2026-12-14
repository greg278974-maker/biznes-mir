// Анимации: путь фишки, перелёт, эффекты, пропуск тапом, меньше движения
const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots/design';let fails=0;
const ok=(c,t,x)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||x===undefined?'':' -> '+JSON.stringify(x)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
const count=p=>p.evaluate(()=>({fly:window.__t('Object.keys(FX.run).length+(TFLY.id!==null?1:0)'),away:document.querySelectorAll('.ttok .away').length,cap:(()=>{const e=document.getElementById('fxcap');return e&&!e.hidden?e.textContent:''})(),money:document.querySelectorAll('.fxm').length,bust:document.querySelectorAll('.fxout').length,box:document.querySelectorAll('.fbox').length}));
const reset='S.turn=0;S.phase="roll";S.again=false;S.dbl=0;S.debts=[];S.offer=null;S.own={};S.ps.forEach(q=>{q.bot=false;q.cash=1500;q.jail=0});S.ps[0].pos=1;render()';
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 for(const[size,rm]of[['1366x768',false],['390x844',false],['844x390',false],['1366x768',true]]){const[w,h]=size.split('x').map(Number),phone=w<900,name=size+(rm?' без движения':'');
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone,reducedMotion:rm?'reduce':'no-preference'}),p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(name+' '+e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
  await p.goto(srv.url);await p.selectOption('#ty1','h');await p.selectOption('#ty3','b').catch(()=>{});await p.click('#go');await p.waitForTimeout(300);
  await T(p,reset);await p.waitForTimeout(1700);
  /* ход на 8 клеток */
  await T(p,'step(S.ps[0],8);render()');await p.waitForTimeout(350);let c=await count(p);
  if(rm){ok(!c.fly&&!c.away,name+': ход без анимации, фишка сразу на месте',c)}
  else{ok(c.fly>=1,name+': фишка летит',c);await p.screenshot({path:`${OUT}/fx-${size}-ход.png`})}
  await p.waitForTimeout(1500);c=await count(p);ok(!c.fly&&!c.away,name+': долетела, лишних элементов нет',c);
  /* перелёт */
  await T(p,reset);await p.waitForTimeout(1700);await T(p,'S.phase="tele";S.ps[0].pos=24;S.tele=[30,33,41];teleport(S.ps[0],33);render()');await p.waitForTimeout(450);c=await count(p);
  ok(/Мальдивы → /.test(c.cap),name+': подпись «откуда → куда»',c.cap);if(!rm){ok(c.fly===1,name+': перелёт анимирован',c);await p.screenshot({path:`${OUT}/fx-${size}-перелёт.png`})}
  await p.waitForTimeout(1700);c=await count(p);ok(!c.cap&&!c.fly&&!c.away,name+': подпись и фишка убраны через 1,5 с',c);
  /* пропуск тапом */
  if(!rm){await T(p,reset);await p.waitForTimeout(1700);await T(p,'step(S.ps[0],11);render()');await p.waitForTimeout(200);await p.mouse.click(5,h-5);await p.waitForTimeout(60);c=await count(p);
   ok(!c.fly&&!c.away&&await p.evaluate(()=>!document.body.classList.contains('tmoving')),name+': тап пропускает движение',c);
   ok(await T(p,'!fxWait()&&!tapeWait()'),name+': после тапа бот не ждёт')}
  /* ожидание хоста не дольше 1,5 с даже при ходе с карточкой */
  await T(p,reset);await p.waitForTimeout(1700);await T(p,'step(S.ps[0],12);mvAdd(S.ps[0],S.ps[0].pos,47,"fly");S.ps[0].pos=47;render()');
  const wait=await T(p,'Math.max(FX.until-Date.now(),tapeOn()?Math.min(TAPE.until+450,TAPE.t0+1500)-Date.now():0)');ok(wait<=1500,name+': бот ждёт анимацию не дольше 1,5 с ('+Math.round(wait)+' мс)');
  /* деньги, покупка, банкротство */
  await T(p,reset);await p.waitForTimeout(2400);await T(p,'S.own={3:{o:0,br:0}};S.ps[0].cash-=60;S.ps[1].cash+=60;render()');await p.waitForTimeout(200);c=await count(p);
  ok(c.money>=2||phone&&c.money>=1,name+': всплывают суммы над панелью',c);if(!rm){await p.screenshot({path:`${OUT}/fx-${size}-деньги.png`})}
  await p.waitForTimeout(1300);ok(!(await count(p)).money,name+': суммы исчезают через 1 с');
  await T(p,'goBust(S.ps[3]||S.ps[2]);render()');await p.waitForTimeout(300);ok((await count(p)).bust===1,name+': эффект банкротства на панели');await p.waitForTimeout(1500);
  /* дубль и длительность броска */
  await T(p,reset);await p.waitForTimeout(300);
  const d=await T(p,'new Promise(r=>{const t=performance.now();throwDice(false,3,3,()=>r([performance.now()-t,document.getElementById("dice").classList.contains("dblg")]))})');
  ok(rm?d[0]<200:(d[0]>650&&d[0]<950&&d[1]),name+': бросок '+Math.round(d[0])+' мс, подсветка дубля '+d[1]);
  await ctx.close()}
 ok(!errs.length,'ошибок в консоли: '+errs.length,errs.slice(0,6));console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
