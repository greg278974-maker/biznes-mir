// Этап 21: съёмка промоматериалов для GamePush. Запуск одной командой: node tools/promo-capture.mjs
// Пишет в promo/: shots-1280x720 (6 png), shots-720x1280 (5 png), video-raw (2 webm). Папка promo/ в .gitignore.
// Нужны: сборка dist-test (скрипт соберёт её сам, если нет), Edge (channel msedge), ffprobe для длительности (если есть).
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {existsSync,mkdirSync,readFileSync,readdirSync,statSync,renameSync,rmSync,writeFileSync} from 'node:fs';
import {execSync,spawnSync} from 'node:child_process';
import {dirname,join,extname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const {chromium}=require(existsSync(resolve(dirname(fileURLToPath(import.meta.url)),'..','tests','node_modules','playwright-core'))?resolve(dirname(fileURLToPath(import.meta.url)),'..','tests','node_modules','playwright-core'):'playwright-core');
const ROOT=resolve(dirname(fileURLToPath(import.meta.url)),'..');
/* --platform: переснять только 04-trade и итоговые кадры (06-end, 04-end) со сборки площадки (dist-pikabu-test: PLATFORM=pikabu с хуком window.__t), SDK подменён моком без рекламы */
const PLAT=process.argv.includes('--platform');
const ONLY=PLAT?new Set(['L:04-trade.png','L:06-end.png','P:04-end.png']):null;
const PROMO=join(ROOT,'promo'),DIST=join(ROOT,PLAT?'dist-pikabu-test':'dist-test');
const D_LAND=join(PROMO,'shots-1280x720'),D_PORT=join(PROMO,'shots-720x1280'),D_VID=join(PROMO,'video-raw');
for(const d of [D_LAND,D_PORT,D_VID])mkdirSync(d,{recursive:true});
if(PLAT&&!existsSync(join(DIST,'index.html'))){console.log('Нет dist-pikabu-test: SUPABASE_URL=https://stub-project.supabase.co SUPABASE_ANON_KEY=stub BM_TEST=1 PLATFORM=pikabu npx vite build --outDir dist-pikabu-test --emptyOutDir');process.exit(1)}
if(!existsSync(join(DIST,'index.html'))){console.log('Собираю dist-test...');execSync('node tests/build-test.js',{cwd:ROOT,stdio:'inherit'})}

/* ---- локальный сервер сборки dist-test ---- */
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'};
const srv=createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=join(DIST,u);
 if(!f.startsWith(DIST)||!existsSync(f)||statSync(f).isDirectory()){r.statusCode=u==='/favicon.ico'?204:404;return r.end()}
 r.setHeader('content-type',MIME[extname(f)]||'application/octet-stream');r.end(readFileSync(f))});
await new Promise(ok=>srv.listen(0,ok));const URL_='http://localhost:'+srv.address().port+'/';
const browser=await chromium.launch({channel:'msedge'});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);

/* ---- сцена: середина партии, круг 5 из 12, 3 игрока, компании разных цветов, деньги разные ---- */
const SCENE=`S.turn=0;S.round=5;S.trades=0;S.again=false;S.debts=[];S.offer=null;S.phase="roll";S.msg="Ходит "+S.ps[S.turn].name;
 S.own={1:{o:0,br:0},3:{o:0,br:2},9:{o:1,br:0},13:{o:2,br:0},21:{o:1,br:0},26:{o:2,br:0},39:{o:0,br:0},44:{o:0,br:0},32:{o:1,br:0},17:{o:2,br:0}};
 [7,18,30].forEach((v,k)=>{if(S.ps[k])S.ps[k].pos=v});[1840,1260,980].forEach((v,k)=>{if(S.ps[k])S.ps[k].cash=v});
 S.dice=[3,5];log("Круг 5: Нефтегазовый сектор дорожает");render()`;
/* первая свободная обычная компания (не занята и не в SCENE) */
const FREE=`(()=>{for(let i=14;i<48;i++){if(cells[i].t==='p'&&!S.own[i])return i}return -1})()`;

