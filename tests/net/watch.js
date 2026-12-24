// Этап 17: таймер хода, замена ушедшего ботом, живые боты, список комнат и счётчик. LocalTransport, вкладки одного браузера. node net/watch.js (из папки tests)
// Сроки сокращены переменными BM_TURN_SECONDS=3, BM_TURN_EXTRA=1, BM_ABSENT_SECONDS=4, BM_PING_SECONDS=1, BM_FILL_SECONDS=30.
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.join(__dirname,'..','..');const PF=process.env.BM_PLATFORM||'';const DIST=PF?'dist-pikabu-test':'dist-test';
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'};
const OUT=path.join(__dirname,'..','shots','after17');fs.mkdirSync(OUT,{recursive:true});
const serve=()=>new Promise(ok=>{const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,DIST,u);if(!f.startsWith(path.join(ROOT,DIST))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,()=>ok({url:'http://localhost:'+s.address().port+'/',close:()=>s.close()}))});
let bad=0;const ok=(c,m,x)=>{console.log((c?'ОК ':'СБОЙ ')+m+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 const world=async(w=1300,h=950)=>{const ctx=await b.newContext({viewport:{width:w,height:h}});
  const open=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
   await p.addInitScript(()=>{window.BM_TURN_SECONDS=3;window.BM_TURN_EXTRA=1;window.BM_ABSENT_SECONDS=4;window.BM_PING_SECONDS=1;window.BM_FILL_SECONDS=30;localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}));localStorage.setItem('bm-arch',JSON.stringify([{id:'old',fin:true,rounds:8}]))/* опытный игрок: обычный стол, не стол новичков */});
   await p.route(/(eponesh|gamepush).com/,r=>r.abort());await p.goto(srv.url+'?local');await p.waitForFunction(()=>typeof window.__t==='function',null,{timeout:15000});return p};
  return{ctx,open}};
 const T=(p,c)=>p.evaluate(x=>window.__t(x),c);
 const start=async(w)=>{const A=await w.open(),B=await w.open();
  await A.click('#netBtn');await A.fill('#netName','Хост');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
  await B.click('#netBtn');await B.fill('#netName','Гость');await B.fill('#netCode',code);await B.click('#netFind');await B.waitForSelector('[data-seat]');await B.fill('#netSeatName','Гость');await B.click('[data-seat="1"]');
  await A.waitForFunction(()=>window.__t('!!NET.seats.list[1]'));await A.click('#netStart');await A.waitForFunction(()=>window.__t('!!S'));await B.waitForFunction(()=>window.__t('!!S&&NET.me!==null'));return{A,B,code}};

 /* 1. таймер, два пропуска, замена, имена ботов */
 {const w=await world();const {A,B}=await start(w);await A.waitForTimeout(800);
  const names=await T(A,'S.ps.map(p=>p.name)');ok(new Set(names).size===4&&names.slice(2).every(n=>!/^Бот /.test(n)),'имена ботов из списка, без повторов и без слова «Бот» в имени',names);
  ok(await A.evaluate(()=>document.querySelectorAll('#psum .bb').length)===2&&await A.evaluate(()=>document.querySelector('#psum .bb').title.length>5),'у двух ботов мелкая метка «бот» с подсказкой');
  /* ход гостя: компания и деньги, бот-часы остановлены, чтобы за гостя играл только таймер */
  await T(A,"clearTimeout(botAct.w);clearTimeout(botAct.end);botAct.end=0;S.over=false;S.debts=[];S.trq=null;S.au=null;S.offer=null;S.again=false;S.dbl=0;S.own={5:{o:1,br:0,m:false}};S.ps[1].cash=1200;S.turn=1;S.phase='roll';S.msg='';render();netPublish();0");
  const spin0=await T(A,'S.spin?S.spin.n:0');
  await B.waitForFunction(()=>{const e=document.getElementById('netTm');return e&&!e.hidden&&/Ваше время/.test(e.textContent)},null,{timeout:5000});ok(true,'у гостя виден отсчёт «Ваше время»');
  await B.screenshot({path:OUT+'/timer-guest.png'});
  let warn=false;for(let i=0;i<30&&!warn;i++){warn=await B.evaluate(()=>document.getElementById('netTm').classList.contains('warn'));if(!warn)await B.waitForTimeout(100)}ok(warn,'последние секунды: красная подсветка');
  await A.waitForFunction(s=>window.__t('(S.spin?S.spin.n:0)')>s,spin0,{timeout:8000}).catch(()=>{});
  ok(await T(A,'(S.spin?S.spin.n:0)')>spin0&&await T(A,"S.log.some(t=>/Гость не успел/.test(t))")&&await T(A,'NET.miss[1]')===1,'время вышло: хост сам бросил кубики, первый пропуск записан',[await T(A,'NET.miss[1]'),await T(A,'S.log.slice(0,3)')]);
  ok(await T(A,'S.ps[1].bot')===false,'после одного пропуска место ещё за человеком');
  /* второй пропуск подряд: ждём замены */
  await A.waitForFunction(()=>window.__t('S.ps[1].bot===true'),null,{timeout:20000}).catch(()=>{});
  ok(await T(A,'S.ps[1].bot'),'два пропуска подряд: место перешло боту');
  ok(await T(A,'S.own[5]&&S.own[5].o===1')&&await T(A,'S.ps[1].cash')>0&&await T(A,'S.ps[1].name')==='Гость','компания и деньги сохранены, имя прежнее',[await T(A,'S.own[5]'),await T(A,'S.ps[1].cash')]);
  await B.waitForFunction(()=>/Вас заменил бот/.test(document.getElementById('netbody').innerText),null,{timeout:6000}).catch(()=>{});
  ok(await B.evaluate(()=>!document.getElementById('netov').hidden&&/Вас заменил бот/.test(document.getElementById('netbody').innerText)),'гостю показано «Вас заменил бот»');await B.screenshot({path:OUT+'/replaced.png'});
  ok(await T(A,"S.log.some(t=>/место перешло боту/.test(t))")&&await T(A,'NET.seats.list[1].rep===true'),'в журнале запись, место помечено как занятое ботом');
  await w.ctx.close()}

 /* 2. гость закрыл вкладку: ни хода, ни сигнала дольше BM_ABSENT_SECONDS */
 {const w=await world();const {A,B}=await start(w);await A.waitForTimeout(600);
  await T(A,"clearTimeout(botAct.w);clearTimeout(botAct.end);botAct.end=0;S.over=false;S.debts=[];S.trq=null;S.au=null;S.offer=null;S.own={5:{o:1,br:0,m:false}};S.ps[1].cash=900;S.turn=0;S.phase='roll';S.msg='';render();netPublish();0");
  ok(await T(A,'NET.miss[1]|0')===0,'до ухода гостя пропусков нет');await B.close();const t0=Date.now();
  await A.waitForFunction(()=>window.__t('S.ps[1].bot===true'),null,{timeout:15000}).catch(()=>{});
  ok(await T(A,'S.ps[1].bot')&&Date.now()-t0>3000,'вкладка гостя закрыта: через время отсутствия место у бота ('+Math.round((Date.now()-t0)/1000)+' с)');
  ok(await T(A,'S.own[5]&&S.own[5].o===1&&S.ps[1].cash>0'),'у заменённого сохранены компания и деньги');
  ok(await T(A,"S.log.some(t=>/нет связи/.test(t))"),'причина в журнале: нет связи');await w.ctx.close()}

 /* 3. список открытых комнат и счётчик */
 {const w=await world();const A=await w.open(),B=await w.open(),C=await w.open();
  await A.waitForTimeout(1800);ok(await A.evaluate(()=>{const e=document.getElementById('onl');return !e.hidden&&/Сейчас играют: 0/.test(e.textContent)}),'в меню строка «Сейчас играют: 0»');
  await A.click('#netBtn');await A.click('#netOpenRooms');await A.fill('#netName','Первый');await A.waitForSelector('#netRooms:not([hidden])');
  ok(await A.evaluate(()=>/Открытых комнат пока нет/.test(document.getElementById('netRooms').innerText)),'пустой список: подсказка вместо комнат');
  await A.click('#netQGo');await A.waitForFunction(()=>window.__t('NET.on&&NET.host&&NET.pub'),null,{timeout:15000});await A.waitForTimeout(900);
  await B.click('#netBtn');await B.click('#netOpenRooms');await B.fill('#netName','Второй');await B.waitForSelector('#netRooms .nr');await B.waitForTimeout(300);
  const row=await B.evaluate(()=>document.querySelector('#netRooms .nr').innerText);
  ok(/Комната [A-Z2-9]{4}: людей 1, свободно 3/.test(row)&&/до старта \d+ с/.test(row)&&/Сейчас играют: 1/.test(await B.evaluate(()=>document.getElementById('netRooms').innerText)),'список: код, людей 1, свободно 3, таймер до старта, счётчик 1',row);
  await B.screenshot({path:OUT+'/quick-search.png'});
  await B.click('#netRooms [data-room]');await B.waitForFunction(()=>window.__t('NET.on&&!NET.host&&NET.seats&&NET.seats.list.some(x=>x&&x.name==="Второй")'),null,{timeout:12000});
  ok(true,'кнопка «Войти» посадила второго игрока');await A.waitForTimeout(1200);
  await C.click('#netBtn');await C.click('#netOpenRooms');await C.waitForSelector('#netRooms .nr');await C.waitForTimeout(300);
  const row2=await C.evaluate(()=>document.querySelector('#netRooms .nr').innerText),cnt=await C.evaluate(()=>document.getElementById('netRooms').innerText);
  ok(/людей 2, свободно 2/.test(row2)&&/Сейчас играют: 2/.test(cnt),'после входа второго: людей 2, свободно 2, счётчик 2',[row2,cnt]);
  /* обновление раз в 5 секунд */
  await T(A,"NET.seats.list[NET.seats.list.findIndex(x=>!x)]={name:'Третий',uid:'X1',skin:'',avatar:0,total:0};netPublish();0");await C.waitForFunction(()=>{const e=document.querySelector('#netRooms .nr');return !!e&&/людей 3, свободно 1/.test(e.innerText)},null,{timeout:12000}).catch(()=>{});
  {const rt=await C.evaluate(()=>{const e=document.querySelector('#netRooms .nr');return e?e.innerText:'нет строки: '+document.getElementById('netRooms').innerText});ok(/людей 3, свободно 1/.test(rt),'список обновился сам (раз в 5 с)',rt)}
  /* старт партии: комната пропадает из списка, счётчик остаётся */
  await T(A,"netStart();0");await A.waitForTimeout(800);await C.waitForTimeout(5600);
  ok(await C.evaluate(()=>!document.querySelector('#netRooms .nr')&&/Сейчас играют: \d/.test(document.getElementById('netRooms').innerText)),'начатая комната ушла из списка, игроки остались в счётчике');
  await w.ctx.close()}

 /* 4. без функций в базе список прячется: транспорт отвечает null */
 {const w=await world();const A=await w.open();await A.evaluate(()=>{});
  await T(A,"(()=>{const t=netTransport();t.listPublicRooms=async()=>null;t.onlinePlayers=async()=>null;return 0})()");
  await A.click('#netBtn');await A.click('#netOpenRooms');await A.waitForTimeout(600);ok(await A.evaluate(()=>document.getElementById('netRooms').hidden),'функций в базе нет: блок списка спрятан, ничего не сломано');
  await A.waitForTimeout(1200);await T(A,'netCounter()');ok(await A.evaluate(()=>document.getElementById('onl').hidden),'строка «Сейчас играют» спрятана');await w.ctx.close()}

 /* 5. вёрстка: нет прокрутки на 1280x720, 390x844, 360x740 */
 for(const [W,H] of [[1280,720],[390,844],[360,740]]){const w=await world(W,H);const A=await w.open();
  await A.click('#netBtn');await A.click('#netOpenRooms');await A.waitForTimeout(500);const sc=await A.evaluate(()=>{const d=document.getElementById('netbody');return{doc:document.documentElement.scrollHeight>innerHeight+1,box:d.scrollHeight>d.clientHeight+1&&getComputedStyle(d).overflowY==='visible'}});
  ok(!sc.doc,W+'x'+H+': экран «Быстрый поиск» без прокрутки страницы',sc);await A.screenshot({path:OUT+'/quick-'+W+'x'+H+'.png'});await w.ctx.close()}
 ok(errs.length===0,'ошибок консоли нет',errs.slice(0,3));
 await b.close();srv.close();console.log(bad?'NET WATCH НЕ ПРОЙДЕН: '+bad:'net watch пройден');process.exit(bad?1:0)})();
