const {chromium}=require('playwright-core');const serve=require('./serve');const fs=require('fs');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots';let fails=0;const SUPA=process.argv[2]==='supa';
const ok=(c,t,extra)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||extra===undefined?'':' -> '+JSON.stringify(extra)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);const wait=(p,ms)=>p.waitForTimeout(ms);
async function newGame(p,rounds){await p.selectOption('#ty1','h');await p.fill('#nm0','Григорий');await p.fill('#nm1','Анна');if(rounds!==undefined)await p.evaluate(()=>{document.getElementById('hmore').open=true});await p.selectOption('#rounds',rounds);await p.click('#go');await wait(p,300)}
/* довести партию до смены круга: ходит последний, нажимаем конец хода */
const endRound=(p,r)=>T(p,`S.round=${r};S.first=0;S.turn=S.ps.length-1;S.phase="end";S.debts=[];S.ps.forEach(q=>{q.bot=false;q.frozen=false});nextTurn()`);
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 const open=async(ctx,url)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));await p.goto(url);return p};
 if(!SUPA){
 const ctx=await b.newContext({viewport:{width:1300,height:950}}),p=await open(ctx,srv.url);await newGame(p,'0');
 /* словарь и пул */
 const dict=await T(p,`(()=>{const names=Object.values(PUB).map(x=>x[0]),codes=Object.values(PUB).map(x=>x[1]),pool=Object.values(POOL).flat();return{pool:pool.length,dupN:names.length-new Set(names).size,dupC:codes.length-new Set(codes).size,miss:pool.filter(([r])=>!PUB[r]).length,groups:Object.keys(POOL).length}})()`);
 ok(dict.pool===24&&!dict.miss&&!dict.dupN&&!dict.dupC&&dict.groups===10,'пул: 24 компании в 10 отраслях, названия и коды не повторяются',dict);
 /* расписание */
 for(const[limit,want]of[[12,[7]],[18,[7,13]],[0,[7,13,19,25]]]){
  const got=await T(p,`(()=>{const real=rotateRound,at=[];window.__at=at;const keep=JSON.stringify(S);return 0})()`);
  const rounds=[];for(let r=1;r<(limit||26);r++){const before=await T(p,`S.limit=${limit};S.rotNews?S.rotNews.id:0`);await endRound(p,r);if((await T(p,'S.rotNews?S.rotNews.id:0'))!==before)rounds.push(r+1)}
  ok(JSON.stringify(rounds)===JSON.stringify(want),`расписание, длина ${limit||'до банкротства'}: замена в начале кругов ${rounds.join(', ')}`,{rounds,want})}
 /* одна замена с владельцем */
 for(const[mort,label]of[[0,'обычная'],[1,'заложенная']]){
  await p.reload();await p.evaluate(()=>localStorage.removeItem('bm-save'));await p.reload();await newGame(p,'0');
  const before=await T(p,`(()=>{S.own={};const p0=S.ps[0];for(const c of cells)if(c.t==="p"&&c.i!==9)S.own[c.i]={o:1,br:1};S.own[9]={o:0,br:0,m:${mort}};S.price[9]=S.ipo[9]*1.5;S.ps[1].pos=9;
   const c=cells[9];return{n:c.n,g:c.g,cost:c.cost,rent:c.rent.slice(),pay:coVal(9),value:value(9),cash:p0.cash}})()`);
  await endRound(p,6);await wait(p,150);
  const a=await T(p,`(()=>{const c=cells[9],r=S.rot&&S.rot[9];return{n:c.n,g:c.g,t:c.t,cost:c.cost,rent:c.rent,value:value(9),code:abbr(c),owner:S.own[9]||null,cash:S.ps[0].cash,pos:S.ps[1].pos,rot:Object.keys(S.rot),keys:r&&Object.keys(r).sort().join(),news:S.rotNews.list.map(x=>x.text),log:S.log.slice(0,3),used:S.used,base:c.b.n}})()`);
  ok(a.rot.join()==='9'&&a.n!==before.n&&a.g===before.g&&a.t==='p',`${label}: ${before.n} заменена на ${a.n}, отрасль та же`,a);
  const dc=Math.abs(a.cost/before.cost-1),dr=Math.max(...a.rent.map((r,k)=>Math.abs(r/before.rent[k]-1)));
  ok(dc<=0.1+1e-9&&dr<=0.1+1e-9&&a.value===a.cost,`${label}: цена ${before.cost} -> ${a.cost} (${(dc*100).toFixed(1)}%), аренда расходится не больше чем на ${(dr*100).toFixed(1)}%`,{before,a});
  ok(a.cash===before.cash+before.pay&&(mort?before.pay===Math.round(before.value/2):before.pay===before.value),`${label}: владелец получил ${before.pay} (стоимость ${before.value})`,{was:before.cash,now:a.cash});
  ok(!a.owner&&a.pos===9,`${label}: клетка свободна, фишка на месте`);
  ok(a.news[0].startsWith('Уходит с рынка: '+before.n+'. Вместо неё: '+a.n+'. Владелец получает $')&&a.log.includes(a.news[0]),`${label}: текст в новостях и в журнале`,a.news);
  ok(a.keys==='code,cost,n,rent'&&a.base===before.n&&a.code===await T(p,'S.rot[9].code'),`${label}: в S.rot только отличия, базовая клетка не тронута`,a.keys);
  ok(await p.isVisible('#rotnews')&&await p.evaluate(()=>document.getElementById('c9').classList.contains('rotf')),`${label}: карточка новости и подсветка клетки`);
  if(!mort){await p.screenshot({path:`${OUT}/rot-компьютер.png`});
   const shown=await p.evaluate(n=>({cell:document.getElementById('c9').textContent.includes(n),title:document.getElementById('c9').title.includes(n)}),a.n);
   await p.click('#rotnews button');ok(await p.isHidden('#rotnews'),'«Понятно» закрывает карточку');
   await wait(p,2200);ok(await p.evaluate(()=>!document.querySelector('.rotf')),'подсветка погасла через 2 секунды');
   await T(p,'card(9)');const cardOk=(await p.textContent('#mbody h2'))===a.n;await p.click('#mclose');
   await T(p,'S.turn=0;S.ps[0].pos=9;S.dice=[1,1];land(S.ps[0]);render()');
   const btn=await p.textContent('.turn [data-a="buy"]');
   const au=await T(p,'startAuction(9);render();auDraw();document.querySelector("#mbody .au-lot b").textContent');
   await p.evaluate(()=>{document.getElementById('modal').hidden=true});
   const tr=await T(p,'S.phase="end";S.own[9]={o:1,br:0};tradeUI(S.ps[0],S.ps[1]);document.getElementById("mbody").textContent');await p.evaluate(()=>{document.getElementById('modal').hidden=true});
   const tp=await T(p,'S.turn=0;S.ps[0].pos=5;S.tele=[9,10,11];S.phase="tele";teleUI();document.getElementById("mbody").textContent');await p.evaluate(()=>{document.getElementById('modal').hidden=true});
   ok(shown.cell&&shown.title&&cardOk&&btn.includes(a.n)&&au===a.n&&tr.includes(a.n)&&tp.includes(a.n),'новое название на поле, в карточке, на кнопке, в аукционе, в сделке и на Мальдивах',{shown,cardOk,btn,au});
   ok(await T(p,`!document.getElementById("mbody").textContent.includes(${JSON.stringify(before.n)})`),'старого названия в окне перелёта нет');
   /* сохранение */
   await T(p,'S.phase="end";render()');const saved=await T(p,'JSON.stringify([S.rot,S.used,cells[9].n,cells[9].cost,cells[9].rent,value(9),S.ps[0].cash])');
   await p.reload();await p.click('#resume');await wait(p,300);
   ok(await T(p,'JSON.stringify([S.rot,S.used,cells[9].n,cells[9].cost,cells[9].rent,value(9),S.ps[0].cash])')===saved&&await p.isHidden('#rotnews'),'сохранение и продолжение партии сохраняют замену, старая новость не всплывает');
   /* новая партия начинается с исходным составом */
   await T(p,'over()');await p.click('#again');await p.click('#go');await wait(p,300);
   ok(await T(p,'cells[9].n')===before.n&&await T(p,'!S.rot&&cells[9].cost')===before.cost,'новая партия: состав исходный')}}
 /* что не заменяется */
 await p.reload();await p.evaluate(()=>localStorage.removeItem('bm-save'));await p.reload();await newGame(p,'0');
 const forb=await T(p,`(()=>{S.own={};const full=cells.filter(c=>c.g==="g1"),built=cells.find(c=>c.g==="g2").i;full.forEach(c=>S.own[c.i]={o:0,br:0});S.own[built]={o:1,br:2};
   const split=cells.filter(c=>c.g==="g3");split.forEach((c,k)=>S.own[c.i]={o:k?1:0,br:0});
   return{full:full.map(c=>rotAllowed(c.i)),built:rotAllowed(built),split:split.map(c=>rotAllowed(c.i)),trut:cells.filter(c=>c.t==="tr"||c.t==="ut").some(c=>rotAllowed(c.i)),fullI:full.map(c=>c.i),builtI:built}})()`);
 ok(!forb.full.some(Boolean)&&!forb.built&&forb.split.every(Boolean)&&!forb.trut,'нельзя: полная отрасль, филиалы, сервисы и инфраструктура; можно: отрасль у разных игроков',forb);
 const mass=await T(p,`(()=>{const bad=[];let n=0,min=1,max=1,dups=0;const names=new Set(cells.filter(c=>c.g).map(c=>c.n));
   for(let k=0;k<200;k++){const was={};cells.forEach(c=>{if(c.t==="p")was[c.i]=[c.cost,c.rent.slice(),c.g]});const before=S.rotNews?S.rotNews.id:0;rotateRound();if((S.rotNews?S.rotNews.id:0)===before)break;
    for(const{i}of S.rotNews.list){n++;const c=cells[i],[cost,rent,g]=was[i];if(names.has(c.n))dups++;names.add(c.n);const r=c.cost/cost;min=Math.min(min,r);max=Math.max(max,r);
     if(${JSON.stringify([...forb.fullI,forb.builtI])}.includes(i)||c.g!==g||Math.abs(r-1)>0.1+1e-9||c.rent.some((x,k)=>Math.abs(x/rent[k]-1)>0.1+1e-9))bad.push([i,c.n,cost,c.cost])}}
   const now=cells.filter(c=>c.g).map(c=>c.n);return{n,bad,dups,min,max,nowDup:now.length-new Set(now).size,left:cells.filter(c=>rotAllowed(c.i)&&rotPool(c.g).length).length}})()`);
 ok(mass.n>=15&&!mass.bad.length&&!mass.dups&&!mass.nowDup&&mass.left===0,`подряд ${mass.n} замен, пока пул не кончился: цена x${mass.min.toFixed(3)}..${mass.max.toFixed(3)}, дубликатов нет, запрещённые клетки не тронуты`,mass);
 /* старое событие новостей «Смена состава» не повторяет названия */
 const old=await T(p,`(()=>{S.own={};const seen=new Set(cells.filter(c=>c.g).map(c=>c.n));let d=0,n=0;for(let k=0;k<30;k++){const before=(S.used||[]).length;rotate();if(S.used.length===before)continue;const nm=S.used[S.used.length-1];n++;if(seen.has(nm))d++;seen.add(nm)}const now=cells.filter(c=>c.g).map(c=>c.n);return{n,d,nowDup:now.length-new Set(now).size}})()`);
 ok(old.n>0&&!old.d&&!old.nowDup,`событие «Смена состава на рынке» (${old.n} раз) работает через S.rot и тоже без повторов`,old);
 await T(p,'render()');
 /* названия помещаются в ленте и на телефоне виден показ */
 const ph=await b.newContext({viewport:{width:360,height:640},isMobile:true,hasTouch:true,deviceScaleFactor:2}),m=await open(ph,srv.url);await newGame(m,'0');
 await T(m,'S.own={}');await endRound(m,6);await wait(m,400);
 const mi=await T(m,'S.rotNews.list[0].i');
 ok(await m.evaluate(i=>document.querySelectorAll('.tc.rotf[data-i="'+i+'"]').length===3&&!!document.querySelector('#mini [data-m="'+i+'"].rotf'),mi),'телефон: подсветка в ленте и на миникарте');
 const box=await m.evaluate(()=>{const r=document.querySelector('#rotnews button').getBoundingClientRect(),q=document.getElementById('rotnews').getBoundingClientRect();return{h:r.height,in:q.left>=0&&q.right<=innerWidth&&q.bottom<=innerHeight,hs:document.documentElement.scrollWidth>innerWidth}});
 ok(box.h>=44&&box.in&&!box.hs,'телефон: карточка помещается, кнопка от 44 px',box);
 await T(m,`UI.mobSel=${mi};render()`);await wait(m,1600);await m.screenshot({path:`${OUT}/rot-телефон.png`});
 const fit=await T(m,`(()=>{const bad=[];const all=Object.entries(POOL).flatMap(([g,l])=>l.map(x=>[g,x[0]]));for(const[g,real]of all){const c=cells.find(x=>x.g===g&&x.t==="p");rotSet(c.i,{n:PUB[real][0],code:PUB[real][1],cost:c.b.cost,rent:c.b.rent});render();const el=document.querySelectorAll(".tc[data-i='"+c.i+"']")[1],b=el.querySelector("b");if(b.scrollWidth>b.clientWidth+1||el.scrollHeight>el.clientHeight+1)bad.push(b.textContent)}return bad})()`);
 ok(!fit.length,'все 24 новых названия целиком помещаются в клетку ленты',fit);
 await ctx.close();await ph.close()}
 /* сеть: две вкладки */
 {const ctx=await b.newContext({viewport:{width:1300,height:950}}),url=srv.url+(SUPA?'':'?local'),A=await open(ctx,url);await A.click('#netBtn');await A.fill('#netName','Хост');await A.selectOption('#netN','2');await A.click('#netCreate');await A.waitForSelector('#netRoomCode',{timeout:30000});const code=await A.textContent('#netRoomCode');
  const B=await open(ctx,srv.url+'?room='+code+(SUPA?'':'&local'));await B.waitForSelector('#netFind');await B.fill('#netName','Гость');await B.click('#netFind');await B.waitForSelector('button[data-seat]',{timeout:30000});await B.click('button[data-seat]');await wait(B,SUPA?3000:800);
  await A.click('#netStart');await B.waitForFunction(()=>{try{return!!window.__t('S')}catch(e){return false}},null,{timeout:30000});await wait(A,SUPA?3000:800);
  await T(A,'S.own={9:{o:1,br:0}};S.round=6;S.turn=1;S.phase="end";S.debts=[];render()');await wait(A,SUPA?3000:800);
  await T(A,'for(const c of cells)if(c.t==="p"&&c.i!==9)S.own[c.i]={o:0,br:1};render()');await wait(A,SUPA?3000:800);
  await B.click('.turn [data-a="end"]');await B.waitForFunction(()=>{try{return!!window.__t('S.rot&&S.rot[9]')}catch(e){return false}},null,{timeout:30000});await wait(B,300);
  const snap='JSON.stringify([S.rot,S.used,S.rotNews,cells[9].n,cells[9].cost,cells[9].rent,abbr(cells[9]),value(9),S.own[9]||null,S.ps.map(q=>q.cash),S.round])';
  const a=await T(A,snap),g=await T(B,snap);ok(a===g,'сеть: у хоста и гостя одно и то же название, цена, деньги ('+JSON.parse(a)[3]+')',{a,g});
  ok(await B.isVisible('#rotnews')&&(await B.textContent('#rotnews'))===(await A.textContent('#rotnews')),'сеть: карточка новости видна и гостю');
  ok(await B.evaluate(()=>document.getElementById('c9').textContent)===await A.evaluate(()=>document.getElementById('c9').textContent),'сеть: клетка на поле одинаковая');
  await B.screenshot({path:`${OUT}/rot-сеть-гость.png`});
  /* возврат в комнату: гость и хост */
  await B.reload();await B.waitForSelector('#netYes',{timeout:30000});await B.click('#netYes');await B.waitForFunction(()=>{try{return!!window.__t('S&&S.rot')}catch(e){return false}},null,{timeout:30000});await wait(B,500);
  ok(await T(B,snap)===a,'возврат гостя в комнату: замена сохранилась');
  await A.reload();await A.waitForSelector('#netYes',{timeout:30000});await A.click('#netYes');await A.waitForFunction(()=>{try{return!!window.__t('S&&NET.host&&S.rot')}catch(e){return false}},null,{timeout:30000});await wait(A,SUPA?3000:800);
  ok(await T(A,snap)===a,'возврат хоста в комнату: замена сохранилась');
  ok(await T(A,'cells[9].b.n!==cells[9].n'),'у хоста после возврата базовый состав не испорчен');
  await ctx.close()}
 /* режим настоящих названий (PUBLIC_NAMES=false) */
 if(!SUPA){const root='E:/Мои игры/Бизнес мир 2.0',src=fs.readFileSync(root+'/index.html','utf8'),i=src.lastIndexOf('}',src.lastIndexOf('</script>'));
  const file=require('path').join(__dirname,'..','real.html');fs.writeFileSync(file,(src.slice(0,i)+'window.__t=c=>eval(c);\n'+src.slice(i)).replace('const PUBLIC_NAMES=true;','const PUBLIC_NAMES=false;'));
  for(const mode of['real','parody']){const ctx=await b.newContext(),p=await open(ctx,'file:///'+file.split('\\').join('/'));await p.selectOption('#names',mode).catch(()=>{});await newGame(p,'0');
   const r=await T(p,`(()=>{const pool=Object.values(POOL).flat().map(x=>x[${mode==='real'?0:1}]);const got=[];for(let k=0;k<12;k++){rotateRound();const i=S.rotNews.list[0].i;got.push([cells[i].n,abbr(cells[i])])}rotate();render();const now=cells.filter(c=>c.g).map(c=>c.n);return{ok:got.every(([n])=>pool.includes(n)),codes:got.every(x=>x[1]),dup:now.length-new Set(now).size,ex:got.slice(0,3).map(x=>x.join(' '))}})()`);
   ok(r.ok&&r.codes&&!r.dup,`режим «${mode==='real'?'Настоящие':'Пародийные'}»: замены из своего набора (${r.ex.join(', ')})`,r);await ctx.close()}}
 ok(errs.length===0,'ошибок в консоли: '+errs.length,errs.slice(0,6));
 console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
