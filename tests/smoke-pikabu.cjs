// Этап 12: сборка для площадки: открывается с file://, без внешних запросов, без сети и ссылок, пауза, фильтр имени, инкогнито, экраны.
// node tests/smoke-pikabu.cjs [папка снимков]. Нужны сборки: npm run build:pikabu (dist-pikabu) и SUPABASE_URL=https://stub-project.supabase.co SUPABASE_ANON_KEY=stub BM_TEST=1 PLATFORM=pikabu npx vite build --outDir dist-pikabu-test --emptyOutDir
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after12');fs.mkdirSync(OUT,{recursive:true});
const root=path.resolve(__dirname,'..'),REAL=pathToFileURL(path.join(root,'dist-pikabu','index.html')).href,TEST=pathToFileURL(path.join(root,'dist-pikabu-test','index.html')).href;
(async()=>{const b=await chromium.launch({channel:'msedge',args:['--allow-file-access-from-files']});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
const mk=async(url,w,h,init)=>{const c=await b.newContext({viewport:{width:w,height:h}});if(init)await c.addInitScript(init);await c.route(/(eponesh|gamepush).com/,r=>r.abort());const p=await c.newPage();p.errs=[];p.reqs=[];p.on('pageerror',e=>p.errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource/.test(m.text()))p.errs.push(m.text())});p.on('request',r=>{const u=r.url();if(!/^(file|data|blob):/.test(u)&&!/eponesh|gamepush/.test(u))p.reqs.push(u)});p.on('requestfailed',r=>{if(!/favicon|eponesh|gamepush/.test(r.url()))p.errs.push('requestfailed '+r.url())});await p.goto(url);await p.waitForSelector('#nm0',{state:'attached'});await p.waitForTimeout(700);p.ctx=c;return p};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
/* 1. file://: страница открывается, нет сетевых запросов, нет ошибок, кнопок сети нет */
{const p=await mk(REAL,1300,950);
 ok(await p.evaluate(()=>!!document.getElementById('go')&&document.getElementById('go').getBoundingClientRect().width>0),'dist-pikabu открывается с file:// без сервера: кнопка «Играть» видна');
 ok(await p.evaluate(()=>getComputedStyle(document.body).fontFamily.includes('Manrope')&&document.fonts.check('16px Manrope')),'шрифт Manrope загружен из своей папки fonts/');
 ok(await p.evaluate(()=>{const e=document.getElementById('netBtn');return !!e&&!e.hidden&&e.getBoundingClientRect().width>0}),'пункт «С друзьями» виден (онлайн включён)');
 ok(await p.evaluate(()=>!window.claude&&!window.supabase&&!!window.BM_CONFIG&&!/cdn|jsdelivr/.test(document.documentElement.outerHTML)),'нет window.claude и загрузки с CDN, адрес Supabase подставлен при сборке');
 await p.evaluate(()=>document.getElementById('quick').click());await p.waitForTimeout(800);
 ok(await p.evaluate(()=>document.querySelectorAll('.tc').length>=48||document.querySelectorAll('#board > *').length>40),'поле партии построено');
 ok(!await p.evaluate(()=>/t\.me|wa\.me|vk\.com|Telegram|WhatsApp/i.test(document.body.innerHTML)),'в разметке нет Telegram, WhatsApp, VK');
 ok(!await p.evaluate(()=>[...document.querySelectorAll('a[href]')].some(a=>/^https?:/.test(a.getAttribute('href')))),'нет ссылок на внешние сайты');
 ok(p.reqs.length===0,'внешних сетевых запросов нет: '+p.reqs.join(' '));ok(p.errs.length===0,'в консоли 0 ошибок: '+p.errs.join(';'));await p.ctx.close()}
