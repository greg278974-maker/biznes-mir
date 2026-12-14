// Этап 4: аватар, рамки и титулы, порядок блоков, без наложений
const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots/stage4';require('fs').mkdirSync(OUT,{recursive:true});let fails=0;
const ok=(c,t,x)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||x===undefined?'':' -> '+JSON.stringify(x)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
const sp=x=>String(x).replace(/ /g,' ');
const fame=(name,total)=>JSON.stringify({[name.toLowerCase()]:{name,total,wins:2,games:5}});
const NAMES=['Стартапер','Бизнесмен','Магнат','Олигарх','Мультимиллионер','Миллиардер'];
/* видимые перекрытия и обрезки */
const layout=p=>p.evaluate(()=>{const q=s=>document.querySelector(s),R=e=>e&&e.getClientRects().length?e.getBoundingClientRect():null;
 const hit=(a,b)=>a&&b&&Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
 const me=R(q('#me')),over=[];if(!me)return{me:false};
 for(const s of['#tdice .dice','.mid .dice','#vsw','#mrnd','#mtot','#players','#cards','#gamebox','#psum','#newsbar','.board .c','#mini>i','#acts','#mnav','#log']){const b=R(q(s));if(b&&!q('#me').contains(q(s))&&hit(me,b)&&!(s==='.board .c'))over.push(s)}
 const snd=R(q('#sndBtn'));for(const b of document.querySelectorAll('#gameActs button,#optBtn')){if(hit(snd,R(b)))over.push('звук на '+b.textContent)}
 const clip=[];for(const s of['#gamebox','#cards','.pl-right']){const e=q(s),r=R(e);if(!r)continue;if(innerWidth>1250&&(r.bottom>innerHeight+1&&s!=='.pl-right'))clip.push(s+' '+Math.round(r.bottom-innerHeight))}
 const frame=q('#me .ava>img'),win=R(q('#me .avw')),ava=R(q('#me .ava'));
 const text=[...document.querySelectorAll('#me .mi>span,#me .mi small,#mtot')].filter(e=>e.getClientRects().length&&e.scrollWidth>e.clientWidth+1).map(e=>e.textContent);
 return{me:true,inView:me.right<=innerWidth+1&&me.left>=-1&&me.top>=-1,top:Math.round(me.top),right:me.left>innerWidth/2,over,clip,frame:frame&&frame.getAttribute('src'),loaded:frame&&frame.complete&&frame.naturalWidth===512,share:win&&ava?+(win.width/ava.width).toFixed(2):0,radius:getComputedStyle(q('#me .avw')).borderRadius,txt:q('#me').textContent.replace(/ /g,' '),cut:text,strip:(q('#mtot')||{}).textContent||'',wide:document.documentElement.scrollWidth>innerWidth}});
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 const open=async(size,total,view)=>{const[w,h]=size.split('x').map(Number),phone=w<900&&size!=='820x1180';const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone}),p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(size+' '+e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
  await p.addInitScript(([f,v])=>{if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('bm-fame',f);localStorage.setItem('bm-view',v)}window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(window.__go&&!e.hadRecentInput)window.__cls+=e.value}).observe({type:'layout-shift'})},[fame('Игрок',total),view||'tape']);
  await p.goto(srv.url);return p};
 const begin=async p=>{await p.selectOption('#ty1','h');await p.fill('#nm1','Вторая');await p.selectOption('#ty3','b').catch(()=>{});await p.click('#go');await p.waitForTimeout(700)};
 /* все шесть титулов: суммы у порогов */
 {const vals=[0,5000,15000,40000,100000,1000000];for(let n=0;n<6;n++){const p=await open('1366x768',vals[n]);const set=await p.textContent('#tt0');await begin(p);const l=await layout(p);
   ok(set.startsWith(NAMES[n])&&new RegExp('^assets/frames/f'+(n+1)+'(_[123])?[.]webp'+String.fromCharCode(36)).test(l.frame)&&l.loaded&&l.txt.includes(NAMES[n])&&(n===5?/высший титул/:/до /).test(l.txt),NAMES[n]+' при накопленном '+vals[n]+': рамка f'+(n+1)+', строка на экране настройки и в аватаре',[set,l.frame,l.txt]);
   await p.screenshot({path:`${OUT}/титул-${n+1}.png`,clip:{x:1040,y:40,width:326,height:260}});await p.context().close()}
  const p=await open('1366x768',4999);await begin(p);ok((await layout(p)).txt.includes('Стартапер')&&/до Бизнесмена \$1 000/.test((await layout(p)).txt),'у самого порога: ещё Стартапер, «до Бизнесмена $1 000»',(await layout(p)).txt);await p.context().close()}
 for(const size of['1366x768','1920x1080','1280x720','1024x768','820x1180','390x844','360x640','844x390'])for(const view of size==='390x844'||size==='360x640'||size==='844x390'?['tape','field']:['field']){
  const p=await open(size,1000000,view),name=size+(view==='tape'?' лента':'');
  await p.screenshot({path:`${OUT}/${size}-настройка.png`});await begin(p);await p.evaluate(()=>{window.__go=true});
  let l=await layout(p);await p.screenshot({path:`${OUT}/${size}-${view}.png`});
  ok(l.me&&l.inView&&l.loaded&&l.share===.72&&l.radius==='8%',name+': аватар на экране, окно 72% рамки, скруглённый квадрат',l);
  ok(!l.over.length&&!l.clip.length&&!l.wide,name+': аватар ничего не перекрывает, кубики и «Лента/Поле» открыты, звук не на кнопках',[l.over,l.clip,l.wide]);
  const phone=await p.evaluate(()=>matchMedia('(max-width:600px), (orientation:portrait) and (max-width:700px), (orientation:landscape) and (max-height:520px)').matches);
  if(!phone)ok(l.right||size==='820x1180'||size==='1024x768',name+': аватар вверху справа (на средней ширине над игроками)',l.top);
  if(+size.split('x')[0]>1250){const o=await p.evaluate(()=>[...document.querySelectorAll('.pl-right>*')].map(e=>e.id||(e.querySelector('h2')||{}).textContent));ok(o[0]==='me'&&o.length===3&&o[2]==='gamebox',name+': правая колонка: аватар, приёмы, партия',o);ok(await p.evaluate(()=>!!document.querySelector('.pl-left>.box:first-child #players')),name+': левая колонка начинается с игроков');
   await p.click('#optBtn');const opt=await p.evaluate(()=>{const d=document.querySelector('#optov .dlg').getBoundingClientRect();return{n:document.querySelectorAll('#optov select').length,in:d.bottom<=innerHeight&&d.top>=0}});ok(opt.n===5&&opt.in,name+': окно настроек целиком, пять настроек',opt);await p.screenshot({path:`${OUT}/${size}-настройки.png`});await p.click('#optX')}
  ok(await p.evaluate(()=>[...document.querySelectorAll('#me .mi>span,#me .mi small')].filter(e=>e.getClientRects().length).every(e=>e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().bottom<=document.getElementById('me').getBoundingClientRect().bottom+1)),name+': строки у аватара не обрезаны');
  if(+size.split('x')[0]>1250){const seen=await p.evaluate(()=>{const l=document.getElementById('players').getBoundingClientRect();return[...document.querySelectorAll('#players .pl>b')].filter(e=>e.getBoundingClientRect().bottom<=l.bottom+1).length});ok(seen===4,name+': все четыре игрока видны без прокрутки',seen)}
  /* ничего не прыгает при смене хода и денег */
  for(let k=1;k<=4;k++){await T(p,`S.turn=${k%2};S.phase="roll";cur().cash+=${k*137};render()`);await p.waitForTimeout(500)}
  ok(await p.evaluate(()=>window.__cls<.001),name+': CLS 0 при смене хода и капитала',await p.evaluate(()=>window.__cls));
  /* титулы в списках */
  const li=await p.evaluate(()=>({list:document.querySelectorAll('#players .pth .ava').length,framed:document.querySelectorAll('#players .pth .ava>img[data-spr^="frames/"]').length,bots:document.querySelectorAll('#players .pth .ava.plain').length,sum:document.querySelectorAll('#psum .pc>.ava').length,t:document.getElementById('players').textContent}));
  ok(li.list===4&&li.framed===2&&li.bots===2&&li.sum===4&&/Миллиардер · Капитал/.test(li.t),name+': в списках рамки у людей, у ботов без рамок и титулов',li);
  await p.click('#me');const pr=await p.evaluate(()=>{const m=document.getElementById('modal');return{t:m.hidden?'':document.getElementById('mbody').innerText,fits:document.querySelector('#modal .dlg').getBoundingClientRect().bottom<=innerHeight+1}});
  ok(/Миллиардер/.test(pr.t)&&/Партий: 5, побед: 2/.test(pr.t)&&/Выбрать (фишку|аватар)/.test(pr.t)&&pr.fits,name+': окно профиля',pr);await p.screenshot({path:`${OUT}/${size}-${view}-профиль.png`});
  await p.click('#profTk');const phoneUI=await p.evaluate(()=>window.__t('MQ.matches')),attr=phoneUI?'data-skin':'data-face';const free=await p.evaluate(a=>document.querySelector('#pickov ['+a+']:not([disabled]):not(.on)').getAttribute(a),attr);await p.click(`[${attr}="${free}"]`);ok(await T(p,phoneUI?`viewer().token==="${free}"`:`viewer().avatar===${free}`)&&await p.evaluate(([f,ph])=>document.querySelector('#me .avw img').getAttribute('src')===(ph?'assets/tokens/'+f:'assets/avatars/a'+f)+'.webp',[free,phoneUI]),name+': смена фишки из профиля');
  const bad=await p.evaluate(()=>{const out=[];for(let i=0;i<48;i++){window.__t('UI.mobSel=null;document.getElementById("modal").hidden=true');const e=document.getElementById('c'+i)&&document.getElementById('c'+i).offsetWidth?document.getElementById('c'+i):document.querySelector('.tc[data-i="'+i+'"]');e.click();if(!(innerWidth>=700&&innerHeight>520?!document.getElementById('modal').hidden:window.__t('UI.mobSel==='+i)))out.push(i)}document.getElementById('modal').hidden=true;return out});
  ok(!bad.length,name+': все 48 клеток нажимаются',bad);ok(await T(p,'[...Array(600)].every(()=>{const v=rnd(6);return v>=1&&v<=6})'),name+': кубик даёт 1-6');
  /* итоги: титул вырос */
  await p.evaluate(()=>localStorage.setItem('bm-fame',JSON.stringify({'игрок':{name:'Игрок',total:4000,wins:0,games:1}})));await T(p,'S.ps.forEach((q,k)=>{q.cash=k?500:3000;delete q.title});S.own={};endGame()');await p.waitForTimeout(900);
  const res=await p.evaluate(()=>({t:document.getElementById('mbody').innerText.replace(/ /g,' '),n:document.querySelectorAll('.tres').length,pop:document.querySelectorAll('.newt.pop').length,f:document.querySelector('.tres .ava>img').getAttribute('src'),w:document.documentElement.scrollWidth>innerWidth}));
  ok(res.n===2&&/Стартапер → Бизнесмен/.test(res.t)&&/\+\$3 000 000 к накопленному/.test(res.t)&&/Новый титул: Бизнесмен/.test(res.t)&&res.pop>=1&&new RegExp('^assets/frames/f2(_[123])?[.]webp'+String.fromCharCode(36)).test(res.f)&&!res.w,name+': итоги с титулами людей и блоком «Новый титул»',res);
  await p.screenshot({path:`${OUT}/${size}-${view}-итоги.png`});await p.context().close()}
 /* без анимации и без картинок рамок */
 {const p=await open('1366x768',100000);await p.route('**/assets/frames/**',r=>r.fulfill({status:404}));await p.evaluate(()=>localStorage.setItem('bm-anim',JSON.stringify({move:'o'})));await p.reload();await begin(p);await p.waitForTimeout(600);
  ok(await p.evaluate(()=>!document.querySelector('#me .ava>img')&&!!document.querySelector('#me .ava.plain .avw img')),'без картинок рамок: окно с цветной обводкой');await p.evaluate(()=>localStorage.setItem('bm-fame','{}'));await T(p,'S.ps.forEach(q=>q.cash=9000);endGame()');ok(await p.evaluate(()=>document.querySelectorAll('.newt').length>=1&&!document.querySelector('.newt.pop')),'анимация выключена: «Новый титул» без движения');await p.context().close()}
 /* две вкладки: титулы видны обоим */
 const ctxA=await b.newContext({viewport:{width:1366,height:768}}),A=await ctxA.newPage(),ctxB=ctxA,B=await ctxB.newPage();for(const q of[A,B]){q.on('pageerror',e=>errs.push(e.message));q.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()))}
 await B.setViewportSize({width:390,height:844});await A.goto(srv.url+'?local');await A.evaluate(()=>localStorage.setItem('bm-fame',JSON.stringify({greg:{name:'Greg',total:50000,wins:3,games:9},'алекс':{name:'Алекс',total:16000,wins:1,games:4}})));await A.reload();
 await A.click('#netBtn');await A.fill('#netName','Greg');await A.selectOption('#netN','3');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
 await B.goto(srv.url+'?local&room='+code);await B.fill('#netName','Алекс');await B.click('#netFind');await B.click('[data-seat="1"]');await A.waitForFunction(()=>/Алекс/.test(document.getElementById('netSeats').textContent));await A.click('#netStart');await B.waitForFunction(()=>window.__t('!!S'));await A.waitForTimeout(900);
 const titles=p=>T(p,'JSON.stringify(S.ps.map(q=>q.title===undefined?-1:q.title))');ok(await titles(A)==='[3,2,-1]'&&await titles(B)==='[3,2,-1]','сеть: титулы обоих в снимке',[await titles(A),await titles(B)]);
 for(const[q,n]of[[A,'ведущий'],[B,'гость']]){await q.bringToFront();await q.waitForTimeout(500);const t=await q.evaluate(()=>document.getElementById('players').textContent);ok(/Олигарх/.test(t)&&/Магнат/.test(t),'сеть: '+n+' видит оба титула',t)}
 await A.bringToFront();await T(A,'S.ps.forEach((q,k)=>q.cash=k===1?30000:100);S.own={};endGame()');await B.bringToFront();await B.waitForFunction(()=>window.__t('S.over'));await B.waitForTimeout(700);
 const ra=sp(await A.evaluate(()=>document.getElementById('mbody').innerText)),rb=sp(await B.evaluate(()=>document.getElementById('mbody').innerText));
 ok(/Магнат → Олигарх/.test(ra)&&/Магнат → Олигарх/.test(rb)&&/\+\$30 000 000/.test(rb),'сеть: оба видят рост титула гостя',[ra.slice(0,300),rb.slice(0,300)]);
 const gf=await B.evaluate(()=>JSON.parse(localStorage.getItem('bm-fame'))['алекс']);ok(gf&&gf.games>=5,'сеть: гость записал свой результат',gf);
 await A.bringToFront();await A.click('#rmGo');await B.bringToFront();await B.waitForFunction(()=>window.__t('!S.over&&S.gid===1'),null,{timeout:8000});ok(await titles(B)==='[3,3,-1]','сеть: в новой партии титул гостя обновился',await titles(B));
 await B.evaluate(()=>document.querySelector('#me').click());await B.click('#profTk');const sk=await B.evaluate(()=>document.querySelector('#pickov [data-skin]:not([disabled]):not(.on)').dataset.skin);await B.click(`[data-skin="${sk}"]`);await A.waitForTimeout(1500);ok(await T(A,`S.ps[1].token==="${sk}"`),'сеть: гость сменил фишку из профиля, ведущий получил');
 ok(!errs.length,'ошибок в консоли: '+errs.length,errs.slice(0,6));console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
