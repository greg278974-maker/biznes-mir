const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots';let fails=0;
const ok=(c,t,extra)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||extra===undefined?'':' -> '+JSON.stringify(extra)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
const base='S.turn=0;S.again=false;S.debts=[];S.offer=null;S.msg="Ходит "+cur().name;S.ps.forEach(q=>{q.jail=0;q.free=0;q.cash=1500;q.bot=q.id>1});S.own={13:{o:2,br:0},9:{o:0,br:0},39:{o:3,br:0}};';
const V={
 'бросок':'S.phase="roll"',
 'в тюрьме':'S.phase="roll";cur().jail=1;cur().free=1;cur().pos=12',
 'покупка':'S.phase="buy";S.offer=47;cur().pos=47',
 'покупка без денег':'S.phase="buy";S.offer=47;cur().pos=47;cur().cash=5',
 'выкуп':'S.phase="take";S.offer=39;cur().pos=39;S.tk=999',
 'донос':'S.phase="audit";cur().pos=36',
 'мальдивы':'S.phase="tele";cur().pos=24;cur().tp=null',
 'конец хода':'S.phase="end"',
 'длинное событие':'S.phase="end";S.msg="Очень длинное событие: компания меняет руководство, переносит производство, пересматривает дивиденды и обещает вернуться к этому вопросу позже в этом году"',
 'ход бота':'S.turn=2;S.phase="roll"',
 'ждём владельца':'S.phase="offer";S.offer=39',
 'аукцион':'S.phase="auction"'};
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 for(const size of['1366x768','1920x1080','1280x620','1100x720','820x1180','390x844','360x640','844x390','568x320']){const[w,h]=size.split('x').map(Number),phone=w<900&&size!=='820x1180';
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone}),p=await ctx.newPage();p.on('pageerror',e=>errs.push(size+' '+e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
  await p.goto(srv.url);await p.selectOption('#ty1','h');await p.selectOption('#ty3','b').catch(()=>{});await p.click('#go');await p.waitForTimeout(400);
  const seen={},bad=[];
  for(const[name,code]of Object.entries(V)){
   await T(p,base+code+';render();document.getElementById("modal").hidden=true');await p.waitForTimeout(1700);await T(p,'document.getElementById("modal").hidden=true');
   const m=await p.evaluate(()=>{const R=e=>{if(!e||!e.getClientRects().length)return null;const r=e.getBoundingClientRect();return[Math.round(r.left),Math.round(r.top+(e.closest('.dock')?0:scrollY)),Math.round(r.width),Math.round(r.height)]};
    const q=s=>document.querySelector(s),acts=q('#acts');
    const cut=[...document.querySelectorAll('#acts>*')].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect(),a=acts.getBoundingClientRect(),dock=acts.closest('.turn').getBoundingClientRect();const at=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
      return(r.bottom>a.bottom+1||e.scrollHeight>e.clientHeight+2||(e.tagName==='BUTTON'&&at!==e&&!e.contains(at)))?e.textContent.slice(0,40)+' ['+Math.round(r.bottom-a.bottom)+','+(e.scrollHeight-e.clientHeight)+','+(at&&at.id||at&&at.className)+']':null}).filter(Boolean);
    return{acts:R(acts),main:R(q('#acts>button:not([data-aud])')||q('#acts>.wait')),log:R(q('#log')),turn:R(q('#turnT')),players:R(q('#players')&&q('#players').parentElement),cards:R(q('#cards')&&q('#cards').parentElement),game:R(q('#gamebox')),left:R(q('#tab')&&q('#tab').parentElement),cc:R(q('#ccard')),cut}});
   if(m.cut.length)bad.push(name+': '+m.cut.join(' | '));
   for(const k of['acts','main','log','turn','players','cards','game','left','cc']){if(!m[k])continue;
     const v=k==='cc'&&size[0]!=='8'?[m[k][0],0,m[k][2],m[k][3]]:m[k];
     /* кнопка «Купить» неактивна, но на месте */
     if(!seen[k])seen[k]={v,name};else if(v.some((x,i)=>Math.abs(x-seen[k].v[i])>1))(seen[k].diff=seen[k].diff||[]).push(name+' '+v+' вместо '+seen[k].v)}
   if(['покупка без денег','донос','в тюрьме'].includes(name)&&['1366x768','390x844','360x640','844x390'].includes(size))await p.screenshot({path:`${OUT}/jump-posle-${size}-${name}.png`})}
  const moved=Object.entries(seen).filter(([,s])=>s.diff).map(([k,s])=>k+': '+s.diff.slice(0,2).join('; '));
  ok(!moved.length,size+': 12 состояний, всё на одних местах',moved);
  ok(!bad.length,size+': кнопки и подписи не обрезаны и нажимаются',bad);
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),size+': нет горизонтальной прокрутки');
  await ctx.close()}
 ok(errs.length===0,'ошибок в консоли: '+errs.length,errs.slice(0,6));
 console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