/* 2. экраны без прокрутки страницы */
for(const [w,h] of [[1920,1080],[1366,768],[1300,950],[390,844],[360,740]]){const p=await mk(REAL,w,h);
 const sc=()=>p.evaluate(()=>({sh:document.documentElement.scrollHeight,ih:innerHeight,sw:document.documentElement.scrollWidth,iw:innerWidth}));
 let s=await sc();await p.screenshot({path:OUT+'/'+w+'x'+h+'-home.png'});ok(s.sh<=s.ih+1&&s.sw<=s.iw+1,w+'x'+h+' главный экран без прокрутки страницы ('+JSON.stringify(s)+')');
 await p.evaluate(()=>document.getElementById('quick').click());await p.waitForTimeout(1200);s=await sc();await p.screenshot({path:OUT+'/'+w+'x'+h+'-field.png'});
 ok(s.sw<=s.iw+1&&(w<=700||s.sh<=s.ih+1),w+'x'+h+' поле партии без прокрутки'+(w<=700?' по ширине (на телефоне вкладки)':'')+' ('+JSON.stringify(s)+')');
 ok(p.errs.length===0&&p.reqs.length===0,w+'x'+h+' без ошибок и внешних запросов');await p.ctx.close()}
/* 3. фильтр имени, пауза, реклама, инкогнито: тестовая сборка PLATFORM=pikabu */
{const p=await mk(TEST,1300,950);
 await p.fill('#nm0','Сука');await p.fill('#nm1','Greg');await p.evaluate(()=>{document.getElementById('ty1').value='h'});await p.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(700);
 ok(await T(p,'S.ps[0].name')==='Игрок'&&await T(p,'S.ps[1].name')==='Greg','фильтр имени: «Сука» заменено на «Игрок», обычное имя сохранено');
 await p.context().clearCookies();await p.ctx.close()}
{const p=await mk(TEST,1300,950);await p.evaluate(()=>document.getElementById('quick').click());await p.waitForTimeout(700);
 ok(await p.evaluate(()=>!document.getElementById('pauseov')||document.getElementById('pauseov').hidden),'пока игрок смотрит в игру, окна «Пауза» на экране нет');
 /* ход бота идёт */
 await T(p,'(()=>{S.turn=1;S.phase="roll";S.again=false;S.msg="";hooks.render();hooks.botNext(200)})()');await p.waitForTimeout(100);
 await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'))});await p.waitForTimeout(200);
 ok(await T(p,'PACE.paused')===true,'скрытие вкладки ставит игру на паузу');
 const snap=()=>T(p,'JSON.stringify([S.round,S.turn,S.phase,S.ps.map(q=>q.pos+":"+q.cash)])');const s0=await snap();await p.waitForTimeout(3500);const s1=await snap();
 console.log(s0,s1);ok(s0===s1,'пока вкладка скрыта, ходы ботов не идут (состояние не меняется)');
 await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});document.dispatchEvent(new Event('visibilitychange'))});await p.waitForTimeout(1500);
 ok(await p.evaluate(()=>{const e=document.getElementById('pauseov');return !!e&&!e.hidden&&/Продолжить/.test(e.innerText)}),'при возврате показано окно «Пауза» с кнопкой «Продолжить»');
 ok(await snap()===s1,'после возврата ходы без нажатия «Продолжить» не возобновляются');
 await p.screenshot({path:OUT+'/pause.png'});await p.click('#pauseGo');await p.waitForTimeout(4000);
 ok(await T(p,'PACE.paused')===false&&await p.evaluate(()=>document.getElementById('pauseov').hidden),'«Продолжить» закрывает окно и снимает паузу');
 ok(await snap()!==s1,'после «Продолжить» ходы ботов идут дальше');
 /* потеря фокуса окна */
 await p.evaluate(()=>window.dispatchEvent(new Event('blur')));await p.waitForTimeout(150);ok(await T(p,'PACE.paused')===true,'потеря фокуса (blur) тоже ставит паузу');await p.click('#pauseGo');
 ok(p.errs.length===0,'в консоли 0 ошибок: '+p.errs.join(';'));await p.ctx.close()}
/* инкогнито: хранилище бросает ошибки */
{const p=await mk(TEST,1300,950,()=>{const bad={get(){throw new DOMException('denied','SecurityError')}};try{Object.defineProperty(window,'localStorage',bad);Object.defineProperty(window,'sessionStorage',bad)}catch(e){}});
 await p.evaluate(()=>document.getElementById('quick').click());await p.waitForTimeout(900);
 ok(await T(p,'S.ps.length')===3,'с недоступным localStorage игра запускается и идёт');ok(p.errs.length===0,'ошибки хранилища не ломают игру: '+p.errs.slice(0,2).join(';'));await p.ctx.close()}
await b.close();console.log(bad?'ПРОВАЛ: '+bad:'smoke-pikabu пройден');process.exit(bad?1:0)})();