const prep=async(ctx)=>{if(PLAT){const {sdkScript}=require('../tests/gp-mock.js');await ctx.route(/^https?:\/\/(?!localhost)/,r=>r.abort());await ctx.route(/(gs\.eponesh\.com|gamepush\.com)\/.*game-score\.js/,r=>r.fulfill({contentType:'text/javascript',body:sdkScript({cfg:{preloader:false,fullscreen:false,rewarded:false}})}))}
 await ctx.addInitScript(()=>{localStorage.setItem('bm-theme','night');localStorage.setItem('bm-tut','1');localStorage.setItem('bm-pace','f');localStorage.setItem('bm-snd','0');localStorage.setItem('bm-name','Игрок')})};
const openGame=async(p)=>{await p.goto(URL_);await p.waitForSelector('#go',{state:'visible'});await p.waitForTimeout(500)};
const startGame=async(p)=>{await p.evaluate(()=>{['h','b','b','x'].forEach((v,k)=>{document.getElementById('ty'+k).value=v});document.getElementById('rounds').value='12';document.getElementById('go').click()});await p.waitForTimeout(500)};
const shot=async(p,dir,name,w,h)=>{if(ONLY&&!ONLY.has((dir===D_LAND?'L:':'P:')+name))return;await p.waitForTimeout(2000);await p.screenshot({path:join(dir,name)})};
const nocursor=p=>p.addStyleTag({content:'*{cursor:none!important}'});

