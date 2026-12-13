// Сетевые сценарии окон: аукцион с гостем, сделки гостя (с ботом и с хостом, принять и отклонить), долг гостя. LocalTransport, три вкладки одного браузера (хост, гость).
// После каждого сценария состояние у хоста и гостя должно совпасть.  node net/scenarios.js (из папки tests)
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.join(__dirname,'..','..');const DIST='dist-test';
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const serve=()=>new Promise(ok=>{const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,DIST,u);if(!f.startsWith(path.join(ROOT,DIST))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,()=>ok({url:'http://localhost:'+s.address().port+'/',close:()=>s.close()}))});
let bad=0;const ok=(c,m,x)=>{console.log((c?'ОК ':'СБОЙ ')+m+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
const SIG="JSON.stringify([S.ps.map(p=>[p.cash,p.pos,p.out]),S.own,S.phase,S.turn,S.debts||[],S.au?[S.au.i,S.au.bid,S.au.cur]:null,S.trq?1:0])";
(async()=>{require('child_process').execSync('npx vite build --outDir '+DIST,{cwd:ROOT,env:{...process.env,BM_TEST:'1'},stdio:'ignore'});
 const srv=await serve();const b=await chromium.launch({channel:'msedge'});const ctx=await b.newContext({viewport:{width:1300,height:950}});const errs=[];
 const open=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));await p.addInitScript(()=>{localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}))});await p.goto(srv.url+'?local');return p};
 const T=(p,c)=>p.evaluate(x=>window.__t(x),c);
 const A=await open(),B=await open();
 await A.click('#netBtn');await A.fill('#netName','Хост');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
 await B.click('#netBtn');await B.fill('#netName','Гость');await B.fill('#netCode',code);await B.click('#netFind');await B.waitForSelector('[data-seat]');await B.fill('#netSeatName','Гость');await B.click('[data-seat="1"]');
 await A.waitForFunction(()=>window.__t('!!NET.seats.list[1]'));await A.click('#netStart');await A.waitForFunction(()=>window.__t('!!S'));await B.waitForFunction(()=>window.__t('!!S&&NET.me!==null'));
 ok(await T(B,'NET.me')===1&&await T(A,'S.ps.length')===4,'комната: хост (0), гость (1), два бота');
 await A.waitForTimeout(1500);
 /* остановить ботов и таймеры на время сценариев: ход всегда у выбранного человека */
 const calm=async(turn,own)=>{await T(A,"clearTimeout(botAct.w);clearTimeout(botAct.end);botAct.end=0;S.over=false;S.debts=[];S.trq=null;S.au=null;S.offer=null;S.again=false;S.dbl=0;S.trades=0;S.lastTr={};S.ps.forEach(p=>{p.cash=1500;p.out=false});S.own="+JSON.stringify(own)+";S.turn="+turn+";S.phase='roll';S.msg='';render();netPublish();0");await A.waitForTimeout(500)};
 const same=async(name)=>{let a,c;for(let i=0;i<40;i++){await A.waitForTimeout(150);a=await T(A,SIG);c=await T(B,SIG);if(a===c)break}ok(a===c,name+': состояние у хоста и гостя одинаковое',[a,c])};
 const modalOn=(p,sel)=>p.evaluate(s=>!document.getElementById('modal').hidden&&!!document.querySelector(s),sel);
 const wait=async(p,fn,ms=6000)=>{try{await p.waitForFunction(fn,null,{timeout:ms});return true}catch(e){return false}};
 /* 1. сделка гостя с ботом: принять (отдаёт компанию даром), отклонить (просит чужую даром) */
 await calm(1,{1:{o:1,br:0},39:{o:2,br:0}});
 await T(B,"tradeUI(S.ps[1],S.ps[2]);0");ok(await modalOn(B,'#trGo'),'гость: окно сделки с ботом открылось');
 await B.check('[data-k=b][value="1"]');await B.click('#trGo');
 ok(await wait(B,()=>window.__t('S.own[1]&&S.own[1].o===2')),'сделка гостя с ботом принята: компания у бота');await B.waitForTimeout(400);ok(!await modalOn(B,'#trGo'),'окно сделки закрылось после принятия');await same('сделка с ботом (принята)');
 await calm(1,{1:{o:1,br:0},39:{o:2,br:0}});
 await T(B,"tradeUI(S.ps[1],S.ps[2]);0");await B.check('[data-k=a][value="39"]');await B.click('#trGo');await B.waitForTimeout(1500);
 ok(await T(A,'S.own[39].o')===2&&await T(A,'S.own[1].o')===1,'сделка с ботом отклонена: владельцы прежние');ok(await modalOn(B,'#trRes')&&(await B.textContent('#trRes')).length>0,'гостю показан отказ в окне сделки',await B.textContent('#trRes').catch(()=>'-'));await same('сделка с ботом (отклонена)');
 /* 2. сделка гостя с хостом: хост принимает, потом отклоняет */
 for(const yes of [true,false]){
  await calm(1,{1:{o:1,br:0},39:{o:0,br:0}});
  await T(B,"tradeUI(S.ps[1],S.ps[0]);0");await B.check('[data-k=b][value="1"]');await B.click('#trGo');
  ok(await wait(A,()=>document.querySelector('#modal #taOk')&&!document.getElementById('modal').hidden),'хост получил предложение гостя ('+(yes?'принять':'отклонить')+')');
  await A.click(yes?'#taOk':'#taNo');await A.waitForTimeout(800);
  ok(await T(A,'S.own[1].o')===(yes?0:1),'сделка гостя с хостом '+(yes?'принята':'отклонена')+': владелец компании верный');await same('сделка гость-хост ('+(yes?'принята':'отклонена')+')')}
 /* 3. долг гостя: закладывает компанию, окно закрывается, долг погашен */
 await calm(1,{1:{o:1,br:0},3:{o:1,br:0}});
 await T(A,"S.ps[1].cash=-5;S.debts=[1];S.phase='end';render();netPublish();0");
 ok(await wait(B,()=>!document.getElementById('modal').hidden&&!!document.querySelector('#mbody .debt-row')),'гостю показано окно долга');
 const dmg=await B.$('#mbody [data-dmg]');if(dmg)await dmg.click();await B.waitForTimeout(1200);
 ok(await T(A,'S.debts.length')===0&&await T(A,'S.ps[1].cash')>=0,'долг гостя погашен закладом',[await T(A,'S.debts.length'),await T(A,'S.ps[1].cash')]);ok(!await modalOn(B,'#mbody .debt-row'),'окно долга у гостя закрылось');await same('долг гостя');
 /* 4. аукцион с гостем: гость отказывается от покупки, торгуются хост, гость, боты */
 await calm(1,{});await T(A,"S.ps[1].pos=1;S.phase='buy';S.offer=1;render();netPublish();0");
 ok(await wait(B,()=>!!document.querySelector('#acts [data-a=skip]:not([disabled])')),'гость видит кнопку отказа от покупки');
 await B.click('#acts [data-a=skip]');let sawG=false,sawH=false,steps=0;
 while(steps++<200&&await T(A,"S.phase==='auction'||!!S.au")){
  if(await modalOn(B,'#auUp')){sawG=true;await B.click('#auUp').catch(()=>{});await B.waitForTimeout(250);continue}
  if(await modalOn(A,'#auNo')){sawH=true;await A.click('#auNo').catch(()=>{});await A.waitForTimeout(250);continue}
  await A.waitForTimeout(200)}
 ok(steps<200,'аукцион завершился',steps);ok(sawG||sawH,'в аукционе участвовали живые игроки',[sawG,sawH]);await same('аукцион с гостем');
 ok(errs.length===0,'консоль без ошибок',errs.slice(0,3));
 await b.close();srv.close();console.log(bad?'NET SCENARIOS НЕ ПРОЙДЕНЫ: '+bad:'net scenarios пройдены');process.exit(bad?1:0)})();
