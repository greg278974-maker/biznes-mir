// Этап 20: сборка площадки без сервера и с блокировщиком рекламы; отложенный анонимный вход; только https/wss; без внешних ссылок.
// Нужна сборка: SUPABASE_URL=https://stub-project.supabase.co SUPABASE_ANON_KEY=stub BM_TEST=1 PLATFORM=pikabu npx vite build --outDir dist-pikabu-test --emptyOutDir
// node tests/smoke-offline.cjs [папка снимков]
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after20');fs.mkdirSync(OUT,{recursive:true});
const TEST=pathToFileURL(path.resolve(__dirname,'..','dist-pikabu-test','index.html')).href,HOST='stub-project.supabase.co';
(async()=>{const b=await chromium.launch({channel:'msedge',args:['--allow-file-access-from-files']});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
/* mode: 'off' - все внешние запросы обрываются; 'stub' - сервер отвечает ошибкой 500 (считаем запросы) */
const mk=async(mode,w=1280,h=720)=>{const c=await b.newContext({viewport:{width:w,height:h}});
 await c.addInitScript(()=>{window.__copied=[];try{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async t=>{window.__copied.push(t)}}})}catch(e){}});
 const p=await c.newPage();p.errs=[];p.reqs=[];p.sup=[];
 p.on('pageerror',e=>p.errs.push(e.message));
 await c.route(/^(https?|wss?):/,r=>{const u=r.request().url();p.reqs.push(u);if(u.includes(HOST))p.sup.push(u);mode==='stub'&&u.includes(HOST)?r.fulfill({status:500,contentType:'application/json',body:'{"msg":"stub"}'}):r.abort()});
 p.on('request',()=>{});p.ctx=c;await p.addInitScript(()=>addEventListener('unhandledrejection',e=>console.error('UNHANDLED '+(e.reason&&e.reason.message||e.reason))));
 p.cerr=[];p.on('console',m=>{if(/UNHANDLED/.test(m.text()))p.cerr.push(m.text())});
 await p.goto(TEST);await p.waitForSelector('#go',{state:'visible'});await p.waitForTimeout(900);return p};
const vis=(p,s)=>p.evaluate(s=>{const e=document.querySelector(s);return !!e&&!e.hidden&&e.getBoundingClientRect().width>0},s);

