// Здания: уровни, особый тип, залог, стройка, боксы на телефоне, 200/404
const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots/buildings';require('fs').mkdirSync(OUT,{recursive:true});let fails=0;
const ok=(c,t,x)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||x===undefined?'':' -> '+JSON.stringify(x)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
/* шесть клеток: 0..5 филиалов, технопарк и залог */
const SIX='S.turn=0;S.phase="roll";S.debts=[];S.offer=null;S.own={1:{o:0,br:0},3:{o:0,br:1},6:{o:1,br:2},13:{o:2,br:3},26:{o:1,br:4},39:{o:3%S.ps.length,br:5},14:{o:2,br:0},44:{o:0,br:0,m:1}};S.ps[0].pos=39;render()';
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 const open=async(size,block,extra)=>{const[w,h]=size.split('x').map(Number),phone=w<900;const ctx=await b.newContext(Object.assign({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone},extra)),p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(size+' '+e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));const seen={};p.on('response',r=>{seen[r.url().replace(/^.*\/assets\//,'')]=r.status()});p.seen=seen;
  if(block)await p.route(block,r=>r.fulfill({status:404}));await p.goto(srv.url);await p.selectOption('#ty1','h');await p.selectOption('#ty3','b').catch(()=>{});await p.click('#go');await p.waitForTimeout(700);return p};
 for(const size of['1366x768','1920x1080','844x390','390x844','360x640']){const p=await open(size);
  if(size==='1366x768')ok(p.seen['buildings/b3.webp']===200,'assets/buildings/b3.webp отдаётся с кодом 200 при старте партии',p.seen['buildings/b3.webp']);
  await T(p,SIX);await p.waitForTimeout(1600);await p.screenshot({path:`${OUT}/${size}.png`});
  const phone=!size.startsWith('1');
  if(!phone){const r=await p.evaluate(()=>{const ids=[...document.querySelectorAll('.bxl>.bd')].map(e=>e.querySelector('img').getAttribute('src').replace(/^data.*/,'серая').replace('assets/buildings/',''));
     const hit=(a,c)=>Math.max(0,Math.min(a.right,c.right)-Math.max(a.left,c.left))*Math.max(0,Math.min(a.bottom,c.bottom)-Math.max(a.top,c.top));
     const names=[];for(const i of document.querySelectorAll('.bxl>.bd>img')){const a=i.getBoundingClientRect();for(const t of document.querySelectorAll('.c b,.c small')){if(!t.offsetWidth)continue;const q=t.getBoundingClientRect();if(hit(a,q)>q.width*q.height*.25)names.push(t.textContent)}}
     const tall=[...document.querySelectorAll('.bxl>.bd')].map(e=>e.offsetHeight/document.getElementById('c1').offsetWidth);
     return{ids,names,max:Math.max(...tall),mg:document.querySelectorAll('.bxl>.bd.mg').length,ring:getComputedStyle(document.querySelector('.bxl>.bd'),'::before').borderTopColor,z:[+getComputedStyle(document.getElementById('bxl')).zIndex,+getComputedStyle(document.getElementById('fxl')).zIndex],cnt:[...document.querySelectorAll('.bxl>.bd>em')].map(e=>e.textContent).join()}});
   for(const f of['b1.webp','b2.webp','b3.webp','b4.webp','b5.webp','f4.webp','серая'])ok(r.ids.includes(f),size+': на поле есть '+f,r.ids);
   ok(r.mg===1&&r.z[0]<r.z[1]&&r.cnt==='1,2,3,4',size+': залог серый, здания под фишками, счётчики филиалов '+r.cnt,r);
   ok(r.max<=1.96,size+': здания крупнее, высота не больше 1,9 ширины клетки ('+r.max.toFixed(2)+')');ok(!r.names.length,size+': здания не закрывают названия',r.names.slice(0,6))}
  else{const r=await p.evaluate(()=>{const v=e=>e&&e.getClientRects().length;const box=[...document.querySelectorAll('.tc:not(.sp) .tbd')];return{tape:document.body.classList.contains('tape'),hs:box.length?[...new Set(box.map(e=>e.offsetHeight))]:[],img:document.querySelectorAll('.tc .tbd img').length,card:!!v(document.querySelector('#ccard .cbd img')),mini:document.querySelectorAll('#mini img[data-spr^="buildings"]').length,cardH:document.querySelector('#ccard .cbd')&&document.querySelector('#ccard .cbd').offsetHeight}});
   ok(r.img>0&&r.hs.length===1&&r.hs[0]>=40&&r.mini===0,size+': в ленте бокс здания одной высоты '+r.hs+' px, на миникарте зданий нет',r);{await p.click('[data-view="field"]');await p.waitForTimeout(500);const h=await p.evaluate(()=>{const e=document.querySelector('#ccard .cbd img');return e?e.closest('.cbd').offsetHeight:0});ok(h>=(size==='844x390'?40:60),size+': в виде «Поле» здание в карточке клетки ('+h+' px)')}}
  await p.context().close()}
 /* лента: покупка и постройка не двигают блоки */
 for(const size of['390x844','360x640','844x390']){const p=await open(size);await T(p,'S.turn=0;S.phase="roll";S.debts=[];S.own={};S.ps[0].pos=9;UI.mobSel=null;render()');await p.waitForTimeout(1700);
  const R=()=>p.evaluate(()=>['#tape','.tc.sel .tbd','.tc.sel .tpz','#ccard','#psum','#acts'].map(s=>{const e=document.querySelector(s);if(!e)return s+':нет';const q=e.getBoundingClientRect();return[Math.round(q.top),Math.round(q.height)].join('/')}));
  const a=await R();await T(p,'S.own={9:{o:0,br:0}};render()');await p.waitForTimeout(900);const c=await R();await T(p,'S.own[9].br=5;render()');await p.waitForTimeout(900);const d=await R();
  ok(JSON.stringify(a)===JSON.stringify(c)&&JSON.stringify(c)===JSON.stringify(d),size+': покупка и постройка не меняют позиции блоков',[a,c,d]);
  await p.screenshot({path:`${OUT}/${size}-башня.png`});await p.evaluate(()=>{const e=document.querySelector('.tc.sel');e&&e.click()});await p.context().close()}
 /* самый тяжёлый случай: все клетки под башнями, центр с кнопками и текстом свободен */
 for(const size of['1366x768','1920x1080','1280x720','1024x768','820x1180']){const p=await open(size);await T(p,'S.turn=0;S.phase="roll";S.debts=[];OWN.forEach((i,k)=>{S.own[i]={o:k%S.ps.length,br:cells[i].t==="p"?5:0}});render()');await p.waitForTimeout(1700);
  const r=await p.evaluate(()=>{const bad={};const parts=[...document.querySelectorAll('.mid h1,.mid .sub,.mid .clead,.mid #msg,.mid .turn b,.mid .turn button,.mid .turn p,.mid #log')].filter(e=>e.getClientRects().length&&e.textContent.trim());
   for(const i of document.querySelectorAll('.bxl>.bd>img')){const a=i.getBoundingClientRect();for(const e of parts){const q=e.getBoundingClientRect(),x=Math.min(a.right,q.right)-Math.max(a.left,q.left),y=Math.min(a.bottom,q.bottom)-Math.max(a.top,q.top);if(x>5&&y>5)bad[e.id||e.className||e.tagName]=Math.round(Math.max(bad[e.id||e.className||e.tagName]||0,Math.min(x,y)))}}return{bad,log:document.getElementById('log').offsetHeight}});
  ok(!Object.keys(r.bad).length,size+': башни не заходят на кнопки и текст центра (журнал '+r.log+' px)',r.bad);await p.screenshot({path:`${OUT}/${size}-все-башни.png`});await p.context().close()}
 /* стройка */
 for(const[mode,min,max]of[['f',900,1250],['s',350,600],['o',0,80]]){const p=await open('1366x768');
  await T(p,`OPT.build="${mode}";S.turn=0;S.phase="roll";S.debts=[];S.own={};render()`);await p.waitForTimeout(300);
  await T(p,'S.own={9:{o:0,br:0}};render()');await p.waitForTimeout(40);
  const r=await p.evaluate(()=>{const a=document.querySelector('.bxl>.bd').getAnimations({subtree:true});return{n:a.length,ms:Math.max(0,...a.map(x=>x.effect.getComputedTiming().endTime)),stg:document.querySelectorAll('.stg').length,props:[...new Set(a.flatMap(x=>x.effect.getKeyframes().flatMap(k=>Object.keys(k))))].filter(k=>!['offset','easing','composite','computedOffset'].includes(k))}});
  ok(r.ms>=min&&r.ms<=max&&r.stg===(mode==='f'?3:mode==='s'?1:0)&&r.props.every(k=>k==='opacity'||k==='transform'),'стройка «'+{f:'полная',s:'короткая',o:'выкл'}[mode]+'»: '+Math.round(r.ms)+' мс, стадий '+r.stg,r);
  if(mode==='f'){await p.waitForTimeout(300);await p.screenshot({path:OUT+'/1366x768-стройка.png'});await T(p,'S.own[9].br=1;render()');await p.waitForTimeout(60);await p.mouse.click(5,760);await p.waitForTimeout(60);
   ok(await p.evaluate(()=>!document.querySelector('.stg')&&!document.querySelector('.bxl>.bd').getAnimations({subtree:true}).length),'тап пропускает стройку');
   /* продажа и ротация */
   await p.waitForTimeout(500);await T(p,'delete S.own[9];render()');await p.waitForTimeout(100);ok(await p.evaluate(()=>document.querySelectorAll('.bxl>.bd').length===1),'здание уходит плавно');await p.waitForTimeout(350);ok(await p.evaluate(()=>!document.querySelectorAll('.bxl>.bd').length),'через 300 мс здания нет');
   await T(p,'S.own={13:{o:1,br:0}};render()');await p.waitForTimeout(700);await T(p,'rotReplace(13);S.rotNews={id:9,list:[{i:13,text:"смена"}]};render()');await p.waitForTimeout(500);ok(await p.evaluate(()=>!document.querySelectorAll('.bxl>.bd').length)&&await T(p,'!S.own[13]'),'ротация: здание ушедшей компании исчезло, у новой клетки пусто')}
  await p.context().close()}
 {const p=await open('1366x768',null,{reducedMotion:'reduce'});await T(p,'S.own={9:{o:0,br:0}};render()');await p.waitForTimeout(40);ok(await p.evaluate(()=>!document.querySelector('.stg')&&!document.querySelector('.bxl>.bd').getAnimations({subtree:true}).length),'меньше движения: здание сразу, без стройки');await p.context().close()}
 /* картинки зданий не загружаются */
 for(const size of['1366x768','390x844']){const p=await open(size,'**/assets/buildings/**');await T(p,SIX);await p.waitForTimeout(900);
  ok(await p.evaluate(()=>document.querySelectorAll('.bx').length>0&&!document.querySelector('.bd>img:not(.stg)')),size+': вместо зданий запасные коробки');await T(p,'S.turn=0;S.phase="roll";S.ps[0].pos=2;render()');await p.click('.turn [data-a="roll"]');await p.waitForTimeout(2500);ok(await T(p,'S.ps[0].pos!==2'),size+': игра продолжается');await p.screenshot({path:`${OUT}/${size}-404.png`});await p.context().close()}
 /* онлайн: здания совпадают у хоста и гостя */
 const ctx=await b.newContext({viewport:{width:1366,height:768}});const A=await ctx.newPage(),B=await ctx.newPage();for(const q of[A,B])q.on('pageerror',e=>errs.push(e.message));
 await A.goto(srv.url+'?local');await A.click('#netBtn');await A.fill('#netName','Алиса');await A.selectOption('#netN','3');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
 await B.goto(srv.url+'?local&room='+code);await B.fill('#netName','Борис');await B.click('#netFind');await B.click('[data-seat="1"]');await A.waitForFunction(()=>/Борис/.test(document.getElementById('netSeats').textContent));await A.click('#netStart');await B.waitForFunction(()=>window.__t('!!S'));
 await T(A,'S.own={1:{o:0,br:0},3:{o:1,br:3},9:{o:2,br:5},14:{o:1,br:0},44:{o:0,br:0,m:1}};render();netPublish()');await B.bringToFront();await B.waitForTimeout(2500);
 const sig=p=>p.evaluate(()=>[...document.querySelectorAll('.bxl>.bd')].map(e=>e.style.getPropertyValue('--pc')+(e.classList.contains('mg')?' залог ':' ')+e.querySelector('img').getAttribute('src').slice(0,40)).sort().join('|'));
 const a=await sig(A),c=await sig(B);ok(a===c&&a.split('|').length===5,'онлайн: здания у хоста и гостя совпадают',[a,c]);
 ok(!errs.length,'ошибок в консоли: '+errs.length,errs.slice(0,6));console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
