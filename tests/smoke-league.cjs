// Этап 16: карточка лиги и пояснение на главном экране: открывается, закрывается, не вызывает прокрутку; баннер и правила стола. node smoke-league.cjs [папка снимков]
// Нужна сборка dist-test (node tests/build-test.js)
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after16');fs.mkdirSync(OUT,{recursive:true});
const D=path.join(__dirname,'..','dist-test'),M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2'};
const s=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';const f=path.join(D,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)}).listen(0,async()=>{
 const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t,x)=>{console.log((c?'ОК ':'СБОЙ ')+t+(c&&x===undefined?'':' '+JSON.stringify(x)));if(!c)bad++};
 const scroll=p=>p.evaluate(()=>{const d=document.querySelector('.sdlg');return{dlg:d.scrollHeight>d.clientHeight+1,doc:document.documentElement.scrollHeight>innerHeight+1}});
 for(const [w,h] of [[1280,720],[1920,1080],[390,844],[360,740]]){
  const c=await b.newContext({viewport:{width:w,height:h},reducedMotion:'no-preference'});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('http://localhost:'+s.address().port+'/');await p.waitForSelector('#hlg .hl');await p.waitForTimeout(700);const tag=w+'x'+h;
  const s0=await scroll(p);ok(!s0.dlg&&!s0.doc,tag+': меню без прокрутки',s0);
  const fit=await p.evaluate(()=>{const m=document.querySelector('.hmid');return[m.scrollHeight,m.clientHeight]});ok(fit[0]<=fit[1]+1,tag+': содержимое центральной панели помещается',fit);
  const lg=await p.evaluate(()=>document.querySelectorAll('#hlg .hl').length);ok(lg===6,tag+': шесть лиг');
  const wide=w>768&&h>=700;const ban=await p.evaluate(()=>{const e=document.getElementById('hban');return e&&e.getBoundingClientRect().height>0});ok(ban===wide,tag+': баннер лиги '+(wide?'виден':'скрыт на малом экране'));
  const rules=await p.evaluate(()=>{const e=document.getElementById('hrules');return e?e.innerText:''});ok(/Игроков: 3 \(людей 1, ботов 2\)/.test(rules)&&/Партия: /.test(rules),tag+': правила стола',rules);
  /* закрытая лига: карточка с замком и условием */
  await p.click('#hlg .hl:nth-child(2)');await p.waitForTimeout(350);
  const card=await p.evaluate(()=>{const e=document.getElementById('hcard');return{vis:!e.hidden&&e.getBoundingClientRect().height>0,t:e.innerText,lock:!!e.querySelector('.lk'),exp:document.querySelector('#hlg .hl:nth-child(2)').getAttribute('aria-expanded')}});
  ok(card.vis&&/Лига 2 · Приказчик/.test(card.t)&&/не хватает\s+\$15\s000\s000/.test(card.t)&&/Что даёт/.test(card.t)&&card.lock&&card.exp==='true',tag+': карточка закрытой лиги с замком и условием',card.t);
  const s1=await scroll(p);ok(!s1.dlg&&!s1.doc,tag+': с карточкой нет прокрутки',s1);
  const inside=await p.evaluate(()=>{const c=document.getElementById('hcard'),a=c.getBoundingClientRect(),g=document.getElementById('hlg').getBoundingClientRect();return a.top>=0&&a.left>=0&&a.right<=innerWidth&&(a.bottom<=g.top||g.height===0)&&c.scrollHeight<=c.clientHeight+1});ok(inside,tag+': карточка целиком на экране, лиги и кнопки под ней видны');
  await p.screenshot({path:OUT+'/'+tag+'-card.png'});
  await p.click('#hcard .hcx');await p.waitForTimeout(150);ok(await p.evaluate(()=>document.getElementById('hcard').hidden),tag+': крестик закрывает карточку');
  await p.click('#hlg .hl:nth-child(1)');await p.waitForTimeout(250);ok(await p.evaluate(()=>/Открыта сразу/.test(document.getElementById('hcard').innerText)),tag+': первая лига открыта сразу');
  await p.keyboard.press('Escape');await p.waitForTimeout(150);ok(await p.evaluate(()=>document.getElementById('hcard').hidden),tag+': Esc закрывает карточку');
  await p.click('#hlg .hl:nth-child(3)');await p.click('#hlg .hl:nth-child(3)');await p.waitForTimeout(150);ok(await p.evaluate(()=>document.getElementById('hcard').hidden),tag+': повторный клик по лиге закрывает');
  /* пояснение */
  await p.click('#hwhat');await p.waitForTimeout(300);const wt=await p.evaluate(()=>document.getElementById('hcard').innerText);
  ok(/Что такое лиги/.test(wt)&&/минимум два человека/.test(wt)&&wt.split(/[.!?]/).filter(x=>x.trim()).length<=6,tag+': пояснение «Что такое лиги?»');
  const s2=await scroll(p);ok(!s2.dlg&&!s2.doc,tag+': с пояснением нет прокрутки',s2);await p.keyboard.press('Escape');
  /* главный акцент: одна золотая кнопка */
  ok(await p.evaluate(()=>[...document.querySelectorAll('.sdlg button.gold')].filter(e=>e.getBoundingClientRect().width>0).length)===1,tag+': одна главная кнопка «Играть»');
  await p.screenshot({path:OUT+'/'+tag+'.png'});ok(errs.length===0,tag+': ошибок консоли нет',errs);await c.close()}
 /* анимации: включены -> класс live; настройка «выкл» и reduced-motion -> без анимации */
 {const c=await b.newContext({viewport:{width:1920,height:1080},reducedMotion:'no-preference'});const p=await c.newPage();await p.goto('http://localhost:'+s.address().port+'/');await p.waitForSelector('#hlg .hl');
  ok(await p.evaluate(()=>getComputedStyle(document.querySelector('.hbe .emb')).animationName!=='none'),'анимация иконки лиги есть при обычных настройках');await c.close()}
 {const c=await b.newContext({viewport:{width:1920,height:1080},reducedMotion:'reduce'});const p=await c.newPage();await p.goto('http://localhost:'+s.address().port+'/');await p.waitForSelector('#hlg .hl');
  ok(await p.evaluate(()=>getComputedStyle(document.querySelector('.hbe .emb')).animationName==='none'&&getComputedStyle(document.querySelector('#hlg .hl')).animationName==='none'),'prefers-reduced-motion: анимаций нет');await c.close()}
 {const c=await b.newContext({viewport:{width:1920,height:1080},reducedMotion:'no-preference'});const p=await c.newPage();await p.addInitScript(()=>localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'})));await p.goto('http://localhost:'+s.address().port+'/');await p.waitForSelector('#hlg .hl');
  ok(await p.evaluate(()=>getComputedStyle(document.querySelector('.hbe .emb')).animationName==='none'),'настройка «Анимации: выкл» отключает анимацию иконки');await c.close()}
 await b.close();s.close();console.log(bad?'ПРОВАЛ: '+bad:'smoke-league пройден');process.exit(bad?1:0)});