/* 1. сервера нет, рекламы нет: всё обрывается */
{const p=await mk('off');
 ok(await vis(p,'#go'),'меню загрузилось без сервера и без SDK рекламы: кнопка «Играть» видна');
 ok(!await vis(p,'#onl'),'блок «Сейчас играют» скрыт');
 ok(p.sup.length===0,'при открытии меню нет ни одного запроса к серверу (анонимный вход отложен): '+p.sup.join(' '));
 await p.screenshot({path:OUT+'/offline-menu-1280x720.png'});
 /* одиночная игра и игра с ботами */
 await p.evaluate(()=>document.getElementById('quick').click());await p.waitForTimeout(1200);
 ok(await T(p,'S&&S.ps.length>=2&&S.ps.some(q=>q.bot)'),'игра с ботами запускается');
 await T(p,'(()=>{S.turn=1;S.phase="roll";S.again=false;hooks.render();hooks.botNext(200)})()');await p.waitForTimeout(3000);
 ok(await T(p,'S.round>=1&&!S.over'),'игра идёт без сервера');
 /* итог партии: скопировать результат без адреса, rewarded-кнопок нет */
 await T(p,'endGame()');await p.waitForTimeout(1500);
 ok(await vis(p,'#shCp'),'окно итога открыто');
 ok(!await p.evaluate(()=>!!document.getElementById('dblBtn')||/Посмотреть рекламу|за рекламу/i.test(document.getElementById('modal').innerText)),'без SDK рекламы rewarded-кнопок нет');
 await p.click('#shCp');await p.waitForTimeout(300);const cp=await p.evaluate(()=>window.__copied.join('|'));
 ok(cp.length>10&&!/https?:|www\.|\.io|\.com|\.ru|\.kz|github/i.test(cp),'«Скопировать результат» без адреса сайта: «'+cp.slice(0,60)+'…»');
 ok(!await p.evaluate(()=>[...document.querySelectorAll('a[href]')].some(a=>/^(https?:)?\/\//.test(a.getAttribute('href')))&&!document.querySelector('[target=_blank]')),'в итоге нет ссылок на внешние адреса');
 await p.evaluate(()=>document.getElementById('again').click());await p.waitForTimeout(500);
 /* открытые комнаты (из окна «С друзьями») */
 await p.click('#netBtn');await p.click('#netOpenRooms');await p.waitForTimeout(2500);
 ok(await vis(p,'#netov')&&/Открытые комнаты/.test(await p.evaluate(()=>document.getElementById('netov').innerText)),'окно «Открытые комнаты» открывается');
 ok(/Онлайн сейчас недоступен/.test(await p.evaluate(()=>document.getElementById('netErr').textContent)),'в окне поиска: «Онлайн сейчас недоступен»');
 ok(!await vis(p,'#onl'),'«Сейчас играют» в меню остаётся скрытой');
 await p.screenshot({path:OUT+'/offline-quick-1280x720.png'});
 await p.click('#netQGo');await p.waitForTimeout(3500);
 const t1=await p.evaluate(()=>document.getElementById('netov').innerText);
 ok(/Онлайн сейчас недоступен/.test(t1)&&!/supabase|https?:|fetch/i.test(t1),'после «Искать игроков»: спокойное сообщение без адреса и технических слов: «'+t1.replace(/\s+/g,' ').slice(0,90)+'»');
 await p.click('#netBack');await p.waitForTimeout(400);
 ok(await vis(p,'#go')&&!await vis(p,'#netov'),'после ошибки можно вернуться в меню, игра не повисла');
 /* с друзьями */
 await p.click('#netBtn');await p.waitForTimeout(400);await p.click('#netCreate');await p.waitForTimeout(3500);
 const t2=await p.evaluate(()=>document.getElementById('netErr').textContent);
 ok(t2==='Онлайн сейчас недоступен','«С друзьями» (создать): «'+t2+'»');
 await p.screenshot({path:OUT+'/offline-friends-1280x720.png'});
 await p.fill('#netCode','ABCD');await p.click('#netFind');await p.waitForTimeout(3500);
 const t3=await p.evaluate(()=>document.getElementById('netErr').textContent);
 ok(/Онлайн сейчас недоступен/.test(t3)&&!/supabase|https?:/i.test(t3),'«С друзьями» (войти по коду): «'+t3+'»');
 ok(!p.reqs.some(u=>!/^https:|^wss:/.test(u)),'все обращения только по https и wss: '+p.reqs.filter(u=>!/^https:|^wss:/.test(u)).join(' '));
 ok(p.reqs.every(u=>u.includes(HOST)||/(eponesh|gamepush)\.com\//.test(u)),'нет обращений к сторонним хостам: '+p.reqs.filter(u=>!(u.includes(HOST)||/(eponesh|gamepush)\.com\//.test(u))).join(' '));
 ok(p.errs.length===0&&p.cerr.length===0,'в консоли нет необработанных ошибок: '+p.errs.concat(p.cerr).join(';'));await p.ctx.close()}

/* 2. отложенный анонимный вход: первый запрос к серверу только после открытия окна поиска */
{const p=await mk('stub');
 ok(p.sup.length===0,'меню открыто, запросов к серверу 0');
 await p.waitForTimeout(1500);ok(p.sup.length===0,'через 2 с в меню по-прежнему 0 запросов к серверу, «Сейчас играют» скрыта: '+!await vis(p,'#onl'));
 await p.evaluate(()=>document.getElementById('quick').click());await p.waitForTimeout(800);await p.waitForTimeout(800);await T(p,'endGame()');await p.waitForTimeout(1500);
 await p.evaluate(()=>document.getElementById('again').click());await p.waitForTimeout(300);
 ok(p.sup.length===0,'одиночная партия и возврат в меню тоже без запросов к серверу');
 await p.click('#netQuick');await p.waitForTimeout(2500);
 ok(p.sup.some(u=>/\/auth\/v1\//.test(u)),'анонимный вход случился только после нажатия «Быстрый старт»: '+p.sup.slice(0,2).join(' '));
 ok(p.sup.every(u=>u.startsWith('https://'+HOST)),'запросы идут на https-адрес проекта');
 ok(p.errs.length===0&&p.cerr.length===0,'ошибок нет: '+p.errs.concat(p.cerr).join(';'));await p.ctx.close()}
await b.close();console.log(bad?'ПРОВАЛ: '+bad:'smoke-offline пройден');process.exit(bad?1:0)})();
