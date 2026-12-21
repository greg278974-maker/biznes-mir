// Этап 22: события GamePush analytics (gp.analytics.goal), панель разработчика и контекстное меню в сборке площадки, на поддельном SDK.
// Сборка: SUPABASE_URL=https://stub-project.supabase.co SUPABASE_ANON_KEY=stub BM_TEST=1 PLATFORM=pikabu npx vite build --outDir dist-pikabu-test --emptyOutDir
// node tests/smoke-events.cjs
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),http=require('http');const {sdkScript}=require('./gp-mock.js');
const ROOT=path.join(__dirname,'..'),DIST=path.join(ROOT,'dist-pikabu-test');
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(DIST,u);if(!f.startsWith(DIST)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
srv.listen(0,async()=>{const url='http://localhost:'+srv.address().port+'/';const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t,x)=>{console.log((c?'ОК ':'СБОЙ ')+t+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
 const open=async(opt)=>{const c=await b.newContext({viewport:{width:1300,height:950}});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
  await p.addInitScript("window.BM_AD_COUNTDOWN=1;localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}));localStorage.setItem('bm-tut','1');");
  await p.route(/^https?:\/\/(?!localhost)/,r=>r.abort());
  await p.route(/(gs\.eponesh\.com|gamepush\.com)\/.*game-score\.js/,r=>r.fulfill({contentType:'text/javascript',body:sdkScript(opt||{})}));
  await p.goto(url);await p.waitForFunction(()=>window.__gplog&&window.__gplog.includes('gameStart'),null,{timeout:15000});p.ctx=c;return p};
 const T=(p,c)=>p.evaluate(x=>window.__t(x),c);const goals=p=>p.evaluate(()=>window.__gplog.filter(x=>x.startsWith('analytics.goal:')).map(x=>x.slice(15)));
 const table=[];
 /* 1. бот-партия до конца: первая партия на устройстве */
 {const p=await open();await p.evaluate(()=>document.getElementById('quick').click());await p.waitForTimeout(800);
  await T(p,'endGame()');await p.waitForTimeout(1200);let g=await goals(p);table.push(['бот-партия до конца (первая)',g.join(', ')]);
  ok(JSON.stringify(g)===JSON.stringify(['game_start:bot','first_game_start','game_end:finish','first_game_end']),'бот-партия: game_start:bot, first_game_start, game_end:finish, first_game_end',g);
  /* повторный вызов конца и старта не удваивает */
  await T(p,'over()');await p.waitForTimeout(300);ok((await goals(p)).length===4,'повторный over() событий не добавляет',await goals(p));
  /* вторая партия: без first_* */
  await p.evaluate(()=>document.getElementById('again').click());await p.waitForTimeout(400);await p.evaluate(()=>document.getElementById('quick').click());await p.waitForTimeout(800);
  await p.waitForFunction(()=>window.__gplog.filter(x=>x==='analytics.goal:game_start:bot').length===2,null,{timeout:8000});await p.waitForTimeout(500);
  await T(p,'endGame()');await p.waitForTimeout(1500);g=await goals(p);table.push(['вторая партия',g.slice(4).join(', ')]);
  ok(JSON.stringify(g.slice(4))===JSON.stringify(['game_start:bot','game_end:finish']),'вторая партия: только game_start:bot и game_end:finish',g);
  ok(g.every(x=>/^(game_start:bot|first_game_start|game_end:finish|first_game_end)$/.test(x)),'в значениях только короткие слова, ни имён, ни кодов');
  ok(p.errs.length===0,'ошибок консоли нет',p.errs);await p.ctx.close()}
 /* 2. сдаться: game_end:surrender один раз */
 {const p=await open();await p.evaluate(()=>document.getElementById('quick').click());await p.waitForTimeout(800);
  await T(p,'resign(0)');await p.waitForTimeout(1200);const g=await goals(p);table.push(['сдаться человеком против ботов',g.join(', ')]);
  ok(g.filter(x=>x.startsWith('game_end')).length===1&&g.includes('game_end:surrender'),'сдача: ровно один game_end:surrender',g);await p.ctx.close()}
 /* 3. выход в меню посреди онлайн-партии: game_exit с режимом, затем конец не считается */
 {const p=await open();await p.evaluate(()=>document.getElementById('quick').click());await p.waitForTimeout(800);
  await T(p,"NET.on=true;NET.host=true;NET.code='ZZZZ';NET.seats={list:[]};NET.me=0;NET.t={close(){}};0").catch(()=>{});
  await T(p,'netLeave()').catch(()=>{});await p.waitForTimeout(500);const g=await goals(p);table.push(['выход в меню посреди партии (netLeave)',g.join(', ')]);
  ok(g.includes('game_exit:bot')||g.includes('game_exit:online_host'),'выход посреди партии: game_exit с режимом',g);ok(g.filter(x=>x.startsWith('game_exit')).length===1,'game_exit один раз',g);await p.ctx.close()}
 /* 3б. онлайн-комната (проверочный транспорт ?local, без сервера): создать, начать, закончить, реванш, выйти посреди второй партии */
 {const p=await open();await p.goto(url+'?local');await p.waitForFunction(()=>window.__gplog&&window.__gplog.includes('gameStart'),null,{timeout:15000});await p.waitForTimeout(500);
  await p.click('#netBtn');await p.waitForTimeout(300);await p.click('#netCreate');await p.waitForSelector('#netStart',{timeout:5000});await p.click('#netStart');await p.waitForTimeout(1500);
  await T(p,'endGame()');await p.waitForSelector('#rmGo',{timeout:6000});await p.waitForTimeout(500);await p.click('#rmGo');await p.waitForTimeout(2500);
  await T(p,'netLeave()');await p.waitForTimeout(400);const g=await goals(p);table.push(['онлайн-комната (создать, партия, реванш, выход)',g.join(', ')]);
  const e=['room_join:create','game_start:online_host','first_game_start','game_end:finish','first_game_end','rematch','game_start:online_host','game_exit:online_host'];
  ok(JSON.stringify(g)===JSON.stringify(e),'онлайн: room_join, game_start, game_end, rematch, второй game_start, game_exit без двойных событий',g);ok(p.errs.length===0,'ошибок консоли нет',p.errs);await p.ctx.close()}
 /* 4. без analytics в SDK и без SDK ничего не ломается */
 {const p=await open();await p.evaluate(()=>{window.__gp.analytics=undefined});await p.evaluate(()=>document.getElementById('quick').click());await p.waitForTimeout(600);await T(p,'endGame()');await p.waitForTimeout(800);
  ok(p.errs.length===0&&await T(p,'S.over'),'SDK без analytics: партия доходит до конца, ошибок нет',p.errs);await p.ctx.close()}
 /* 5. панель разработчика, контекстное меню, поле ввода */
 {const p=await open();await p.keyboard.press('F9');await p.keyboard.press('Alt+Shift+S');await p.waitForTimeout(300);
  ok(await p.evaluate(()=>{const m=document.getElementById('modal');return !m||m.hidden||!/Статистика/.test(m.innerText)}),'F9 и Alt+Shift+S ничего не открывают');
  const p2=await open();await p2.goto(url+'?dev');await p2.waitForTimeout(900);ok(await p2.evaluate(()=>{const m=document.getElementById('modal');return !m||m.hidden||!/Статистика/.test(m.innerText)}),'?dev ничего не открывает');await p2.ctx.close();
  const cm=await p.evaluate(()=>{const mk=el=>{const e=new MouseEvent('contextmenu',{bubbles:true,cancelable:true});el.dispatchEvent(e);return e.defaultPrevented};return{go:mk(document.getElementById('go')),menu:mk(document.getElementById('hprof')),inp:mk(document.getElementById('nm0'))}});
  ok(cm.go&&cm.menu&&!cm.inp,'правый клик на меню и кнопках подавлен, в поле имени работает',cm);
  ok(await p.evaluate(()=>getComputedStyle(document.getElementById('go')).userSelect==='none'&&getComputedStyle(document.getElementById('nm0')).userSelect!=='none'),'выделение: на кнопках выключено, в поле ввода есть');await p.ctx.close()}
 console.log('\nСобытия, которые зафиксировал мок:');for(const r of table)console.log('  '+r[0]+': '+r[1]);
 await b.close();srv.close();console.log(bad?'ПРОВАЛ: '+bad:'smoke-events пройден');process.exit(bad?1:0)});
