// Сетевые сценарии окон: аукцион с гостем, сделки гостя (с ботом и с хостом, принять и отклонить), долг гостя, акции и продажа компании. LocalTransport, три вкладки одного браузера (хост, гость).
// После каждого сценария состояние у хоста и гостя должно совпасть.  node net/scenarios.js (из папки tests)
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.join(__dirname,'..','..');const PF=process.env.BM_PLATFORM||'';const DIST=PF?'dist-pikabu-test':'dist-test';
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'};
const serve=()=>new Promise(ok=>{const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,DIST,u);if(!f.startsWith(path.join(ROOT,DIST))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,()=>ok({url:'http://localhost:'+s.address().port+'/',close:()=>s.close()}))});
let bad=0;const ok=(c,m,x)=>{console.log((c?'ОК ':'СБОЙ ')+m+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
const SIG="JSON.stringify([S.ps.map(p=>[p.cash,p.pos,p.out]),S.own,S.phase,S.turn,S.debts||[],S.au?[S.au.i,S.au.bid,S.au.cur]:null,S.trq?1:0])";
(async()=>{require('child_process').execSync('npx vite build --outDir '+DIST,{cwd:ROOT,env:{...process.env,BM_TEST:'1',...(PF?{PLATFORM:PF,SUPABASE_URL:process.env.SUPABASE_URL||'https://stub-project.supabase.co',SUPABASE_ANON_KEY:process.env.SUPABASE_ANON_KEY||'stub'}:{})},stdio:'ignore'});
 const srv=await serve();const b=await chromium.launch({channel:'msedge'});const ctx=await b.newContext({viewport:{width:1300,height:950}});const errs=[];
 const open=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));await p.addInitScript(()=>{localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}))});await p.route(/(eponesh|gamepush).com/,r=>r.abort());await p.goto(srv.url+'?local');await p.waitForFunction(()=>typeof window.__t==='function',null,{timeout:15000});return p};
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
 /* 5. акции и продажа компании (этап 14н): валидатор can() у ведущего не мягче и не жёстче одиночной игры */
 const st=p=>T(A,"JSON.stringify([S.ps["+p+"].cash,S.ps["+p+"].sh,S.own[1]?S.own[1].o:null,S.own[39]?S.own[39].o:null])");
 const send=async(pg,js)=>{await T(pg,js+";0");await pg.waitForTimeout(700)};
 await calm(1,{1:{o:1,br:0},39:{o:2,br:0}});await T(A,"S.ps[1].sh={};S.ps[1].cash=100000;render();netPublish();0");await A.waitForTimeout(400);
 const pr=await T(A,'S.price[3]'),s0=await st(1);
 await send(B,"dispatch({t:'shares',i:3,n:2})");let s1=JSON.parse(await st(1));ok(s1[0]===100000-2*pr&&s1[1][3]===2,'гость купил 2 акции в свой ход',[s1,pr]);await same('покупка акций гостем');
 await send(B,"dispatch({t:'shares',i:3,n:-1})");s1=JSON.parse(await st(1));ok(s1[1][3]===1&&s1[0]===100000-pr,'гость продал 1 акцию',s1);await same('продажа акций гостем');
 let before=await st(1);
 await send(B,"dispatch({t:'shares',i:3,n:1.5})");ok(await st(1)===before,'нецелое число акций отклонено');
 await send(B,"dispatch({t:'shares',i:3,n:0})");ok(await st(1)===before,'ноль акций отклонён');
 await send(B,"dispatch({t:'shares',i:5,n:-1})");ok(await st(1)===before,'продажа акций, которых нет, отклонена');
 await send(B,"dispatch({t:'shares',i:0,n:1})");ok(await st(1)===before,'покупка акции клетки без компании отклонена');
 await T(A,"S.ps[1].cash=0;render();netPublish();0");await A.waitForTimeout(400);before=await st(1);
 await send(B,"dispatch({t:'shares',i:3,n:1})");ok(await st(1)===before,'покупка без денег отклонена');
 await T(A,"S.ps[1].cash=100000;S.phase='tele';render();netPublish();0");await A.waitForTimeout(400);before=await st(1);
 await send(B,"dispatch({t:'shares',i:3,n:1})");ok(await st(1)===before,'покупка акций вне разрешённой фазы отклонена');
 await calm(2,{1:{o:1,br:0},39:{o:2,br:0}});await T(A,"S.ps[1].cash=100000;render();netPublish();0");await A.waitForTimeout(400);before=await st(1);
 await send(B,"dispatch({t:'shares',i:3,n:1})");ok(await st(1)===before,'покупка акций не в свой ход отклонена');
 await send(B,"dispatch({t:'sellco',i:1})");ok(await st(1)===before,'продажа компании не в свой ход отклонена');
 await calm(1,{1:{o:1,br:0},39:{o:2,br:0}});
 await send(B,"dispatch({t:'sellco',i:39})");ok(await T(A,'S.own[39]&&S.own[39].o')===2,'продажа чужой компании отклонена');
 const c0=await T(A,'S.ps[1].cash');await send(B,"dispatch({t:'sellco',i:1})");ok(!await T(A,'S.own[1]')&&await T(A,'S.ps[1].cash')>c0,'гость продал свою компанию банку',[c0,await T(A,'S.ps[1].cash')]);await same('продажа компании гостем');
 await calm(0,{1:{o:0,br:0}});await T(A,"S.ps[0].sh={};render();netPublish();0");await A.waitForTimeout(300);
 await send(A,"dispatch({t:'shares',i:3,n:3})");ok(await T(A,'S.ps[0].sh[3]')===3,'ведущий купил акции в свой ход');await same('покупка акций ведущим');
 await send(A,"dispatch({t:'sellco',i:1})");ok(!await T(A,'S.own[1]'),'ведущий продал свою компанию');await same('продажа компании ведущим');
 /* 6. сборка площадки: в сетевой партии уход из окна не останавливает игру, при возврате плашка «Вы вернулись» */
 if(PF){await calm(0,{});
  const hide=async v=>{await B.evaluate(h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});document.dispatchEvent(new Event('visibilitychange'))},v);await B.waitForTimeout(250)};
  await hide(true);ok(await T(B,'PACE.paused')===false,'сеть: уход гостя из окна не ставит игру на паузу');ok(!await B.evaluate(()=>{const e=document.getElementById('pauseov');return !!e&&!e.hidden}),'сеть: плашки нет, пока гость вне окна');
  const t0=await T(A,'S.turn');await T(A,"S.phase='roll';render();netPublish();0");await A.waitForTimeout(300);ok(await T(A,'PACE.paused')===false,'сеть: у ведущего игра идёт');
  await hide(false);ok(await B.evaluate(()=>{const e=document.getElementById('pauseov');return !!e&&!e.hidden&&/Вы вернулись/.test(e.innerText)&&/Продолжить/.test(e.innerText)}),'сеть: при возврате плашка «Вы вернулись» с кнопкой «Продолжить»');
  await B.click('#pauseGo');await B.waitForTimeout(200);ok(await B.evaluate(()=>document.getElementById('pauseov').hidden)&&await T(B,'PACE.paused')===false,'сеть: «Продолжить» закрывает плашку');
 }
 if(PF){const C=await open();await C.click('#netBtn');await C.fill('#netName','Сука');await C.click('#netCreate');await C.waitForSelector('#netRoomCode');
  ok(await T(C,'NET.seats.list[0].name')==='Игрок','имя с бранным словом заменено на «Игрок» до отправки в комнату',[await T(C,'NET.seats.list[0].name')]);
  ok(await C.evaluate(()=>!/t.me|wa.me|vk.com/.test(document.getElementById('netbody').innerHTML)&&/Код комнаты/.test(document.getElementById('netbody').innerText)&&!document.getElementById('netShare')&&/Скопировать код/.test(document.getElementById('netCopy').innerText)),'приглашение без внешних ссылок: код комнаты, «Поделиться», «Скопировать код»');await C.close()}
 /* 7. выход игрока из комнаты после конца партии */
 await calm(0,{});await T(A,"S.over=true;render();netPublish();0");await A.waitForTimeout(600);
 await T(B,"netSend({t:'leave'});0");ok(await wait(A,()=>window.__t('!NET.seats.list[1]')),'гость вышел из комнаты: место освобождено у ведущего');
 ok(errs.length===0,'консоль без ошибок',errs.slice(0,3));
 await b.close();srv.close();console.log(bad?'NET SCENARIOS НЕ ПРОЙДЕНЫ: '+bad:'net scenarios пройдены');process.exit(bad?1:0)})();
