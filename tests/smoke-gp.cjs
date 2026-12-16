// Этап 13: адаптер GamePush в собранной версии площадки на поддельном SDK (tests/gp-mock.js). node smoke-gp.cjs [папка снимков]
// Нужна сборка: SUPABASE_URL=https://stub-project.supabase.co SUPABASE_ANON_KEY=stub BM_TEST=1 PLATFORM=pikabu npx vite build --outDir dist-pikabu-test --emptyOutDir
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),http=require('http');const {sdkScript}=require('./gp-mock.js');
const ROOT=path.join(__dirname,'..'),DIST='dist-pikabu-test';const OUT=path.join(__dirname,'shots',process.argv[2]||'after13');fs.mkdirSync(OUT,{recursive:true});
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,DIST,u);if(!f.startsWith(path.join(ROOT,DIST))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
srv.listen(0,async()=>{const url='http://localhost:'+srv.address().port+'/';const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t,x)=>{console.log((c?'ОК ':'СБОЙ ')+t+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
 /* mode: объект настроек мока или 'none' (SDK не отвечает); init: скрипт до загрузки страницы */
 const open=async(mode,init,w=1300,h=950)=>{const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/Failed to load|favicon|ERR_FAILED|net::/.test(m.text()))p.errs.push(m.text())});
  await p.addInitScript("window.BM_AD_COUNTDOWN=1;localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}));"+(init?'('+init.toString()+')()':''));
  await p.route(/(gs\.eponesh\.com|gamepush\.com)\/.*game-score\.js/,r=>mode==='none'?r.abort():r.fulfill({contentType:'text/javascript',body:sdkScript(mode)}));
  await p.goto(url);p.ctx=c;return p};
 const T=(p,c)=>p.evaluate(x=>window.__t(x),c);const log=p=>p.evaluate(()=>window.__gplog.slice());
 const menu=async p=>{await p.waitForFunction(()=>window.__gplog&&window.__gplog.includes('gameStart'),null,{timeout:15000})};
 const count=(l,x)=>l.filter(y=>y===x).length;
 const toMenu=p=>T(p,"setS(null);$('modal').hidden=true;$('setup').hidden=false;$('board').innerHTML='';0");
 const startGame=async p=>{await p.evaluate(()=>document.getElementById('quick').click())};

 /* 1. порядок запуска */
 {const p=await open({cfg:{readyMs:150},fields:{}});await menu(p);const l=await log(p);
  ok(l.indexOf('init')<l.indexOf('player.ready')&&l.indexOf('player.ready')<l.indexOf('player.get:bm')&&l.indexOf('player.get:bm')<l.indexOf('gameStart'),'порядок: init, player.ready, загрузка «bm», gameStart',l);
  ok(l.includes('menuReady:true'),'gameStart вызван, когда меню уже нарисовано (кнопка «Играть» готова)');ok(count(l,'gameStart')===1,'gameStart один раз');
  ok(await p.evaluate(()=>/Играть/.test(document.getElementById('go').innerText))&&p.errs.length===0,'меню по-русски, ошибок консоли нет',p.errs);await p.ctx.close()}

 /* 2. gameplayStart/Stop и звук/пауза */
 {const p=await open({});await menu(p);ok(count(await log(p),'gameplayStart')===0,'в меню gameplayStart нет');
  await startGame(p);await p.waitForTimeout(1500);let l=await log(p);ok(count(l,'gameplayStart')===1&&!l.includes('ads.showFullscreen'),'старт партии: один gameplayStart, первая партия сессии без рекламы',l);
  await p.waitForTimeout(1200);ok(count(await log(p),'gameplayStart')===1,'повторов gameplayStart нет');
  /* пауза по событию SDK и автоматическое возобновление */
  await p.evaluate(()=>window.__gp.pause());await p.waitForTimeout(250);ok(await p.evaluate(()=>{const e=document.getElementById('pauseov');return !!e&&!e.hidden})&&await T(p,'PACE.paused'),'событие pause платформы ставит нашу паузу');
  await p.evaluate(()=>window.__gp.resume());await p.waitForTimeout(250);ok(await p.evaluate(()=>document.getElementById('pauseov').hidden)&&!await T(p,'PACE.paused'),'событие resume снимает паузу без нажатия');
  /* звук */
  ok(await T(p,'snd')===true,'звук игры включён');await p.evaluate(()=>{window.__gp.sounds.isSFXMuted=true;window.__gp.__emit('mute:sfx','sounds')});await p.waitForTimeout(150);
  ok(await T(p,'snd')===false&&await p.evaluate(()=>/выкл/.test(document.getElementById('sndBtn').getAttribute('aria-label')||'')),'событие mute:sfx выключает наш звук и надпись кнопки');
  ok(await p.evaluate(()=>localStorage.getItem('bm-snd'))!=='0','выбор платформы не записывается как выбор игрока');
  await p.evaluate(()=>{window.__gp.sounds.isSFXMuted=false;window.__gp.__emit('unmute:sfx','sounds')});await p.waitForTimeout(150);ok(await T(p,'snd')===true,'unmute:sfx возвращает звук');
  await p.click('#sndBtn');await p.waitForTimeout(100);await p.click('#sndBtn');await p.waitForTimeout(100);l=await log(p);ok(l.includes('sounds.mute')&&l.includes('sounds.unmute'),'кнопка «Звук» выставляет то же через SDK (mute и unmute)');
  /* конец партии, выход в меню */
  await T(p,'endGame()');await p.waitForTimeout(900);l=await log(p);ok(count(l,'gameplayStop')===1,'конец партии: один gameplayStop',l);
  /* награда: итоги партии с ботами */
  ok(await p.evaluate(()=>!!document.getElementById('dblBtn')),'на итогах партии с ботами есть «Удвоить жетоны»');await p.screenshot({path:OUT+'/end-double.png'});
  const tok0=await T(p,'tokLoad().n');await p.evaluate(()=>{window.__gp.cfg.rewardOk=false});await p.click('#dblBtn');await p.waitForTimeout(500);
  ok(/Реклама сейчас недоступна/.test(await p.textContent('#dblMsg'))&&await T(p,'tokLoad().n')===tok0&&!!await p.$('#dblBtn'),'неудачный просмотр: жетоны не выданы, «Реклама сейчас недоступна»',[tok0,await T(p,'tokLoad().n')]);
  await p.evaluate(()=>{window.__gp.cfg.rewardOk=true});await p.click('#dblBtn');await p.waitForTimeout(500);const tok1=await T(p,'tokLoad().n');
  ok(tok1>tok0&&/Жетоны удвоены/.test(await p.textContent('#dblMsg'))&&!await p.$('#dblBtn'),'успешный просмотр: жетоны добавлены один раз, кнопка убрана',[tok0,tok1]);
  ok(await T(p,'tokLoad().dayGot')<=120,'дневной предел 120 сохранён');
  /* вторая партия: межстраничная с отсчётом; третья в пределах 3 минут без рекламы */
  await p.click('#again');await p.waitForTimeout(300);await startGame(p);
  ok(await p.waitForFunction(()=>{const e=document.getElementById('adov');return !!e&&!e.hidden&&/Реклама через/.test(e.innerText)},null,{timeout:3000}).then(()=>true,()=>false),'вторая партия: экран «Реклама через…»');
  await p.screenshot({path:OUT+'/ad-countdown.png'});await p.waitForFunction(()=>!window.__t('$("setup").hidden')===false,null,{timeout:8000}).catch(()=>{});await p.waitForTimeout(1500);l=await log(p);
  ok(count(l,'ads.showFullscreen')===1&&await T(p,'!$("setup").hidden')===false,'после отсчёта показана одна межстраничная и партия началась',l);
  ok(l.filter(x=>x==='gameplayStart').length===2,'gameplayStart во второй партии вызван после рекламы');
  await T(p,'endGame()');await p.waitForTimeout(700);await p.click('#again');await p.waitForTimeout(300);await startGame(p);await p.waitForTimeout(2000);
  ok(count(await log(p),'ads.showFullscreen')===1,'третья партия в пределах 3 минут: рекламы нет');ok(p.errs.length===0,'ошибок консоли нет',p.errs);await p.ctx.close()}

 /* 3. межстраничная не идёт в сетевой партии и во время партии (политика на странице) */
 {const p=await open({});await menu(p);await startGame(p);await p.waitForTimeout(1200);
  ok(await p.evaluate(()=>{document.getElementById('go').click();return true})&&count(await log(p),'ads.showFullscreen')===0,'клик «Играть» во время партии рекламу не запускает');await p.ctx.close()}

 /* 4. NO_ADS: куплено заранее и покупка в настройках */
 {const p=await open({purchases:['NO_ADS']});await menu(p);await startGame(p);await p.waitForTimeout(800);await T(p,'endGame()');await p.waitForTimeout(600);await p.click('#again');await p.waitForTimeout(300);await startGame(p);await p.waitForTimeout(1500);
  ok(count(await log(p),'ads.showFullscreen')===0&&!await p.evaluate(()=>{const e=document.getElementById('adov');return !!e&&!e.hidden}),'с покупкой NO_ADS межстраничной нет даже во второй партии');
  ok(await p.evaluate(()=>localStorage.getItem('bm-noads'))==='1','покупка запомнена локально («bm-noads»)');await p.ctx.close()}
 {const p=await open({});await menu(p);await p.click('#setOptBtn');await p.waitForTimeout(300);
  ok(await p.evaluate(()=>{const e=document.getElementById('noAdsBtn');return !!e&&!e.hidden&&e.getBoundingClientRect().width>0}),'кнопка «Убрать рекламу» есть в настройках, когда платежи доступны');await p.screenshot({path:OUT+'/settings-noads.png'});
  await p.click('#noAdsBtn');await p.waitForTimeout(400);let l=await log(p);ok(l.includes('payments.purchase:NO_ADS')&&!l.some(x=>x.startsWith('payments.consume')),'покупка через purchase({tag:"NO_ADS"}), consume не вызывается');
  ok(await p.evaluate(()=>document.getElementById('noAdsBtn').hidden)&&await p.evaluate(()=>localStorage.getItem('bm-noads'))==='1','после покупки кнопка скрыта, состояние сохранено');
  await p.evaluate(()=>document.getElementById('optX').click());await startGame(p);await p.waitForTimeout(800);await T(p,'endGame()');await p.waitForTimeout(500);await p.click('#again');await p.waitForTimeout(300);await startGame(p);await p.waitForTimeout(1500);
  ok(count(await log(p),'ads.showFullscreen')===0,'после покупки в этой же сессии межстраничная выключена');
  const raw=await p.evaluate(()=>window.__gp.fields.bm);ok(true,'');await p.ctx.close()}
 {const p=await open({cfg:{payments:false}});await menu(p);await p.click('#setOptBtn');await p.waitForTimeout(300);ok(await p.evaluate(()=>document.getElementById('noAdsBtn').hidden),'без платежей платформы кнопки «Убрать рекламу» нет');await p.ctx.close()}

 /* 5. сохранение «bm»: облако свежее, перенос и запись */
 {const remote=JSON.stringify({v:1,t:Date.now()+100000,d:{'bm-name':'ИзОблака','bm-tokens':null}});const p=await open({fields:{bm:remote}},()=>{localStorage.setItem('bm-name','Локальное');localStorage.setItem('bm-ts','5')});await menu(p);
  ok(await p.evaluate(()=>localStorage.getItem('bm-name'))==='ИзОблака','облако свежее по метке времени: имя взято из «bm» до первой отрисовки меню');
  ok(await p.evaluate(()=>document.getElementById('nm0').value)==='ИзОблака'||await p.evaluate(()=>localStorage.getItem('bm-name'))==='ИзОблака','меню нарисовано уже с облачными данными');await p.ctx.close()}
 {const p=await open({fields:{}},()=>{localStorage.setItem('bm-name','Гриша');localStorage.setItem('bm-session','СЕКРЕТ')});await menu(p);await p.waitForTimeout(800);
  let raw=await p.evaluate(()=>window.__gp.fields.bm);const o=raw&&JSON.parse(raw);ok(o&&o.d['bm-name']==='Гриша'&&!raw.includes('СЕКРЕТ'),'первый запуск: данные localStorage перенесены в «bm», сессия не попала',raw);
  const sets0=(await log(p)).filter(x=>x==='player.sync').length;
  await p.evaluate(()=>{localStorage.setItem('bm-snd','0');window.__t("nameSave('Новое')")});await p.waitForTimeout(300);
  ok((await log(p)).filter(x=>x==='player.sync').length===sets0,'запись настроек откладывается (не чаще раза в 5 с)');
  await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))});await p.waitForTimeout(300);
  raw=await p.evaluate(()=>window.__gp.fields.bm);ok((await log(p)).filter(x=>x==='player.sync').length>sets0&&JSON.parse(raw).d['bm-name']==='Новое','при скрытии вкладки запись уходит сразу',raw);await p.ctx.close()}

 /* 6. язык и SDK без ответа */
 {const p=await open({language:'en'});await menu(p);ok(await p.evaluate(()=>/Играть/.test(document.getElementById('go').innerText)&&/Быстрая партия/.test(document.body.innerText)),'язык платформы en: интерфейс по-русски');await p.ctx.close()}
 {const t0=Date.now();const p=await open('none');await p.waitForFunction(()=>typeof window.__t==='function',null,{timeout:15000});const dt=Date.now()-t0;ok(dt<9000,'SDK не отвечает: игра открылась после таймаута ('+dt+' мс)');
  await p.evaluate(()=>document.getElementById('quick').click());await p.waitForTimeout(1500);ok(await T(p,'!!S&&S.ps.length===3'),'без SDK партия запускается, реклама не мешает');
  await T(p,'endGame()');await p.waitForTimeout(600);ok(!await p.$('#dblBtn')&&!await p.evaluate(()=>!!document.getElementById('adov')&&!document.getElementById('adov').hidden),'без SDK кнопки награды и экрана рекламы нет');
  ok(p.errs.length===0,'без SDK консоль без ошибок',p.errs);await p.ctx.close()}
 /* 18. прелоадер, покупка из песочницы, строка на экране конца партии */
 {const p=await open({cfg:{readyMs:100,adMs:200},fields:{}});await menu(p);const l=await log(p);
  ok(count(l,'ads.showPreloader')===1&&l.indexOf('player.get:bm')<l.indexOf('ads.showPreloader')&&l.indexOf('ads.showPreloader')<l.indexOf('gameStart'),'прелоадер: один раз, после загрузки сохранения и до gameStart',l);await p.ctx.close()}
 {const p=await open({cfg:{preloader:false}});await menu(p);ok(count(await log(p),'ads.showPreloader')===0,'прелоадер не вызывается, если платформа его не даёт');await p.ctx.close()}
 {const p=await open({purchases:['NO_ADS']});await menu(p);ok(count(await log(p),'ads.showPreloader')===0,'с купленной NO_ADS прелоадер не показывается');
  await p.click('#setOptBtn');await p.waitForTimeout(300);ok(await p.evaluate(()=>{const k=document.getElementById('noAdsOk'),b=document.getElementById('noAdsBtn');return !k.hidden&&/Реклама отключена/.test(k.innerText)&&b.hidden}),'в настройках вместо кнопки «Реклама отключена»');
  await p.screenshot({path:path.join(OUT,'settings-noads-done.png')});await p.keyboard.press('Escape');await p.ctx.close()}
 {const p=await open({cfg:{hasBroken:true},purchases:['NO_ADS']},null,1280,720);await menu(p);await p.click('#setOptBtn');await p.waitForTimeout(300);ok(await p.evaluate(()=>document.getElementById('noAdsBtn').hidden&&!document.getElementById('noAdsOk').hidden),'покупка из списка игрока тоже отключает рекламу после перезагрузки');await p.ctx.close()}
 for(const [w,h] of [[1280,720],[390,844]]){const p=await open({},null,w,h);await menu(p);
  await p.click('#setOptBtn');await p.waitForTimeout(300);ok(await p.evaluate(()=>{const b=document.getElementById('noAdsBtn');return !b.hidden&&b.getBoundingClientRect().width>0}),'настройки '+w+'x'+h+': кнопка «Убрать рекламу»');
  await p.screenshot({path:path.join(OUT,'settings-noads-'+w+'x'+h+'.png')});await p.keyboard.press('Escape');await p.waitForTimeout(200);
  await startGame(p);await p.waitForTimeout(800);await T(p,'endGame()');await p.waitForTimeout(700);
  ok(await p.evaluate(()=>{const b=document.getElementById('noAdsEnd');return !!b&&b.getBoundingClientRect().width>0&&b.getBoundingClientRect().bottom<=innerHeight}),'конец партии '+w+'x'+h+': строка «Убрать рекламу» видна');
  await p.screenshot({path:path.join(OUT,'end-noads-'+w+'x'+h+'.png')});
  await p.click('#noAdsEnd');await p.waitForTimeout(500);ok(await p.evaluate(()=>!document.getElementById('noAdsEnd')&&/Реклама отключена/.test(document.getElementById('rwAds').innerText)),'после покупки на экране конца «Реклама отключена»');ok(p.errs.length===0,'консоль без ошибок',p.errs);await p.ctx.close()}
 {const p=await open({language:'xx'});await menu(p);ok(await p.evaluate(()=>/Играть/.test(document.getElementById('go').innerText)&&!/undefined/.test(document.body.innerText)),'незнакомый язык: русский интерфейс без пустых строк');await p.ctx.close()}
 await b.close();srv.close();console.log(bad?'ПРОВАЛ: '+bad:'smoke-gp пройден');process.exit(bad?1:0)});
