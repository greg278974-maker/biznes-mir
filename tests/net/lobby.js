// Этап 15: публичный онлайн на Local-транспорте (две и больше вкладок одного браузера): быстрый поиск, таймер заполнения ботами,
// гонка за последнее место, потеря хозяина, выход без перезагрузки. node net/lobby.js (из папки tests); BM_PLATFORM=pikabu — на сборке площадки.
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.join(__dirname,'..','..');const PF=process.env.BM_PLATFORM||'';const DIST=PF?'dist-pikabu-test':'dist-test';
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'};
const serve=()=>new Promise(ok=>{const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,DIST,u);if(!f.startsWith(path.join(ROOT,DIST))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,()=>ok({url:'http://localhost:'+s.address().port+'/',close:()=>s.close()}))});
let bad=0;const ok=(c,m,x)=>{console.log((c?'ОК ':'СБОЙ ')+m+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
const OUT=path.join(__dirname,'..','shots','after15');fs.mkdirSync(OUT,{recursive:true});
(async()=>{require('child_process').execSync('npx vite build --outDir '+DIST,{cwd:ROOT,env:{...process.env,BM_TEST:'1',...(PF?{PLATFORM:PF,SUPABASE_URL:process.env.SUPABASE_URL||'https://stub-project.supabase.co',SUPABASE_ANON_KEY:process.env.SUPABASE_ANON_KEY||'stub'}:{})},stdio:'ignore'});
 const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 const T=(p,c)=>p.evaluate(x=>window.__t(x),c);
 /* новая «машина» (свой localStorage) со своими сроками; open() даёт вкладку этого браузера */
 const world=async(timing)=>{const ctx=await b.newContext({viewport:{width:1300,height:950}});
  const open=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
   await p.addInitScript(t=>{localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}));Object.assign(window,t);localStorage.setItem('bm-arch',JSON.stringify([{id:'old',fin:true,rounds:8}]))},timing);await p.route(/(eponesh|gamepush).com/,r=>r.abort());await p.goto(srv.url+'?local');await p.waitForFunction(()=>typeof window.__t==='function',null,{timeout:15000});return p};
  return{ctx,open}};
 const quick=async(p,name)=>{await p.waitForTimeout(700);/* окно «Вернуться в комнату?» от общей записи сеанса закрываем: тест хочет новый поиск */if(await p.evaluate(()=>!document.getElementById('netov').hidden&&!!document.getElementById('netYes')))await p.click('#netBack');await p.evaluate(n=>localStorage.setItem('bm-name',n),name);await p.click('#netQuick')};
 const stored=(p,code)=>p.evaluate(c=>JSON.parse(localStorage.getItem('bm-room-'+c)),code);
 const waitT=async(p,js,ms=15000)=>{try{await p.waitForFunction(x=>{try{return !!window.__t(x)}catch(e){return false}},js,{timeout:ms});return true}catch(e){return false}};
 const seated=p=>T(p,'NET.seats?NET.seats.list.filter(Boolean).length:0');

 /* (а) A создаёт публичную комнату быстрым поиском, B находит её и садится */
 {const w=await world({BM_FILL_SECONDS:30});const A=await w.open(),B=await w.open();
  ok(await A.evaluate(()=>!document.getElementById('netQuick').hidden),'на главном экране есть кнопка «Быстрый старт»');
  await quick(A,'Алиса');ok(await waitT(A,'NET.on&&NET.host&&NET.pub'),'поиск ничего не нашёл и создал свою публичную комнату');
  ok(await A.evaluate(()=>/Ищем игроков/.test(document.getElementById('netbody').innerText)&&!!document.getElementById('netCount')&&!!document.getElementById('netStart')),'экран ожидания: «Ищем игроков», таймер, «Начать сейчас» у хозяина');
  const code=await T(A,'NET.code');let st=await stored(A,code);ok(st.is_public===true&&st.started===false&&st.free_seats===3&&st.seats.list.length===4,'в комнате записано is_public, started=false, free_seats=3, 4 места',st&&[st.is_public,st.started,st.free_seats]);
  await quick(B,'Боря');ok(await waitT(B,'NET.on&&!NET.host&&NET.seats&&NET.seats.list.filter(Boolean).length===2'),'B нашёл комнату быстрым поиском и сел за стол');
  ok(await T(B,'NET.code')===code,'B вошёл именно в комнату A');await A.waitForTimeout(500);st=await stored(A,code);ok(st.free_seats===2&&await seated(A)===2,'хозяин обновил free_seats при посадке',st.free_seats);
  ok(await B.evaluate(()=>!document.getElementById('netStart')&&/Ищем игроков/.test(document.getElementById('netbody').innerText)),'у гостя экран ожидания без кнопки «Начать сейчас»');
  await A.screenshot({path:OUT+'/wait-host.png'});await B.screenshot({path:OUT+'/wait-guest.png'});
  await A.click('#netStart');ok(await waitT(A,'!!S&&S.ps.length===4')&&await waitT(B,'!!S&&NET.me!==null'),'«Начать сейчас»: партия началась у хозяина и у гостя');
  await A.waitForTimeout(500);st=await stored(A,code);ok(st.started===true,'при старте партии в комнате started=true');
  /* третий игрок после старта комнату уже не находит */
  const C=await w.open();await quick(C,'Вика');ok(await waitT(C,'NET.on&&NET.host&&NET.code!=="'+code+'"',20000),'после старта быстрый поиск эту комнату не находит и создаёт новую');
  await w.ctx.close()}

 /* (б) таймер заполнения: через BM_FILL_SECONDS партия стартует сама, пустые места занимают боты */
 {const w=await world({BM_FILL_SECONDS:3});const A=await w.open(),B=await w.open();
  await quick(A,'Алиса');await waitT(A,'NET.on&&NET.host&&NET.pub');await quick(B,'Боря');await waitT(B,'NET.on&&NET.seats&&NET.seats.list.filter(Boolean).length===2');
  const t0=Date.now();ok(await waitT(A,'!!S',12000),'по таймеру партия началась без нажатия');ok(Date.now()-t0<9000,'в пределах заданных секунд',Date.now()-t0);
  ok(await T(A,'S.ps.length')===4&&await T(A,'S.ps.filter(p=>p.bot).length')===2&&await T(A,'S.ps.filter(p=>!p.bot).length')===2,'два человека и два бота на пустых местах');
  ok(await waitT(B,'!!S&&NET.me!==null&&S.ps.length===4'),'гость тоже получил партию');await w.ctx.close()}
 /* один хозяин: все места занимают боты (хотя бы 2 игрока в партии) */
 {const w=await world({BM_FILL_SECONDS:2});const A=await w.open();await quick(A,'Один');ok(await waitT(A,'!!S&&S.ps.length===4',12000)&&await T(A,'S.ps.filter(p=>p.bot).length')===3,'один человек: таймер выходит, три бота');await w.ctx.close()}

 /* (в) гонка: два гостя на одно последнее место, один получает отказ и ищет заново */
 {const w=await world({BM_FILL_SECONDS:40});const A=await w.open(),B=await w.open(),C=await w.open();
  await quick(A,'Хост');await waitT(A,'NET.on&&NET.host&&NET.pub');await quick(B,'Боря');await waitT(B,'NET.seats&&NET.seats.list.filter(Boolean).length===2');await quick(C,'Вика');await waitT(C,'NET.seats&&NET.seats.list.filter(Boolean).length===3');
  const code=await T(A,'NET.code');await A.waitForTimeout(400);ok((await stored(A,code)).free_seats===1,'осталось одно свободное место');
  const D=await w.open(),E=await w.open();await Promise.all([quick(D,'Даша'),quick(E,'Егор')]);
  await waitT(D,'NET.on&&NET.code',20000);await waitT(E,'NET.on&&NET.code',20000);await D.waitForTimeout(4500);await E.waitForTimeout(500);
  const dIn=await T(D,'NET.code')===code&&!await T(D,'NET.host'),eIn=await T(E,'NET.code')===code&&!await T(E,'NET.host');
  ok(dIn!==eIn,'за последнее место сел ровно один из двух',[dIn,eIn]);ok(await seated(A)===4,'за столом хозяина четыре человека',await seated(A));
  const L=dIn?E:D;ok(await waitT(L,'NET.on&&NET.host&&NET.pub&&NET.code!=="'+code+'"',20000),'опоздавший получил отказ, искал заново и создал свою комнату');
  await w.ctx.close()}

 /* (г) потеря хозяина: сигнал хозяина удерживает комнату, после его ухода гость видит «Комната закрыта», в партии плашку */
 {const w=await world({BM_FILL_SECONDS:60,BM_BEAT_SECONDS:1,BM_STALE_SECONDS:3,BM_LOST_SECONDS:3});const A=await w.open(),B=await w.open();
  await quick(A,'Хост');await waitT(A,'NET.on&&NET.host&&NET.pub');await quick(B,'Боря');await waitT(B,'NET.seats&&NET.seats.list.filter(Boolean).length===2');
  await B.evaluate(()=>{window.__marker=1});
  await B.waitForTimeout(5000);ok(await T(B,'!NET.dead')&&await B.evaluate(()=>document.getElementById('netbody').innerText.indexOf('Комната закрыта')<0),'хозяин подаёт сигнал: гость ждёт дольше срока и комната не закрыта');
  await A.close();ok(await B.waitForFunction(()=>/Комната закрыта/.test(document.getElementById('netbody').innerText),null,{timeout:12000}).then(()=>true,()=>false),'хозяин пропал: гость видит «Комната закрыта»');
  await B.screenshot({path:OUT+'/closed.png'});ok(await B.evaluate(()=>/В меню/.test(document.getElementById('netBack').innerText)),'кнопка «В меню»');
  await B.click('#netBack');await B.waitForTimeout(300);
  ok(await B.evaluate(()=>window.__marker===1&&!document.getElementById('setup').hidden&&document.getElementById('netov').hidden),'«В меню»: возврат внутри страницы без перезагрузки (метка window жива), главный экран открыт');
  ok(await T(B,'!NET.on&&!NET.code&&!S'),'сетевое состояние сброшено');
  /* новый поиск после выхода работает (флаги не залипли) */
  /* мёртвая комната живёт в поиске до 45 с; для проверки сброса состояния считаем, что срок вышел */
  await B.evaluate(()=>{for(const k of Object.keys(localStorage))if(k.indexOf('bm-room-')===0)localStorage.removeItem(k)});
  await quick(B,'Боря');ok(await waitT(B,'NET.on&&NET.host&&NET.pub',15000),'после выхода быстрый поиск работает снова');
  await w.ctx.close()}
 {const w=await world({BM_FILL_SECONDS:60,BM_BEAT_SECONDS:1,BM_STALE_SECONDS:3,BM_LOST_SECONDS:3});const A=await w.open(),B=await w.open();
  await quick(A,'Хост');await waitT(A,'NET.on&&NET.host&&NET.pub');await quick(B,'Боря');await waitT(B,'NET.seats&&NET.seats.list.filter(Boolean).length===2');
  await A.click('#netStart');await waitT(B,'!!S&&NET.me!==null');await B.evaluate(()=>{window.__marker=1});
  await B.waitForTimeout(5000);ok(await T(B,'!NET.dead'),'в партии хозяин подаёт сигнал: плашки нет');
  await A.close();ok(await B.waitForFunction(()=>/Создатель партии не отвечает\. Партия завершена/.test(document.getElementById('netbody').innerText),null,{timeout:12000}).then(()=>true,()=>false),'в партии гость без снимков и сигналов видит «Создатель партии вышел. Партия завершена»');
  ok(await B.evaluate(()=>document.querySelectorAll('#netbody button').length===1&&/В меню/.test(document.querySelector('#netbody button').innerText)),'одна кнопка «В меню»');
  await B.screenshot({path:OUT+'/host-lost.png'});await B.click('#netBack');await B.waitForTimeout(300);
  ok(await B.evaluate(()=>window.__marker===1&&!document.getElementById('setup').hidden)&&await T(B,'!S&&!NET.on'),'из партии вышли в меню без перезагрузки, партия сброшена');await w.ctx.close()}
 /* гость в ожидании выходит сам: место освобождается */
 {const w=await world({BM_FILL_SECONDS:60});const A=await w.open(),B=await w.open();
  await quick(A,'Хост');await waitT(A,'NET.on&&NET.host&&NET.pub');await quick(B,'Боря');await waitT(B,'NET.seats&&NET.seats.list.filter(Boolean).length===2');
  await B.click('#netBack');ok(await waitT(A,'NET.seats.list.filter(Boolean).length===1',8000),'гость вышел из ожидания: место освободилось у хозяина');await A.waitForTimeout(400);ok((await stored(A,await T(A,'NET.code'))).free_seats===3,'free_seats вернулся к 3');await w.ctx.close()}
 ok(errs.length===0,'консоль без ошибок',errs.slice(0,3));
 await b.close();srv.close();console.log(bad?'LOBBY НЕ ПРОЙДЕН: '+bad:'lobby пройден');process.exit(bad?1:0)})();
