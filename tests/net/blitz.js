// Режим «Блиц»: комната из кнопки «Блиц 15 минут», метка в списке, быстрый поиск не смешивает режимы, партия идёт, таймер
// в сети и на одном устройстве. LocalTransport. node net/blitz.js (из папки tests)
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.join(__dirname,'..','..'),DIST='dist-test';
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'};
const serve=()=>new Promise(ok=>{const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,DIST,u);if(!f.startsWith(path.join(ROOT,DIST))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,()=>ok({url:'http://localhost:'+s.address().port+'/',close:()=>s.close()}))});
let bad=0;const ok=(c,m,x)=>{console.log((c?'ОК ':'СБОЙ ')+m+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
const OUT=path.join(__dirname,'..','shots','blitz');fs.mkdirSync(OUT,{recursive:true});
(async()=>{require('child_process').execSync('npx vite build --outDir '+DIST,{cwd:ROOT,env:{...process.env,BM_TEST:'1'},stdio:'ignore'});
 const srv=await serve(),b=await chromium.launch({channel:'msedge'}),errs=[];
 const T=(p,c)=>p.evaluate(x=>window.__t(x),c);
 const world=async(timing,size={width:1300,height:950})=>{const ctx=await b.newContext({viewport:size});
  const open=async(q='?local&events=1')=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
   await p.addInitScript(t=>{localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}));localStorage.setItem('bm-tut','0');Object.assign(window,t);localStorage.setItem('bm-arch',JSON.stringify([{id:'old',fin:true,rounds:8}]))},timing);
   await p.goto(srv.url+q);await p.waitForFunction(()=>typeof window.__t==='function');return p};
  return{ctx,open}};
 const waitT=async(p,js,ms=20000)=>{try{await p.waitForFunction(x=>{try{return !!window.__t(x)}catch(e){return false}},js,{timeout:ms});return true}catch(e){return false}};
 const press=async(p,sel,name)=>{await p.waitForTimeout(700);if(await p.evaluate(()=>!document.getElementById('netov').hidden&&!!document.getElementById('netYes')))await p.click('#netBack');await p.evaluate(n=>localStorage.setItem('bm-name',n),name);await p.click(sel)};

 /* открытые комнаты: кнопка, метка, раздельный поиск, партия */
 {const w=await world({BM_FILL_SECONDS:40});const A=await w.open(),B=await w.open(),C=await w.open();
  ok(await A.isVisible('#blitz')&&/Блиц, около 5 минут/.test(await A.textContent('#blitz')),'на главном экране кнопка «Блиц, около 5 минут»');
  const h=async s=>(await A.$eval(s,e=>e.getBoundingClientRect().height));ok(await h('#blitz')<await h('#netQuick'),'она не такая крупная, как «Быстрый старт»');
  await A.screenshot({path:OUT+'/home.png'});
  await press(A,'#blitz','Алиса');ok(await waitT(A,'NET.on&&NET.host&&NET.pub&&NET.seats.rounds===-1'),'создана публичная комната Блица');
  const code=await T(A,'NET.code');
  const D=await w.open();await D.evaluate(()=>{const y=document.getElementById('netBack');if(y&&!document.getElementById('netov').hidden)y.click()});await D.click('#netBtn');await D.click('#netOpenRooms');await D.waitForSelector('#netRooms .nr');
  ok(/Блиц/.test(await D.textContent('#netRooms .nr'))&&!!await D.$('#netRooms .bz'),'в списке открытых комнат метка «Блиц»');await D.screenshot({path:OUT+'/list.png'});
  await press(B,'#netQuick','Боря');ok(await waitT(B,'NET.on&&NET.host&&NET.seats.rounds!==-1'),'обычный быстрый старт не сажает в комнату Блица, а создаёт свою',await T(B,'[NET.code,NET.host]'));
  await press(C,'#blitz','Вика');ok(await waitT(C,'NET.on&&!NET.host&&NET.code==="'+code+'"&&NET.seats.list.filter(Boolean).length===2'),'кнопка Блица находит комнату Блица');
  await A.click('#netStart');ok(await waitT(A,'!!S&&S.blitz&&S.ps.length===4')&&await waitT(C,'!!S&&S.blitz&&NET.me!==null'),'партия Блица началась у хоста и гостя');
  const snap='JSON.stringify([S.seed,Object.keys(S.own).map(i=>[i,S.own[i].o]),S.goals.map(g=>g.k)])';
  ok(await T(A,'Object.keys(S.own).length')>=8&&await T(A,snap)===await T(C,snap),'стартовые компании и цели одинаковы у хоста и гостя');
  ok(await waitT(C,'!!(NET.seats.tm&&NET.seats.tm.end-Date.now()<=25500)'),'срок хода не больше 25 секунд',await T(C,'NET.seats.tm&&NET.seats.tm.end-Date.now()'));
  await C.screenshot({path:OUT+'/game-guest.png'});await w.ctx.close()}

 /* своя комната с длиной «Блиц», реванш и сокращённый срок: партия идёт сама по таймеру */
 {const w=await world({BM_BLITZ_TURN:2,BM_BLITZ_AUCTION:1});const A=await w.open(),B=await w.open();
  await A.click('#netBtn');await A.fill('#netName','Хост');await A.selectOption('#netRounds','-1');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
  await B.click('#netBtn');await B.fill('#netName','Гость');await B.fill('#netCode',code);await B.click('#netFind');await B.waitForSelector('[data-seat]');await B.fill('#netSeatName','Гость');await B.click('[data-seat="1"]');
  await A.waitForFunction(()=>window.__t('!!NET.seats.list[1]'));await A.click('#netStart');ok(await waitT(B,'!!S&&S.blitz&&NET.me!==null'),'комната с длиной «Блиц»: партия идёт');
  const k=await T(A,'S.round*100+S.turn+S.log.length');await A.waitForTimeout(6000);ok(await T(A,'S.round*100+S.turn+S.log.length')>k,'по истечении срока партия идёт дальше');
  await T(A,'endGame()');await A.waitForSelector('#rmLen');ok(await A.$eval('#rmLen',e=>e.value)==='-1','в реванше по умолчанию Блиц');
  /* при сроке 2 с хозяина уже мог заменить бот: закрываем это окно, как сделал бы человек */
  if(await A.isVisible('#netov'))await A.click('#netBack');
  await A.click('#rmGo');ok(await waitT(B,'!!S&&!S.over&&S.blitz'),'реванш тоже Блиц');await w.ctx.close()}

 /* одно устройство: тот же срок и безопасное действие по истечении */
 {const w=await world({BM_BLITZ_TURN:2,BM_BLITZ_AUCTION:1});const A=await w.open('?events=1');
  await A.evaluate(()=>{const s=document.getElementById('rounds');s.value='-1';s.dispatchEvent(new Event('change',{bubbles:true}))});await A.click('#go');ok(await waitT(A,'!!S&&S.blitz&&!NET.on'),'на одном устройстве запускается Блиц');
  ok(await waitT(A,'S.ps[S.turn].id===0||S.round>1')&&await waitT(A,'!document.getElementById("netTm").hidden'),'таймер хода показан');
  ok(await waitT(A,'S.log.some(x=>x.includes("не успел"))',30000),'по истечении выполнено действие по умолчанию');
  ok(await waitT(A,'S.round>=2',60000),'партия идёт дальше без нажатий');await A.screenshot({path:OUT+'/solo.png'});
  /* настройки открываем в свой ход и даём таймеру сработать вхолостую: ход не должен уйти */
  await A.waitForFunction(()=>window.__t("S.turn===0")&&/0:0[12]/.test(document.getElementById("netTm").textContent)&&!document.getElementById("netTm").hidden,null,{timeout:30000,polling:50});await A.click('#optBtn');const k1=await T(A,'S.round+":"+S.turn+":"+S.phase'),t1=await A.textContent('#netTm');await A.waitForTimeout(4000);
  ok(await A.isVisible('#optov')&&await A.textContent('#netTm')===t1&&await T(A,'S.round+":"+S.turn+":"+S.phase')===k1,'пока открыты настройки, отсчёт стоит',[k1,t1,await A.textContent('#netTm')]);
  await w.ctx.close()}
 /* подпись у галки кризисов зависит от длины партии */
 {const w=await world({});const A=await w.open();const hint=()=>A.textContent('#crisisHint'),pick=v=>A.evaluate(x=>{const s=document.getElementById('rounds');s.value=x;s.dispatchEvent(new Event('change',{bubbles:true}))},v);
  await pick('-1');ok(await hint()==='один кризис за партию','в Блице подпись «один кризис за партию»',await hint());await pick('12');ok(await hint()==='раз в 8-10 кругов','в обычной партии подпись прежняя',await hint());await w.ctx.close()}
 ok(errs.length===0,'консоль без ошибок',errs.slice(0,3));
 await b.close();srv.close();console.log(bad?'BLITZ НЕ ПРОЙДЕН: '+bad:'blitz пройден');process.exit(bad?1:0)})();
