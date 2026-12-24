// Этап 23: хост молчит (в фоне): плашка у гостя, сроки 150 и 120 с, новый текст конца. Часы гостя управляются Playwright clock. LocalTransport, вкладки одного браузера. node net/watch.js (из папки tests)
// Сроки сокращены переменными BM_TURN_SECONDS=3, BM_TURN_EXTRA=1, BM_ABSENT_SECONDS=4, BM_PING_SECONDS=1, BM_FILL_SECONDS=30.
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.join(__dirname,'..','..');const PF=process.env.BM_PLATFORM||'';const DIST=PF?'dist-pikabu-test':'dist-test';
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'};
const OUT=path.join(__dirname,'..','shots','after23');fs.mkdirSync(OUT,{recursive:true});
const serve=()=>new Promise(ok=>{const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,DIST,u);if(!f.startsWith(path.join(ROOT,DIST))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,()=>ok({url:'http://localhost:'+s.address().port+'/',close:()=>s.close()}))});
let bad=0;const ok=(c,m,x)=>{console.log((c?'ОК ':'СБОЙ ')+m+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 const world=async(w=1300,h=950)=>{const ctx=await b.newContext({viewport:{width:w,height:h}});
  const open=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
   await p.addInitScript(()=>{window.BM_FILL_SECONDS=30;localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}))});
   await p.route(/(eponesh|gamepush).com/,r=>r.abort());await p.goto(srv.url+'?local');await p.waitForFunction(()=>typeof window.__t==='function',null,{timeout:15000});return p};
  return{ctx,open}};
 const T=(p,c)=>p.evaluate(x=>window.__t(x),c);
 const start=async(w)=>{const A=await w.open(),B=await w.open();
  await A.click('#netBtn');await A.fill('#netName','Хост');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
  await B.click('#netBtn');await B.fill('#netName','Гость');await B.fill('#netCode',code);await B.click('#netFind');await B.waitForSelector('[data-seat]');await B.fill('#netSeatName','Гость');await B.click('[data-seat="1"]');
  await A.waitForFunction(()=>window.__t('!!NET.seats.list[1]'));await A.click('#netStart');await A.waitForFunction(()=>window.__t('!!S'));await B.waitForFunction(()=>window.__t('!!S&&NET.me!==null'));return{A,B,code}};

 /* гость открывается с управляемыми часами; хост закрывается (молчит), «снимок» имитируем вызовом netBeatSeen */
 const guestWorld=async()=>{const w=await world();const A=await w.open();const B=await w.ctx.newPage();B.on('pageerror',e=>errs.push(e.message));
  await B.addInitScript(()=>{window.BM_FILL_SECONDS=30;localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}))});
  await B.clock.install({time:Date.now()});await B.route(/(eponesh|gamepush).com/,r=>r.abort());await B.goto(srv.url+'?local');await B.clock.resume();
  await B.waitForFunction(()=>typeof window.__t==='function',null,{timeout:15000});
  await A.click('#netBtn');await A.fill('#netName','Хост');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
  await B.click('#netBtn');await B.fill('#netName','Гость');await B.fill('#netCode',code);await B.click('#netFind');await B.waitForSelector('[data-seat]');await B.fill('#netSeatName','Гость');await B.click('[data-seat="1"]');
  await A.waitForFunction(()=>window.__t('!!NET.seats.list[1]'));await A.click('#netStart');await A.waitForFunction(()=>window.__t('!!S'));await B.waitForFunction(()=>window.__t('!!S&&NET.me!==null'));
  await B.evaluate(()=>window.__t('NET.t.claimHost=async()=>false;0'));/* этап 24: перехват отклонён базой, остаётся ожидание и конец по сроку */
  await A.close();return{B,w}};
 const note=B=>B.evaluate(()=>{const e=document.getElementById('netWait');return e&&e.classList.contains('on')?e.textContent:''});
 {const {B}=await guestWorld();
  ok(await T(B,'netLostSec()')===150&&await T(B,'netStaleSec()')===120&&await T(B,'netWaitSec()')===15,'сроки: 150 с в партии, 120 с в ожидании, плашка с 15 с');
  await B.clock.fastForward(10000);ok(await note(B)==='','на 10 с молчания плашки нет',await note(B));
  await B.clock.fastForward(6000);const n1=await note(B);ok(/^Создатель комнаты не отвечает\. Передаём управление\.\.\. \(ещё \d+ с\)$/.test(n1)&&+n1.match(/ещё (\d+)/)[1]<=10,'после 15 с молчания «Передаём управление» с отсчётом до своей попытки (не больше 10 с): '+n1,n1);
  const box=await B.evaluate(()=>{const e=document.getElementById('netWait'),c=getComputedStyle(e);return{pe:c.pointerEvents,btn:e.querySelectorAll('button,a,input').length}});ok(box.pe==='none'&&box.btn===0,'плашка без кнопок, клики проходят сквозь неё',box);
  await B.screenshot({path:OUT+'/wait-guest.png'});
  await B.clock.fastForward(84000);await B.waitForTimeout(300);await B.clock.fastForward(1500);const n2=await note(B);ok(/^Создатель комнаты не отвечает\. Ждём\.\.\. \(ещё \d+ с\)$/.test(n2),'после неудачной попытки: «Ждём» с отсчётом до конца партии: '+n2,n2);ok(/ещё (4|5|6|7)\d с/.test(n2)||/ещё \d+ с/.test(n2)&&/\(ещё 5\d с\)/.test(n2),'на 100 с молчания: партия не закрыта, плашка идёт, осталось около 50 с: '+n2,n2);
  ok(!/Партия завершена/.test(await B.evaluate(()=>document.getElementById('netbody')?document.getElementById('netbody').innerText:'')),'на 100 с комната не закрыта');
  await T(B,'netBeatSeen()');await B.clock.fastForward(1500);ok(await note(B)==='','пришёл снимок: плашка пропала сама',await note(B));
  ok(await T(B,'!!S&&!S.over&&!NET.dead'),'партия продолжается');
  await B.clock.fastForward(160000);const txt=await B.evaluate(()=>document.getElementById('netbody').innerText);
  ok(/Создатель партии не отвечает\. Партия завершена\./.test(txt)&&!/вышел/.test(txt),'после 160 с молчания: «Создатель партии не отвечает. Партия завершена.»',txt);
  ok(await note(B)==='','после конца плашки нет');
  ok(errs.length===0,'ошибок консоли нет',errs);await B.close()}
 /* экран ведущего не гаснет (wakeLock подменён), подсказка ведущему на мобильном один раз */
 {const w=await world(390,844);await w.ctx.addInitScript(()=>{window.__wl={req:0,rel:0};Object.defineProperty(navigator,'wakeLock',{configurable:true,value:{request:async()=>{window.__wl.req++;const l=new EventTarget();l.release=async()=>{window.__wl.rel++};return l}}})});
  const {A,B}=await start(w);await A.waitForTimeout(600);
  ok(await A.evaluate(()=>window.__wl.req)>=1,'ведущий запросил wakeLock screen',await A.evaluate(()=>window.__wl));
  ok(await B.evaluate(()=>window.__wl.req)===0,'гость экран не держит');
  const hint=await A.evaluate(()=>{const e=document.getElementById('netHostHint');return e&&e.classList.contains('on')?e.textContent:''});ok(hint==='Вы ведущий. Не сворачивайте игру надолго, иначе гости потеряют связь.','подсказка ведущему на мобильном: '+hint,hint);
  ok(await A.evaluate(()=>document.querySelectorAll('#netHostHint button,#netHostHint a').length)===0&&await A.evaluate(()=>getComputedStyle(document.getElementById('netHostHint')).pointerEvents)==='none','подсказка не модальная, без кнопок');
  await A.evaluate(()=>{Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'visible'});document.dispatchEvent(new Event('visibilitychange'))});await A.waitForTimeout(200);
  await T(A,'netLeave()');await A.waitForTimeout(300);ok(await A.evaluate(()=>window.__wl.rel)>=1,'при выходе из комнаты wakeLock отпущен',await A.evaluate(()=>window.__wl));
  ok(errs.length===0,'ошибок консоли нет',errs)}
 await b.close();srv.close();console.log(bad?'ПРОВАЛ: '+bad:'wait пройден');process.exit(bad?1:0)})();