/* ---- A и B: скриншоты ---- */
async function shots(dir,w,h,mobile,list){
 const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile});await prep(ctx);
 const p=await ctx.newPage();p.on('pageerror',e=>console.log('ОШИБКА СТРАНИЦЫ: '+e.message));
 await openGame(p);await nocursor(p);
 const has=n=>list.includes(n);
 if(has('menu')){await shot(p,dir,'01-menu.png')}
 if(has('league')){await p.evaluate(()=>{document.getElementById('hmore').open=true});await shot(p,dir,'05-league.png');await p.evaluate(()=>{document.getElementById('hmore').open=false})}
 await startGame(p);await T(p,SCENE);await p.waitForTimeout(500);
 if(mobile)await p.evaluate(()=>{const b=document.querySelector('#mnav [data-tab=field]');if(b)b.click()});
 await shot(p,dir,'02-field.png');
 /* окно покупки: человек на свободной клетке, вопрос «Купить?» */
 const free=await T(p,FREE);await T(p,`(()=>{S.ps[0].pos=${free};S.phase="buy";S.offer=${free};log(S.ps[0].name+" на клетке "+cells[${free}].n.replace("\u00ad","")+". Купить за "+fmt(value(${free}))+"?");render()})()`);
 await shot(p,dir,'03-buy.png');
 if(has('trade')){
  /* кнопка сделки в панели «Игроки» или в карточке чужой компании */
  await T(p,`(()=>{S.offer=null;S.phase="roll";S.ps[0].pos=7;render()})()`);await p.waitForTimeout(300);
  const ok=await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Сделк|Обмен|Предложить/i.test(x.textContent)&&x.getBoundingClientRect().width>0&&!x.disabled);if(b){b.click();return b.textContent.trim()}return ''});
  console.log('кнопка сделки: «'+ok+'»');await p.waitForTimeout(500);
  if(!ok)console.log('ПРЕДУПРЕЖДЕНИЕ: кнопка сделки не найдена');
  /* в сделке выбрана одна компания соперника и одна своя, «Предложить» активна */
  const sel=await p.evaluate(()=>{const m=document.getElementById('modal');const cb=[...m.querySelectorAll('input[type=checkbox]:not(:disabled)')].filter(x=>x.getBoundingClientRect().width>0||x.offsetParent);const mid=m.getBoundingClientRect().left+m.getBoundingClientRect().width/2;
   const own=cb.find(x=>x.getBoundingClientRect().left<mid),his=cb.filter(x=>x.getBoundingClientRect().left>=mid).pop();let n=0;for(const x of [own,his])if(x){x.click();n++}return n});
  await p.waitForTimeout(300);console.log('в сделке отмечено компаний: '+sel+', «Предложить» активна: '+await p.evaluate(()=>{const b=[...document.querySelectorAll('#modal button')].find(x=>/^Предложить$/.test(x.textContent.trim()));return !!b&&!b.disabled}));
  await shot(p,dir,'04-trade.png');await p.evaluate(()=>{const m=document.getElementById('modal');if(m)m.hidden=true});
 }
 /* конец партии */
 await T(p,`(()=>{S.offer=null;S.phase="roll";S.ps[0].pos=7;render();endGame()})()`);await p.waitForTimeout(800);
 await shot(p,dir,has('trade')?'06-end.png':'04-end.png');
 if(PLAT)console.log('итог '+(has('trade')?'1280x720':'720x1280')+': внешних ссылок и кнопок Telegram/ВКонтакте: '+await p.evaluate(()=>{const m=document.getElementById('modal');return [...m.querySelectorAll('a[href]')].length+(/Telegram|ВКонтакте|t\.me|vk\.com|https?:\/\//i.test(document.body.innerHTML.replace(/<script[\s\S]*?<\/script>/g,'').replace(/<svg[\s\S]*?<\/svg>/g,''))?1000:0)}));
 await ctx.close()}
const L_LAND=['menu','league','trade'],L_PORT=['menu','league'];
await shots(D_LAND,1280,720,false,L_LAND);
await shots(D_PORT,720,1280,true,L_PORT);

/* ---- C: сырые видео ---- */
async function video(file,w,h,mobile){
 const tmp=join(D_VID,'_tmp_'+w);rmSync(tmp,{recursive:true,force:true});mkdirSync(tmp,{recursive:true});
 const ctx=await browser.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile,recordVideo:{dir:tmp,size:{width:w,height:h}}});await prep(ctx);
 const t0=Date.now(),at=async s=>{const d=s*1000-(Date.now()-t0);if(d>0)await sleep(d)};const log=m=>console.log('  ['+((Date.now()-t0)/1000).toFixed(1)+' с] '+m);
 const p=await ctx.newPage();p.on('pageerror',e=>console.log('ОШИБКА СТРАНИЦЫ: '+e.message));
 /* жёсткий предел записи 20 секунд */
 const kill=setTimeout(()=>{console.log('ПРЕДЕЛ 20 с: закрываю запись');ctx.close().catch(()=>{})},20000);
 try{
  await openGame(p);await nocursor(p);log('меню');
  /* 0-3 с: меню, пауза, «Играть» */
  await at(2.8);await p.evaluate(()=>{['h','b','b','x'].forEach((v,k)=>{document.getElementById('ty'+k).value=v});document.getElementById('rounds').value='12';document.getElementById('go').click()});log('Играть');
  /* 3-6 с: старт, поле, бросок человеком; сцену ставим сразу, чтобы бросок вёл на свободную клетку */
  await p.waitForFunction(()=>window.__t&&window.__t('!!S&&S.ps.length===3'),null,{timeout:4000}).catch(()=>{});
  await T(p,`(()=>{S.turn=0;S.phase="roll";S.again=false;S.round=5;S.trades=0;S.ps[0].cash=1840;S.ps[1].cash=1260;S.ps[2].cash=980;S.own[1]={o:0,br:0};S.own[9]={o:1,br:0};S.own[13]={o:2,br:0};S.own[21]={o:1,br:0};S.own[26]={o:2,br:0};S.own[3]={o:0,br:0};
   const free=(()=>{for(let i=14;i<48;i++){if(cells[i].t==='p'&&!S.own[i])return i}return -1})();S.ps[0].pos=(free-7+48)%48;S.ps[1].pos=18;S.ps[2].pos=30;render()})()`);
  await p.waitForSelector('[data-a=roll]',{timeout:3000}).catch(()=>log('кнопки броска нет'));
  await at(3.7);
  /* звук не должен съесть случайные числа перед кубиками: на время клика глушим sfx через hooks и подставляем 3 и 4 */
  await T(p,`(()=>{const o=Math.random,sf=hooks.sfx;let n=0;hooks.sfx=()=>{};Math.random=()=>{n++;return n===1?0.34:n===2?0.5:o()};setTimeout(()=>{Math.random=o;hooks.sfx=sf},600)})()`);
  await p.evaluate(()=>{const b=document.querySelector('[data-a=roll]');if(b)b.click()});await sleep(900);log('бросок, кубики '+await T(p,'S.dice'));
  /* 6-10 с: на свободной клетке окно покупки, «Купить» */
  await p.waitForSelector('[data-a=buy]',{timeout:5000}).catch(()=>log('кнопки покупки нет, фаза '+'?'));
  await at(5.4);log('окно покупки: '+await T(p,'S.phase'));
  await p.evaluate(()=>{const b=document.querySelector('[data-a=buy]');if(b)b.click()});log('Купить, клетка '+await T(p,'JSON.stringify(S.own[S.ps[0].pos])'));
  await at(6.1);await p.evaluate(()=>{const b=document.querySelector('[data-a=end]');if(b)b.click()});log('конец хода, фаза '+await T(p,'S.phase'));
  /* 10-14 с: ходят боты сами */
  for(let k=0;k<100&&!(await T(p,'S.turn===0&&S.phase==="roll"'));k++)await sleep(100);
  log('боты сходили, ходит '+await T(p,'S.turn'));
  /* 14-17 с: второй бросок человека, строка «Впереди» */
  await at(13.8);
  await p.evaluate(()=>{const b=document.querySelector('[data-a=roll]');if(b)b.click()});log('второй бросок, ходит '+await T(p,'S.turn'));
  await at(17.4);
 }catch(e){console.log('ОШИБКА СЦЕНАРИЯ: '+e.message)}
 clearTimeout(kill);const dur=(Date.now()-t0)/1000;
 const vp=p.video();await ctx.close();const src=await vp.path();
 const dst=join(D_VID,file);rmSync(dst,{force:true});renameSync(src,dst);rmSync(tmp,{recursive:true,force:true});
 console.log('  записано '+file+', по часам скрипта '+dur.toFixed(1)+' с');return dur}
const videoRun=async(file,w,h,mobile)=>{console.log('Видео '+file);return video(file,w,h,mobile)};
const durs={};
if(!PLAT)durs['land-1920x1080.webm']=await videoRun('land-1920x1080.webm',1920,1080,false);
if(!PLAT)durs['port-1080x1920.webm']=await videoRun('port-1080x1920.webm',1080,1920,true);
await browser.close();srv.close();

/* ---- проверка размеров и итоговая таблица ---- */
const png=f=>{const b=readFileSync(f);return [b.readUInt32BE(16),b.readUInt32BE(20)]};
const kb=f=>(statSync(f).size/1024).toFixed(0);
let bad=0;const rows=[];
for(const [dir,w,h] of [[D_LAND,1280,720],[D_PORT,720,1280]])for(const n of readdirSync(dir).filter(x=>x.endsWith('.png')&&(!ONLY||ONLY.has((dir===D_LAND?'L:':'P:')+x))).sort()){const f=join(dir,n),[pw,ph]=png(f);const okk=pw===w&&ph===h;if(!okk)bad++;rows.push([(dir===D_LAND?'shots-1280x720/':'shots-720x1280/')+n,pw+'x'+ph+(okk?'':' НЕВЕРНО'),kb(f),'']);}
const probe=f=>{const r=spawnSync('ffprobe',['-v','error','-show_entries','format=duration:stream=width,height','-of','json',f],{encoding:'utf8'});try{const j=JSON.parse(r.stdout);return {d:+j.format.duration,w:j.streams[0].width,h:j.streams[0].height}}catch(e){return null}};
for(const n of PLAT?[]:readdirSync(D_VID).filter(x=>x.endsWith('.webm')).sort()){const f=join(D_VID,n),i=probe(f);rows.push(['video-raw/'+n,i?i.w+'x'+i.h:'?',kb(f),i?i.d.toFixed(1)+' с (ffprobe)':durs[n].toFixed(1)+' с (по часам скрипта)'])}
console.log('\nФайл | Размер в пикселях | КБ | Длительность');for(const r of rows)console.log(r.join(' | '));
if(!PLAT)writeFileSync(join(PROMO,'report.txt'),rows.map(r=>r.join(' | ')).join('\n'));
console.log(bad?'ПРОВАЛ: неверных размеров '+bad:'Размеры всех png верные');process.exit(bad?1:0);
