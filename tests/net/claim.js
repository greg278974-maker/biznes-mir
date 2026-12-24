// Этап 24: перехват хоста (LocalTransport, вкладки одного браузера). Хост «молчит»: его записи в комнату подменены пустышкой (для остальных это то же, что замершая вкладка); «оживает»: запись возвращается. LocalTransport, вкладки одного браузера. node net/watch.js (из папки tests)
// Сроки сокращены переменными BM_TURN_SECONDS=3, BM_TURN_EXTRA=1, BM_ABSENT_SECONDS=4, BM_PING_SECONDS=1, BM_FILL_SECONDS=30.
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.join(__dirname,'..','..');const PF=process.env.BM_PLATFORM||'';const DIST=PF?'dist-pikabu-test':'dist-test';
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'};
const OUT=path.join(__dirname,'..','shots','after24');fs.mkdirSync(OUT,{recursive:true});
const serve=()=>new Promise(ok=>{const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,DIST,u);if(!f.startsWith(path.join(ROOT,DIST))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,()=>ok({url:'http://localhost:'+s.address().port+'/',close:()=>s.close()}))});
let bad=0;const ok=(c,m,x)=>{console.log((c?'ОК ':'СБОЙ ')+m+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 const world=async(w=1300,h=950)=>{const ctx=await b.newContext({viewport:{width:w,height:h}});
  const open=async(o)=>{o=o||{};const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
   if(o.step!==undefined)await p.addInitScript(s=>{window.__step=s},o.step);
   await p.addInitScript(()=>{window.BM_BEAT_SECONDS=1;window.BM_PING_SECONDS=1;window.BM_CLAIM_SECONDS=3;window.BM_CLAIM_STEP=window.__step===undefined?3:window.__step;window.BM_HOSTSILENT_SECONDS=2;window.BM_LOST_SECONDS=14;window.BM_STALE_SECONDS=14;window.BM_FILL_SECONDS=30;localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}))});
   await p.route(/(eponesh|gamepush).com/,r=>r.abort());await p.goto(srv.url+'?local');await p.waitForFunction(()=>typeof window.__t==='function',null,{timeout:15000});return p};
  return{ctx,open}};
 const T=(p,c)=>p.evaluate(x=>window.__t(x),c);

 const start3=async(w,o)=>{o=o||{};const A=await w.open(),B=await w.open({step:o.step}),C=o.three?await w.open({step:o.step}):null;
  await A.click('#netBtn');await A.fill('#netName','Хост');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
  const join=async(P,name,seat)=>{await P.click('#netBtn');await P.fill('#netName',name);await P.fill('#netCode',code);await P.click('#netFind');await P.waitForSelector('[data-seat]');await P.fill('#netSeatName',name);await P.click('[data-seat="'+seat+'"]')};
  await join(B,'Гость',1);if(C)await join(C,'Третий',2);
  await A.waitForFunction(n=>window.__t('NET.seats.list.filter(Boolean).length')>=n,o.three?3:2);await A.click('#netStart');await A.waitForFunction(()=>window.__t('!!S'));await B.waitForFunction(()=>window.__t('!!S&&NET.me!==null'));if(C)await C.waitForFunction(()=>window.__t('!!S&&NET.me!==null'));
  /* ход не у хоста и не у гостей: пусть играют боты; таймеры хода гостей замораживаем большим сроком */
  return{A,B,C,code}};
 const freeze=A=>T(A,'(()=>{window.__upd=NET.t.update;NET.t.update=async()=>{};0})()');const revive=A=>T(A,'(()=>{NET.t.update=window.__upd;0})()');
 const isHost=P=>T(P,'NET.host');const waitT=(P,c,ms=20000)=>P.waitForFunction(x=>window.__t(x),c,{timeout:ms}).then(()=>true,()=>false);
 const room=(P,code)=>P.evaluate(c=>JSON.parse(localStorage.getItem('bm-room-'+c)),code);

 /* 1. хост молчит, единственный гость становится хостом, партия идёт до конца */
 {const w=await world();const {A,B,code}=await start3(w);await B.waitForTimeout(500);
  ok(!await isHost(B),'до молчания гость не хост');
  await freeze(A);
  ok(await waitT(B,'NET.host===true',25000),'хост молчит: гость стал ведущим');
  ok(await T(B,'S.ps[0].bot===true&&NET.seats.list[0].rep===true&&NET.seats.list[0].name==="Хост"'),'место старого хоста у бота, имя сохранено, пометка rep');
  ok(await T(B,'S.log.some(t=>/Создатель комнаты ушёл, ведущим стал Гость\\./.test(t))'),'в журнале: «Создатель комнаты ушёл, ведущим стал Гость.»');
  await B.waitForFunction(c=>{const r=JSON.parse(localStorage.getItem('bm-room-'+c));return r&&r.seats&&r.seats.host},code,{timeout:8000}).catch(()=>{});
  const r1=await room(B,code);ok(r1.host_uid===await T(B,'NET.uid')&&r1.seats.host&&r1.seats.host.uid===r1.host_uid,'в строке комнаты host_uid и seats.host указывают на нового хоста');
  ok(await waitT(B,'S.round>1||S.turn!==0',30000),'партия идёт дальше (ходят боты)');
  await T(B,'endGame()');ok(await waitT(B,'S.over===true',8000),'партия дошла до конца');
  await B.screenshot({path:OUT+'/claim-new-host.png'});
  ok(errs.length===0,'ошибок консоли нет',errs);await w.ctx.close()}

 /* 2. двое гостей пытаются одновременно (шаг очереди 0): ровно один хост */
 {const w=await world();const {A,B,C}=await start3(w,{three:true,step:0});await freeze(A);
  ok(await waitT(B,'NET.host===true',25000)||await waitT(C,'NET.host===true',2000),'один из гостей стал ведущим');await B.waitForTimeout(3500);
  const hb=await isHost(B),hc=await isHost(C);ok(hb!==hc,'ведущий ровно один (B='+hb+', C='+hc+')');
  const loser=hb?C:B;ok(await waitT(loser,'S.log.some(t=>/ведущим стал/.test(t))',10000),'проигравший остался гостем и получил снимок нового хоста');
  ok(await T(loser,'S.ps[0].bot===true'),'у него место старого хоста тоже у бота');
  ok(errs.length===0,'ошибок консоли нет',errs);await w.ctx.close()}

 /* 3. старый хост оживает после перехвата, 5. ход был у старого хоста */
 {const w=await world();const {A,B,code}=await start3(w);
  await T(A,"(()=>{S.turn=0;S.phase='roll';S.again=false;S.debts=[];S.offer=null;S.msg='';render();netPublish()})()");await A.waitForTimeout(400);
  await freeze(A);ok(await waitT(B,'NET.host===true',25000),'гость перехватил хоста');
  ok(await waitT(B,'S.turn!==0',30000),'ход старого хоста доиграл бот, зависания нет (ход перешёл)');
  const hostBefore=(await room(B,code)).host_uid,ver=(await room(B,code)).version;
  await revive(A);await A.waitForTimeout(3500);
  ok(await A.evaluate(()=>/Вас заменил бот/.test(document.getElementById('netbody').innerText)&&!!document.querySelector('#netBack')),'старый хост получил окно «Вас заменил бот» с кнопкой «В меню»');
  ok(!await isHost(A)&&await isHost(B),'двух хостов нет: у старого NET.host=false, у нового true');
  const r2=await room(B,code);ok(r2.host_uid===hostBefore,'host_uid не вернулся к старому хосту');
  await A.waitForTimeout(2500);const r3=await room(B,code);ok(r3.host_uid===hostBefore&&r3.version>=ver&&!(r3.state&&r3.state.ps&&!r3.state.ps[0].bot),'старый хост больше не публикует: место 0 так и осталось у бота');
  await A.screenshot({path:OUT+'/claim-old-host.png'});
  ok(errs.length===0,'ошибок консоли нет',errs);await w.ctx.close()}

 /* 4. людей, кроме хоста, нет (гость заменён ботом): перехвата нет, конец партии как прежде */
 {const w=await world();const {A,B}=await start3(w);await T(B,'(()=>{window.__claims=0;const t=NET.t,o=t.claimHost;t.claimHost=async c=>{window.__claims++;return o.call(t,c)};S.ps[NET.me].bot=true;0})()');
  await freeze(A);await B.waitForTimeout(8000);
  ok(await T(B,'window.__claims')===0&&!await isHost(B),'гость-бот перехват не пробует');
  ok(await B.waitForFunction(()=>/Создатель партии не отвечает\. Партия завершена\./.test(document.getElementById('netbody').innerText),null,{timeout:15000}).then(()=>true,()=>false),'конец партии как прежде, честный текст');await w.ctx.close()}

 /* 6. идемпотентность: одно действие с одним id дважды */
 {const w=await world();const {A,B}=await start3(w);
  await T(A,"(()=>{clearTimeout(botAct.w);clearTimeout(botAct.end);botAct.end=0;S.over=false;S.debts=[];S.trq=null;S.au=null;S.offer=null;S.again=false;S.dbl=0;S.turn=1;S.phase='roll';S.msg='';S.ps[1].cash=1500;render();netPublish()})()");await A.waitForTimeout(600);
  const i=await T(A,'OWN[0]');const sh0=(await T(A,'S.ps[1].sh['+i+']||0'));
  const send=a=>B.evaluate(a=>window.__t("NET.t.send(NET.code,NET.me,"+JSON.stringify(a)+")"),a);
  await send({t:'shares',i,n:1,mid:'dup-1'});await send({t:'shares',i,n:1,mid:'dup-1'});await A.waitForTimeout(700);
  ok(await T(A,'S.ps[1].sh['+i+']||0')===sh0+1,'одно действие дважды с одним id применено один раз',await T(A,'S.ps[1].sh['+i+']||0'));
  await send({t:'shares',i,n:1,mid:'dup-2'});await A.waitForTimeout(700);ok(await T(A,'S.ps[1].sh['+i+']||0')===sh0+2,'другое действие (другой id) применяется');
  ok(errs.length===0,'ошибок консоли нет',errs);await w.ctx.close()}
 await b.close();srv.close();console.log(bad?'ПРОВАЛ: '+bad:'claim пройден');process.exit(bad?1:0)})();
