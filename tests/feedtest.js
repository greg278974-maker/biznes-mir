const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots';let fails=0;
const ok=(c,t,extra)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||extra===undefined?'':' -> '+JSON.stringify(extra)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);const wait=(p,ms)=>p.waitForTimeout(ms);
const ONLY=process.argv[2]||'';
async function newGame(p){if(await p.isVisible('#tblBtn'))await p.click('#tblBtn');await p.selectOption('#ty1','h');await p.fill('#nm0','Григорий');await p.fill('#nm1','Анна');if(await p.isVisible('#tblOk'))await p.click('#tblOk');await p.click('#go');await wait(p,300)}
const bar=p=>p.evaluate(()=>document.getElementById('newsbar').textContent);
/* что накрывает строка и накрыта ли она сама */
const geo=p=>p.evaluate(()=>{const b=document.getElementById('newsbar'),r=b.getBoundingClientRect(),at=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
 const hit=[];for(const s of['#tape','#mini','#tdice','.board','#ccard','.turn','.turn .acts','#mnav','#psum','#mlog','.pl-left','.pl-right']){const e=document.querySelector(s);if(!e||!e.getClientRects().length)continue;
  let q=e.getBoundingClientRect();let top=q.top,bot=q.bottom;
  /* часть, спрятанная прокруткой, не в счёт */
  for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){if(/(auto|scroll|hidden)/.test(getComputedStyle(a).overflowY)){const z=a.getBoundingClientRect();top=Math.max(top,z.top);bot=Math.min(bot,z.bottom)}}
  const fixedBar=getComputedStyle(b).position==='fixed',scrolls=document.documentElement.scrollHeight>innerHeight+1;
  if(Math.min(r.bottom,bot)-Math.max(r.top,top)>1&&Math.min(r.right,q.right)-Math.max(r.left,q.left)>1){
   /* прокручиваемые блоки страницы проверяются отдельно, в конце прокрутки */
   if(!(fixedBar&&scrolls&&['.board','#psum','#mlog','.pl-left','.pl-right','#ccard','#tape'].includes(s)&&!e.closest('.dock')))hit.push(s)}}
 return{h:Math.round(r.height),vis:r.height>0&&r.top>=0&&r.bottom<=innerHeight&&b.contains(at),hit,hs:document.documentElement.scrollWidth>innerWidth,one:(()=>{const s=b.querySelector('span');return s.getBoundingClientRect().height<26&&getComputedStyle(s).textOverflow==='ellipsis'})()}});
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 const open=async(ctx,url)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));await p.goto(url);return p};
 if(!ONLY||ONLY==='logic'){const ctx=await b.newContext({viewport:{width:1300,height:950}}),p=await open(ctx,srv.url);await newGame(p);
  const s=await T(p,'({f:S.feed,log:S.log.filter(x=>x.startsWith("Новости:")).length,t:Object.entries(NEWS_T).map(([g,a])=>[g,a.length,[1,2,3].every(v=>a.some(x=>x[0]===v)&&a.some(x=>x[0]===-v))]),g:[...new Set(OWN.map(i=>cells[i].g))].every(g=>NEWS_T[g])})');
  ok(s.f.length===3&&s.log===3&&s.f.every(e=>e.round===1&&e.pc&&e.text.includes(': ')),'на старте три новости, каждая в ленте событий',s);
  ok(s.g&&s.t.length===12&&s.t.every(x=>x[1]>=8&&x[2]),'12 отраслей, по 10 шаблонов, все три силы в обе стороны',s.t);
  ok((await bar(p)).includes(s.f[0].text),'в строке самая свежая');
  const st=await T(p,`(()=>{const bad=[];let own=0,oth=0;S.own={1:{o:0,br:0},3:{o:0,br:0},6:{o:1,br:0},8:{o:1,br:0}};
   for(let k=0;k<6000;k++){const before={...S.price},last=S.lastNews;newsAdd();const e=S.feed[0],i=e.i,a=Math.abs(e.pc);
    if(i===last.i)bad.push('компания подряд');if(S.lastNews.t===last.t)bad.push('шаблон подряд');if(a<2||a>15)bad.push('процент '+e.pc);
    if(S.price[i]>S.ipo[i]*4+.01||S.price[i]<S.ipo[i]*.25-.01)bad.push('граница');
    if(Math.sign(S.price[i]-before[i])!==Math.sign(e.pc))bad.push('курс не в ту сторону '+e.pc+' '+before[i]/S.ipo[i]);
    if(!e.text.startsWith(cellInfo(i).n.replace(/\u00ad/g,'')+': '))bad.push('имя');if(OWN.filter(x=>x!==i).some(x=>S.price[x]!==before[x]))bad.push('чужая цена');
    S.own[i]?own++:oth++}
   return{bad:bad.slice(0,5),n:bad.length,ratio:(own/4)/(oth/(OWN.length-4)),len:S.feed.length}})()`);
  ok(st.n===0&&st.len===12,'6000 новостей подряд: курс в пределах 0.25..4, без повторов подряд, помним 12',st);
  ok(st.ratio>2.4&&st.ratio<3.6,'компании игроков выпадают примерно втрое чаще ('+st.ratio.toFixed(2)+')');
  const rot=await T(p,`(()=>{const i=S.feed[0].i,k=OWN.find(x=>cells[x].t==='p'&&x===i)!==undefined?i:1;if(!S.feed.some(e=>e.i===k))S.feed.unshift({n:99999,i:k,pc:3,text:'x: y',round:1});rotReplace(k);return{k,left:S.feed.filter(e=>e.i===k).length,price:S.price[k]===S.ipo[k]}})()`);
  ok(rot.left===0&&rot.price,'смена компании убирает её новости и сбрасывает курс',rot);
  /* новый круг и клетка «Новости» */
  const r=await T(p,'(()=>{S.ps.forEach(q=>q.bot=false);S.turn=0;S.first=0;S.phase="end";const a=S.feedN;nextTurn();const mid=S.feedN;S.turn=S.ps.length-1;nextTurn();const rnd=S.feedN-a;const c=S.feedN;const p=cur();p.pos=2;land(p);return{mid:mid-a,rnd,cell:S.feedN-c}})()');
  ok(r.mid===0&&r.rnd===1&&r.cell===1,'одна новость на новый круг и одна на клетке «Новости»',r);
  await T(p,'delete S.trq;S.phase="end";document.getElementById("modal").hidden=true;render()');
  /* показ */
  await T(p,'newsAdd();render()');ok((await bar(p)).includes(await T(p,'S.feed[0].text')),'новая новость показывается сразу');
  const t0=await bar(p);await p.waitForFunction(t=>document.getElementById('newsbar').textContent!==t,t0,{timeout:8000});ok((await bar(p)).includes(await T(p,'S.feed[1].text')),'через 4,5 с следующая по списку');
  await p.click('#newsbar');ok(await p.isVisible('#newspop')&&await p.locator('#newspop .nw').count()===await T(p,'S.feed.length'),'нажатие открывает список последних новостей');
  await p.screenshot({path:`${OUT}/feed-панель.png`});await p.mouse.click(20,500);ok(await p.isHidden('#newspop'),'нажатие мимо закрывает');
  await p.click('#newsbar');await p.mouse.click(650,25);ok(await p.isHidden('#newspop'),'повторное нажатие на строку закрывает');
  /* сохранение */
  const snap='JSON.stringify([S.feed,S.price,S.lastNews,S.feedN])',was=await T(p,snap);await p.reload();await p.click('#resume');await wait(p,300);
  ok(await T(p,snap)===was&&(await bar(p)).includes(await T(p,'S.feed[0].text')),'перезагрузка и загрузка: те же новости и цены');
  await T(p,'delete S.feed;delete S.feedN;delete S.lastNews;render()');await p.reload();await p.click('#resume');await wait(p,300);
  ok((await bar(p))==='Новостей пока нет','старое сохранение без ленты открывается');
  await T(p,'S.ps.forEach(q=>q.bot=false);S.turn=S.ps.length-1;S.phase="end";nextTurn()');ok(await T(p,'S.feed.length>=1'),'и дальше получает новости');await ctx.close()}
 if(!ONLY||ONLY==='bots'){for(const seed of[1,2]){const ctx=await b.newContext({viewport:{width:1300,height:950}}),p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
   await p.addInitScript(sd=>{let a=sd;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},seed);
   await p.clock.install({time:0});await p.goto(srv.url);await p.clock.pauseAt(60000);for(let k=0;k<4;k++)await p.selectOption('#ty'+k,'b');await p.evaluate(()=>{document.getElementById('hmore').open=true});await p.selectOption('#rounds','0');await p.click('#go');
   const bad=new Set();let round=1,end=false,rots=0;
   for(let k=0;k<1500&&!end&&round<=21;k++){await p.clock.runFor(1500);
    const s=await T(p,'(()=>({round:S.round,over:!!S.over,rot:Object.keys(S.rot||{}).length,out:OWN.filter(i=>S.price[i]>S.ipo[i]*4+.01||S.price[i]<S.ipo[i]*.25-.01),gone:(S.feed||[]).filter(e=>!e.text.startsWith(cellInfo(e.i).n.replace(/\\u00ad/g,"")+": ")).map(e=>e.text),bar:!document.getElementById("newsbar").hidden}))()');
    round=s.round;end=s.over;rots=s.rot;if(s.out.length)bad.add('цена вне границ '+s.out);if(s.gone.length)bad.add('новость ушедшей: '+s.gone[0]);if(!s.bar)bad.add('нет строки')}
   ok(bad.size===0&&(round>20||end),`боты, партия ${seed}: кругов ${round}, замен компаний ${rots}, цены в границах, чужих новостей нет`,[...bad].slice(0,4));await ctx.close()}}
 if(!ONLY||ONLY==='layout'){for(const[w,h,phone]of[[390,844,1],[844,390,1],[1300,950,0],[360,640,1],[800,360,1],[1100,720,0],[820,1180,0]]){const name=w+'x'+h,ctx=await b.newContext({viewport:{width:w,height:h},isMobile:!!phone,hasTouch:!!phone,deviceScaleFactor:phone?2:1}),p=await open(ctx,srv.url);await newGame(p);
   await T(p,'S.turn=0;S.phase="roll";S.own={};[1,3,6,8,9,10,13,15].forEach((i,k)=>S.own[i]={o:0,br:0,m:k===0||k===1});S.ps[0].cash=35;render()');await wait(p,1500);
   const tabs=await p.isVisible('#mnav')?['field','players','firms']:[''];
   for(const tab of tabs){if(tab)await p.click(`#mnav [data-tab="${tab}"]`);await wait(p,300);const g=await geo(p);
    ok(g.vis&&g.h>=36&&g.h<=40&&!g.hit.length&&!g.hs&&g.one,`${name}${tab?' '+tab:''}: строка ${g.h} px видна, ничего не накрывает`,g);
    await p.screenshot({path:`${OUT}/feed-${name}${tab?'-'+tab:''}.png`});
    if(tab==='field'){const acts=await p.evaluate(()=>[...document.querySelectorAll('.turn .acts button')].filter(e=>e.getClientRects().length).map(e=>{const r=e.getBoundingClientRect(),at=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return[e.textContent,e===at||e.contains(at),Math.round(r.height)]}));
      ok(acts.length>=1&&acts.every(a=>a[1]),`${name}: кнопки хода видны и нажимаются`,acts)}
    /* конец прокрутки: последнее содержимое не остаётся под строкой */
    const end=await p.evaluate(()=>{scrollTo(0,1e6);for(const e of document.querySelectorAll('.panel'))e.scrollTop=1e6;const bar=document.getElementById('newsbar').getBoundingClientRect();if(getComputedStyle(document.getElementById('newsbar')).position!=='fixed')return[];
      return[...document.querySelectorAll('.panel button,.panel .hint,#ccard,#mlog,.board')].filter(e=>e.getClientRects().length&&!e.closest('.dock')).map(e=>{const r=e.getBoundingClientRect();let bot=r.bottom,top=r.top;for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){if(/(auto|scroll|hidden)/.test(getComputedStyle(a).overflowY)){const z=a.getBoundingClientRect();bot=Math.min(bot,z.bottom);top=Math.max(top,z.top)}}return[e.className||e.id,Math.round(bot),Math.round(top),Math.round(r.left),Math.round(r.right)]}).sort((a,b)=>b[1]-a[1]).slice(0,1).filter(x=>x[1]>bar.top+1&&x[2]<bar.bottom&&x[4]>bar.left&&x[3]<bar.right)});
    ok(!end.length,`${name}${tab?' '+tab:''}: в конце прокрутки ничего не спрятано под строкой`,end);
    await p.evaluate(()=>{scrollTo(0,0);for(const e of document.querySelectorAll('.panel'))e.scrollTop=0})}
   await p.click('#newsbar');const pop=await p.evaluate(()=>{const r=document.getElementById('newspop').getBoundingClientRect(),b=document.getElementById('newsbar').getBoundingClientRect();return{in:r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth,apart:r.bottom<=b.top+1||r.top>=b.bottom-1}});
   ok(pop.in&&pop.apart,`${name}: список помещается и не наезжает на строку`,pop);await p.screenshot({path:`${OUT}/feed-${name}-список.png`});await p.click('#newsbar');ok(await p.isHidden('#newspop'),`${name}: повторное нажатие закрывает`);
   /* «Выкупить»: S.ps[0].cash=35 тыс: хватает на один выкуп из двух */
   if(await p.isVisible('#mnav'))await p.click('#mnav [data-tab="firms"]');
   const um=()=>p.evaluate(()=>[...document.querySelectorAll('#tab [data-um]')].map(e=>{let o=1,f=[];for(let a=e;a;a=a.parentElement){const c=getComputedStyle(a);o*=+c.opacity;if(c.filter!=='none')f.push(c.filter)}const n=e.nextElementSibling;return{dis:e.disabled,o,f,h:Math.round(e.getBoundingClientRect().height),note:n&&n.className==='umn'?n.textContent:'',bg:getComputedStyle(e).backgroundImage.slice(0,15)+getComputedStyle(e).backgroundColor}}));
   await T(p,'S.ps[0].cash=1;render()');let u=await um();
   ok(u.length===2&&u.every(x=>x.dis&&x.o===1&&!x.f.length&&x.note.startsWith('Не хватает $')&&(!phone||x.h>=44)),`${name}: без денег «Выкупить» неактивна, но яркая, с подписью «${u[0]&&u[0].note}»`,u);
   await p.locator('#tab [data-um]').first().scrollIntoViewIfNeeded();await p.screenshot({path:`${OUT}/um-${name}-мало.png`});
   await T(p,'S.ps[0].cash=500;render()');u=await um();ok(u.every(x=>!x.dis&&x.o===1&&!x.f.length&&!x.note&&x.bg.startsWith('linear')&&(!phone||x.h>=44)),`${name}: с деньгами золотая, не затемнена`,u);
   await p.screenshot({path:`${OUT}/um-${name}.png`});
   const cost=await T(p,'umVal(1)');await p.click('#tab [data-um="1"]');await wait(p,200);ok(await T(p,'S.ps[0].cash')===500-cost&&await T(p,'!S.own[1].m'),`${name}: выкуп работает, списано ${cost}`,await T(p,'[S.ps[0].cash,S.own[1]]'));
   await ctx.close()}}
 if(!ONLY||ONLY==='net'){const c=await b.newContext({viewport:{width:1300,height:950}}),A=await open(c,srv.url+'?local');await A.click('#netBtn');await A.fill('#netName','Хост');await A.selectOption('#netN','3');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
  const B=await open(c,srv.url+'?room='+code+'&local');await B.waitForSelector('#netFind');await B.fill('#netName','Гость');await B.click('#netFind');await B.waitForSelector('[data-seat="1"]');await B.click('[data-seat="1"]');await wait(B,800);await A.click('#netStart');await B.waitForFunction(()=>{try{return!!window.__t('S')}catch(e){return false}});await wait(A,900);
  const snap='JSON.stringify([S.feed,S.price,S.round])';ok(await T(A,snap)===await T(B,snap),'сеть: на старте у хоста и гостя одинаковые новости и цены');
  let same=true;for(let k=0;k<4;k++){await T(A,'S.ps.forEach(q=>q.id===2&&(q.bot=true));S.turn=S.ps.length-1;S.phase="end";S.debts=[];delete S.au;nextTurn()');await wait(B,900);if(await T(A,snap)!==await T(B,snap))same=false}
  ok(same&&await T(B,'S.feed.length>=7'),'сеть: после каждого из четырёх кругов всё совпадает');
  ok((await bar(B)).includes(await T(A,'S.feed[0].text')),'сеть: у гостя в строке та же свежая новость');
  const n=await T(B,'S.feedN');await T(B,'newsAdd()');ok(await T(B,'S.feedN')===n,'сеть: гость сам новости не создаёт');
  await B.reload();await B.waitForSelector('#netYes');await B.click('#netYes');await B.waitForFunction(()=>{try{return!!window.__t('S')}catch(e){return false}});await wait(B,800);ok(await T(A,snap)===await T(B,snap),'сеть: гость вернулся в комнату, лента та же');
  await A.reload();await A.waitForSelector('#netYes');await A.click('#netYes');await A.waitForFunction(()=>{try{return!!window.__t('S&&NET.host')}catch(e){return false}});await wait(A,900);ok(await T(A,snap)===await T(B,snap),'сеть: хост вернулся в комнату, лента та же');
  await c.close()}
 ok(errs.length===0,'ошибок в консоли: '+errs.length,errs.slice(0,6));
 console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
