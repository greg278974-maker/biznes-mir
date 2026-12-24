// Быстрый старт и стол для новичков (LocalTransport, вкладки одного браузера). node net/quickstart.js (из папки tests)
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.join(__dirname,'..','..');const PF=process.env.BM_PLATFORM||'';const DIST=PF?'dist-pikabu-test':'dist-test';
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'};
const serve=()=>new Promise(ok=>{const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,DIST,u);if(!f.startsWith(path.join(ROOT,DIST))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,()=>ok({url:'http://localhost:'+s.address().port+'/',close:()=>s.close()}))});
let bad=0;const ok=(c,m,x)=>{console.log((c?'ОК ':'СБОЙ ')+m+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
const OUT=path.join(__dirname,'..','shots','quickstart');fs.mkdirSync(OUT,{recursive:true});
const VETERAN=[{id:'old',fin:true,rounds:8}];
(async()=>{require('child_process').execSync('npx vite build --outDir '+DIST,{cwd:ROOT,env:{...process.env,BM_TEST:'1',...(PF?{PLATFORM:PF,SUPABASE_URL:process.env.SUPABASE_URL||'https://stub-project.supabase.co',SUPABASE_ANON_KEY:process.env.SUPABASE_ANON_KEY||'stub'}:{})},stdio:'ignore'});
 const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 const T=(p,c)=>p.evaluate(x=>window.__t(x),c);
 const world=async(init,vp)=>{const ctx=await b.newContext({viewport:vp||{width:1300,height:950}});
  const open=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
   await p.addInitScript(o=>{localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}));window.BM_FILL_SECONDS=o.fill||30;
    for(const[k,v]of Object.entries(o.ls||{}))if(localStorage.getItem(k)===null)localStorage.setItem(k,v)},init||{});
   await p.route(/(eponesh|gamepush).com/,r=>r.abort());await p.goto(srv.url+'?local');await p.waitForFunction(()=>typeof window.__t==='function',null,{timeout:15000});await p.waitForTimeout(500);
   if(await p.evaluate(()=>!document.getElementById('netov').hidden&&!!document.getElementById('netYes')))await p.click('#netBack');return p};
  return{ctx,open}};
 const waitT=async(p,js,ms=15000)=>{try{await p.waitForFunction(x=>{try{return !!window.__t(x)}catch(e){return false}},js,{timeout:ms});return true}catch(e){return false}};
 const howOpen=p=>p.evaluate(()=>{const e=document.getElementById('pickov');return!!e&&!e.hidden&&/Коротко о правилах/.test(e.innerText)});
 const size=(p,id)=>p.evaluate(i=>{const r=document.getElementById(i).getBoundingClientRect();return{w:r.width,h:r.height,a:r.width*r.height,top:r.top,bottom:r.bottom}},id);

 /* (а) главный экран: «Быстрый старт» крупнее всех кнопок */
 for(const[name,vp]of[['desktop',{width:1300,height:950}],['laptop',{width:1280,height:720}],['wide',{width:1920,height:1080}],['short',{width:1366,height:650}],['phone',{width:390,height:844}]]){const w=await world({},vp);const p=await w.open();
  ok(await p.evaluate(()=>{const e=document.getElementById('netQuick');return!e.hidden&&e.textContent.trim()==='Быстрый старт'}),name+': есть кнопка «Быстрый старт»');
  const q=await size(p,'netQuick'),others=await p.evaluate(()=>[...document.querySelectorAll('#setup button')].filter(e=>e.id!=='netQuick'&&e.getClientRects().length&&!e.closest('.htbl')&&!e.closest('details:not([open])')/* свёрнутое «Ещё» не видно */).map(e=>{const r=e.getBoundingClientRect();return{id:e.id||e.className,a:r.width*r.height,h:r.height}}));
  const big=others.filter(o=>o.a>=q.a||o.h>=q.h&&!/^hl/.test(o.id));ok(big.length===0,name+': она крупнее остальных кнопок',[q,big]);
  ok(q.top>=0&&q.bottom<=vp.height,name+': видна без прокрутки',q);
  /* средняя колонка не вылезает из своей рамки */
  if(vp.width>768){const over=await p.evaluate(()=>{const m=document.querySelector('#setup .hmid'),r=m.getBoundingClientRect();return[...m.children].filter(e=>e.getClientRects().length&&getComputedStyle(e).position!=='absolute').map(e=>{const c=e.getBoundingClientRect();return{id:e.id||e.className,d:Math.round(Math.max(r.top-c.top,c.bottom-r.bottom))}}).filter(x=>x.d>0)});ok(over.length===0,name+': колонка помещается в рамку',over)}
  await p.screenshot({path:OUT+'/home-'+name+'.png'});await w.ctx.close()}

 /* (б) новичок: один клик, комната на двоих плюс два бота, 8 кругов, по таймеру боты, партия идёт, правила один раз */
 {const w=await world({fill:3});const A=await w.open();
  await A.click('#netQuick');
  ok(await A.evaluate(()=>!document.getElementById('netName')&&!document.getElementById('netQGo')),'без лишних окон: ни поля имени, ни кнопки «Искать игроков»');
  ok(await waitT(A,'NET.on&&NET.host&&NET.pub'),'новичок: своя комната создана сразу');
  ok(await T(A,'NET.seats.list.length===2&&NET.seats.extra===2&&NET.seats.rounds===8&&NET.seats.bots===true&&NET.seats.newbie===true'),'комната: 2 места для людей, 2 бота, 8 кругов',await T(A,'NET.seats'));
  ok(await T(A,'NET.seats.list[0].name')==='Игрок','имени нет в сохранённых: «Игрок»');
  ok(await A.evaluate(()=>document.querySelectorAll('#netSeats .ns').length===4),'на экране ожидания четыре строки стола');
  await A.screenshot({path:OUT+'/wait.png'});
  ok(await waitT(A,'!!S',12000),'по таймеру партия началась');
  ok(await T(A,'S.ps.length===4&&S.ps.filter(p=>p.bot).length===3&&S.limit===8'),'за столом человек и три бота, 8 кругов',await T(A,'S.ps.map(p=>[p.name,p.bot])'));
  ok(await T(A,'new Set(S.ps.map(p=>p.name)).size===4'),'имена не повторяются');
  ok(await howOpen(A),'в начале показана подсказка с правилами');
  ok(await A.evaluate(()=>/Цель игры/.test(document.getElementById('pickov').innerText)&&/Приёмы и события рынка/.test(document.getElementById('pickov').innerText)),'все пункты из howto.js на месте');
  await A.screenshot({path:OUT+'/howto.png'});
  await A.click('#pickov [data-x]');ok(!await howOpen(A),'подсказка закрывается');
  /* партия идёт: ход человека делаем сами, боты ходят сами */
  const snap=()=>T(A,'JSON.stringify([S.round,S.turn,S.phase,S.log.length,S.ps.map(p=>p.pos)])');
  const before=await snap();for(let i=0;i<60;i++){await A.waitForTimeout(500);if(await T(A,'S.turn===NET.me&&!UI.rolling'))await T(A,'(()=>{const t={roll:"roll",buy:"skip",take:"notake",tele:"stay",end:"end"}[S.phase];if(t)hooks.dispatch({t})})()');if(await T(A,'S.log.length>12&&S.turn!==NET.me'))break}
  ok(await snap()!==before&&await T(A,'!S.over&&S.log.length>6'),'партия идёт: ходят и человек, и боты',[before,await snap()]);
  ok(!await howOpen(A),'повторно подсказка не всплывает');
  /* второй быстрый старт того же игрока (партия ещё не завершена): комната новичка, но подсказки уже нет */
  await T(A,'netLeave()');await A.waitForTimeout(400);await T(A,"Object.keys(localStorage).filter(k=>k.indexOf('bm-room-')===0).forEach(k=>localStorage.removeItem(k))");
  await A.click('#netQuick');ok(await waitT(A,'!!S',12000),'второй быстрый старт: партия началась');ok(!await howOpen(A),'подсказка показывается только один раз');
  await w.ctx.close()}

 /* (в) два новичка садятся за один стол и начинают сразу, третий получает свою комнату */
 {const w=await world({fill:30});const A=await w.open(),B=await w.open();
  /* вкладки делят localStorage, а у настоящего гостя своё устройство: флаг первой вкладки ему не виден */
  await B.evaluate(()=>{const g=Storage.prototype.getItem;Storage.prototype.getItem=function(k){return k==='bm-howto'?null:g.call(this,k)}});
  await A.click('#netQuick');await waitT(A,'NET.on&&NET.host&&NET.pub');const code=await T(A,'NET.code');
  await B.click('#netQuick');ok(await waitT(B,'NET.on&&!NET.host&&NET.code==="'+code+'"'),'второй новичок сел за стол первого');
  ok(await waitT(A,'!!S&&S.ps.length===4&&S.ps.filter(p=>!p.bot).length===2',8000)&&await waitT(B,'!!S&&NET.me!==null&&S.ps.length===4'),'стол полон: партия на двух людей и двух ботов началась без ожидания таймера');
  ok(await howOpen(B),'гость-новичок тоже видит правила');
  await w.ctx.close()}

 /* (г) игрок с завершённой партией: прежнее поведение, имя из сохранённого, комната на 4, без подсказки */
 {const w=await world({fill:3,ls:{'bm-arch':JSON.stringify(VETERAN),'bm-name':'Григорий'}});const A=await w.open();
  await A.click('#netQuick');ok(await waitT(A,'NET.on&&NET.host&&NET.pub'),'опытный: комната создана');
  ok(await T(A,'NET.seats.list.length===4&&!NET.seats.extra&&!NET.seats.newbie&&NET.seats.rounds===+document.getElementById("rounds").value'),'комната на 4 места, длина из настроек',await T(A,'NET.seats'));
  ok(await T(A,'NET.seats.list[0].name')==='Григорий','имя взято из сохранённого');
  ok(await waitT(A,'!!S&&S.ps.length===4',12000),'партия началась');ok(!await howOpen(A),'опытному правила не показываются');await w.ctx.close()}
 /* опытный не считается новичком и по записи зала славы */
 {const w=await world({fill:30,ls:{'bm-fame':JSON.stringify({'игрок':{name:'Игрок',total:5,wins:0,games:1}})}});const A=await w.open();
  await A.click('#netQuick');ok(await waitT(A,'NET.on&&NET.host')&&await T(A,'!NET.seats.newbie'),'партия в зале славы: уже не новичок');await w.ctx.close()}

 /* (д) функций lobby2.sql нет: список комнат скрыт, ничего не падает */
 {const w=await world({fill:30});const A=await w.open();
  await T(A,'(()=>{const t=netTransport();t.listPublicRooms=async()=>null;t.onlinePlayers=async()=>null})()');
  await A.click('#netBtn');await A.click('#netOpenRooms');await A.waitForTimeout(800);
  ok(await A.evaluate(()=>!!document.getElementById('netRooms')&&document.getElementById('netRooms').hidden&&document.getElementById('onl').hidden),'список комнат и «Сейчас играют» скрыты');
  ok(await A.evaluate(()=>document.getElementById('netErr').textContent===''),'сообщения об ошибке нет');
  await A.click('#netBack');await A.click('#netQuick');ok(await waitT(A,'NET.on&&NET.host&&NET.pub'),'быстрый старт без этих функций работает');await w.ctx.close()}

 ok(errs.length===0,'консоль без ошибок',errs.slice(0,3));
 await b.close();srv.close();console.log(bad?'QUICKSTART НЕ ПРОЙДЕН: '+bad:'quickstart пройден');process.exit(bad?1:0)})();
