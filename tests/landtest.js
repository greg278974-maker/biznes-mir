const {chromium}=require('playwright-core');const serve=require('./serve');const fs=require('fs');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots';fs.mkdirSync(OUT,{recursive:true});
const SIZES=[[844,390],[932,430],[667,375],[740,360],[568,320],[390,844],[360,640]];
const only=process.argv[2];let fails=0;
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});
 for(const[w,h]of SIZES){if(only&&only!==w+'x'+h)continue;const land=w>h,name=w+'x'+h;const errs=[],bad=[];
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,deviceScaleFactor:2});const p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));await p.goto(srv.url);
  const t=c=>p.evaluate(x=>window.__t(x),c);
  /* 4 игрока, длинные имена и большие суммы */
  await p.evaluate(()=>{const s=[['Григорий','h'],['Алия','h'],['Бот Вера','b'],['Бот Арман','b']];s.forEach(([n,ty],k)=>{document.getElementById('nm'+k).value=n;document.getElementById('ty'+k).value=ty})});
  await p.tap('#go');await p.waitForTimeout(600);
  const check=async(phase,sels,shot=phase)=>{await p.waitForTimeout(450);
   const r=await p.evaluate(({sels,land})=>{const out=[],d=document.documentElement,W=innerWidth,H=innerHeight;
     if(d.scrollWidth!==W||document.body.scrollWidth>W)out.push('горизонтальная прокрутка '+d.scrollWidth+'>'+W);
     if(land&&(d.scrollHeight!==H||document.body.scrollHeight>H))out.push('вертикальная прокрутка '+d.scrollHeight+'/'+H);
     for(const s of sels){const e=document.querySelector(s);if(!e){out.push('нет '+s);continue}const q=e.getBoundingClientRect();
       if(!q.width||q.left<-.5||q.top<-.5||q.right>W+.5||q.bottom>H+.5){out.push(s+' не целиком на экране '+[q.left,q.top,q.right,q.bottom].map(Math.round));continue}
       for(const[x,y]of[[q.left+q.width/2,q.top+q.height/2],[q.left+6,q.top+4],[q.right-6,q.bottom-4]]){const at=document.elementFromPoint(x,y);if(!at||!(e===at||e.contains(at))){out.push(s+' перекрыт '+(at?at.tagName+'.'+at.className+'#'+at.id:'-'));break}}}
     if(land){const m=document.querySelector('.mid').getBoundingClientRect();for(const e of document.querySelectorAll('.mid>*'))if(e.offsetParent){const q=e.getBoundingClientRect();if(q.top<m.top-1||q.bottom>m.bottom+1||q.left<m.left-1||q.right>m.right+1)out.push('в центре не помещается .'+e.className)}
       const vis=[...document.querySelector('.mid').children].filter(e=>e.getClientRects().length).map(e=>e.id||e.className||e.tagName);if(vis.some(v=>/log|turn|H1/.test(v)))out.push('в центре лишнее: '+vis);
       const long=[...document.querySelectorAll('.board .c:not(.corner) b,.board .c:not(.corner) small')].filter(e=>e.getClientRects().length).length;if(long)out.push('на клетках видны длинные названия: '+long);
       const cut=[...document.querySelectorAll('.board .c .ab:not(.ic)')].filter(e=>e.getClientRects().length&&e.getBoundingClientRect().width>e.parentElement.getBoundingClientRect().width+1.5).length;if(cut)out.push('коды шире клетки: '+cut);
       const bd=document.querySelector('.board').getBoundingClientRect();if(Math.abs(bd.width-bd.height)>1)out.push('поле не квадратное');
       const cut2=[...document.querySelectorAll('#psum .pc>b')].filter(e=>e.getClientRects().length&&(e.scrollWidth>e.clientWidth+1||e.getBoundingClientRect().right>e.parentElement.getBoundingClientRect().right+.5)).length;if(cut2)out.push('суммы игроков обрезаны: '+cut2)}
     return out},{sels,land});
   r.forEach(x=>bad.push(phase+': '+x));await p.screenshot({path:`${OUT}/${name}-${shot}.png`})};
  const set=async code=>{await t("document.getElementById('modal').hidden=true;S.debts=[];S.au=null;delete S.trq;S.again=false;"+code+";render()")};

  await set("S.ps[0].cash=12345;S.ps[1].cash=2400;S.own={1:{o:0,br:0},3:{o:0,br:0},6:{o:1,br:0},8:{o:2,br:0}}");
  await check('бросок',['.turn [data-a="roll"]','.turn [data-a="roll"] ~ button']);
  const boardH=await p.evaluate(()=>Math.round(document.querySelector('.board').getBoundingClientRect().width));
  await set("S.turn=0;S.ps[0].pos=9;S.phase='buy';S.offer=9");await check('покупка',['.turn [data-a="buy"]','.turn [data-a="skip"]']);
  await p.tap('.turn [data-a="skip"]');await p.waitForSelector('#auUp',{timeout:15000});await check('аукцион',['#auUp','#auNo']);
  await set("S.turn=0;S.phase='roll'");await t("tradeUI(S.ps[0],S.ps[1],{a:[6],b:[1],ma:0,mb:100})");await check('обмен',['#trGo','#trX']);
  await set("S.turn=0;S.phase='offer';S.phase0='roll';S.trq={from:1,to:0,T:{a:[6],b:[1],ma:50,mb:0}}");await t("tradeAsk(S.ps[1],S.ps[0],S.trq.T)");await check('ответ-на-обмен',['#taOk','#taNo']);
  await set("S.turn=1;S.phase='offer';S.offer=1;S.tk=money(value(1)*1.5)");await t("askOwner()");await check('выкуп',['#offOk','#offNo']);
  await set("S.turn=0;S.phase='end';S.ps[0].cash=-500;S.debts=[0];S.own={};cells.filter(c=>c.g).slice(0,11).forEach(c=>S.own[c.i]={o:0,br:0})");await t("S.debts=[0];debtUI()");await check('долг',['#dBust']);
  await set("S.turn=0;S.phase='roll';S.ps[0].cash=1500;S.own={6:{o:1,br:0}}");await t("card(6)");await check('карточка',['#mclose']);
  await set("S.turn=0;S.ps[0].pos=36;S.phase='audit'");await check('донос',['.turn [data-aud="1"]','.turn [data-aud="3"]']);
  await set("S.turn=0;S.ps[0].pos=12;S.ps[0].jail=1;S.ps[0].free=1;S.phase='roll'");await check('проверка',['.turn [data-a="roll"]','.turn [data-a="bail"]','.turn [data-a="card"]']);
  await set("S.turn=0;S.ps[0].jail=0;S.ps[0].pos=24;S.tele=teleRandom(S.ps[0]);S.phase='tele'");await check('мальдивы',['#tpStay','#tpField']);
  await set("S.turn=0;S.ps[0].pos=5;S.phase='end'");await check('конец-хода',['.turn [data-a="end"]']);
  /* вкладки */
  await p.tap('#mnav [data-tab="players"]');await check('игроки',land?['.turn [data-a="end"]','#mnav [data-tab="field"]']:['#mnav [data-tab="field"]']);
  await p.tap('#mnav [data-tab="firms"]');await check('компании',['#mnav [data-tab="field"]']);await p.tap('#mnav [data-tab="field"]');
  /* поворот посреди партии: состояние то же, поле перестроено, ход продолжается */
  await set("S.turn=0;S.ps[0].pos=5;S.phase='roll'");const sig="JSON.stringify([S.turn,S.phase,S.round,S.own,S.ps.map(p=>[p.cash,p.pos])])";const before=await t(sig);
  await p.setViewportSize({width:h,height:w});await p.waitForTimeout(600);await p.setViewportSize({width:1300,height:900});await p.waitForTimeout(600);await p.setViewportSize({width:w,height:h});await p.waitForTimeout(700);
  if(await t(sig)!==before)bad.push('поворот: состояние изменилось');
  await check('после-поворота',['.turn [data-a="roll"]']);
  if(await p.locator('.turn').count()!==1||await p.locator('#log').count()!==1)bad.push('поворот: дубли блоков');
  await p.tap('.turn [data-a="roll"]');await p.waitForTimeout(1600);if(await t("S.ps[0].pos===5&&!S.ps[0].jail"))bad.push('после поворота бросок не сработал');
  /* окно итогов */
  await set("S.turn=0;S.phase='end'");await t("over()");await check('итоги',land?['#again']:[]);
  if(errs.length)bad.push('ошибки консоли: '+errs.slice(0,3).join(' | '));
  console.log((bad.length?'СБОЙ ':'ОК   ')+name+' '+(land?'горизонталь':'вертикаль')+', поле '+boardH+' px, ошибок '+errs.length);bad.forEach(x=>console.log('      '+x));fails+=bad.length;await ctx.close()}
 console.log(fails?'замечаний: '+fails:'всё прошло');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,500));process.exit(1)});
