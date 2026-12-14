// Темы: переключатель, сохранение выбора, контраст всего видимого текста не ниже 4,5:1, скриншоты
const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots/design';let fails=0;
const ok=(c,t,x)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||x===undefined?'':' -> '+JSON.stringify(x)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
const SCENE='S.turn=0;S.round=5;S.again=false;S.debts=[];S.offer=null;S.phase="roll";S.msg="Ходит "+cur().name;S.own={1:{o:0,br:0},3:{o:0,br:2},9:{o:1,br:5},13:{o:2,br:3},21:{o:1,br:1},26:{o:2,br:4},39:{o:3,br:0},44:{o:0,br:0},32:{o:1,br:0,m:1},14:{o:2,br:0}};[7,12,30,45].forEach((v,k)=>{if(S.ps[k])S.ps[k].pos=v});render()';
/* контраст: цвет текста против всех цветов фона под ним (для градиентов берётся худший) */
const contrast=()=>{
 const parse=s=>{const out=[];const re=/rgba?\(([^)]+)\)|color\(srgb ([^)]+)\)/g;let m;while((m=re.exec(s))){if(m[1]){const v=m[1].split(/[ ,\/]+/).map(Number);out.push([v[0],v[1],v[2],v.length>3?v[3]:1])}else{const v=m[2].split(/[ \/]+/).map(Number);out.push([v[0]*255,v[1]*255,v[2]*255,v.length>3?v[3]:1])}}return out};
 const over=(f,b)=>[0,1,2].map(i=>f[i]*f[3]+b[i]*(1-f[3])).concat(1);
 const lum=c=>{const a=[0,1,2].map(i=>{const x=c[i]/255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]};
 const ratio=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const bad={};let n=0;
 for(const el of document.querySelectorAll('body *')){
  const text=[...el.childNodes].filter(x=>x.nodeType===3&&x.textContent.trim().length>1).map(x=>x.textContent.trim()).join(' ');if(!text||el.tagName==='OPTION'||el.tagName==='SCRIPT'||el.tagName==='STYLE')continue;
  const r=el.getBoundingClientRect();if(!r.width||!r.height||r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)continue;
  const cs=getComputedStyle(el);if(cs.visibility==='hidden')continue;
  /* выключенные кнопки и выбывшие игроки не в счёт */
  if(el.closest(':disabled,.out,.dis,.dim,.mg,.fxm,#fxcap,.dblb'))continue;
  let op=1,chain=[];for(let e=el;e;e=e.parentElement){op*=+getComputedStyle(e).opacity;chain.push(e)}if(op<.6)continue;
  /* модальное окно перекрывает страницу: под ним не меряем */
  const dlg=[...document.querySelectorAll('.ov:not([hidden])')];if(dlg.length&&!dlg.some(d=>d.contains(el)))continue;
  let bgs=[[8,18,16,1]];
  for(const e of chain.reverse()){const s=getComputedStyle(e);const img=s.backgroundImage,col=parse(s.backgroundColor)[0];
   if(col&&col[3]>0)bgs=bgs.map(b=>over(col,b));
   if(img&&img!=='none'&&!img.includes('url(')&&s.backgroundClip!=='text'&&s.webkitBackgroundClip!=='text'){const stops=parse(img);if(stops.length){const next=[];for(const b of bgs)for(const st of stops)next.push(over(st,b));
      const seen={};bgs=next.filter(c=>{const k=c.map(x=>Math.round(x/6)).join();return seen[k]?0:(seen[k]=1)}).slice(0,60)}}}
  let fgs=parse(cs.color);if(fgs[0]&&fgs[0][3]===0)fgs=parse(cs.backgroundImage);if(!fgs.length)continue;
  const worst=Math.min(...bgs.flatMap(b=>fgs.map(f=>ratio(over([f[0],f[1],f[2],f[3]*op],b),b))));n++;
  const px=parseFloat(cs.fontSize),big=px>=24||px>=18.66&&+cs.fontWeight>=700;
  if(worst<(big?3:4.5)){const k=(el.id?'#'+el.id:el.tagName.toLowerCase()+'.'+el.className)+' «'+text.slice(0,24)+'»';bad[el.tagName+el.className+cs.color]=k+' '+worst.toFixed(2)}}
 return{n,bad:Object.values(bad)}};
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 const open=async(size,theme)=>{const[w,h]=size.split('x').map(Number),phone=w<900;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone}),p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));if(theme)await p.addInitScript(t=>{if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem('bm-theme',t)}},theme);await p.goto(srv.url);return p};
 {const p=await open('1366x768');ok(await p.evaluate(()=>document.documentElement.dataset.bm==='night'),'по умолчанию «Ночь»');
  await p.selectOption('#setup [data-skin-theme]','day');ok(await p.evaluate(()=>document.documentElement.dataset.bm==='day'&&localStorage.getItem('bm-theme')==='day'),'переключатель в меню меняет тему и запоминает в bm-theme');
  await p.reload();ok(await p.evaluate(()=>document.documentElement.dataset.bm==='day'),'после перезагрузки тема сохранилась');
  await p.click('#go');await p.waitForTimeout(400);await p.click('#optBtn');await p.selectOption('#optov [data-skin-theme]','maket');await p.click('#optX');ok(await p.evaluate(()=>document.documentElement.dataset.bm==='maket'&&getComputedStyle(document.getElementById('board'),'::after').maskImage.includes('gradient')),'тему можно сменить во время партии; у «Макета» дымка по краям');
  ok(await T(p,'CAT.filter(c=>c.type==="theme").length===4&&CAT.every(c=>c.unlock==="free"&&c.price===null)'),'темы в каталоге косметики');await p.context().close()}
 for(const theme of['night','day','bright','maket']){
  for(const size of['1366x768','844x390','390x844']){const p=await open(size,theme);const found=[];let total=0;
   const scan=async label=>{await p.waitForTimeout(250);const r=await p.evaluate(contrast);total+=r.n;for(const x of r.bad)found.push(label+': '+x)};
   await scan('меню');await p.selectOption('#ty3','b').catch(()=>{});await p.click('#go');await p.waitForTimeout(400);await T(p,SCENE);await p.waitForTimeout(1700);
   await p.screenshot({path:`${OUT}/theme-${theme}-${size}.png`});await scan('партия');
   await T(p,'S.phase="buy";S.offer=47;cur().pos=47;render()');await p.waitForTimeout(1500);await scan('покупка');
   await T(p,'S.phase="audit";render()');await scan('донос');
   await T(p,'S.phase="roll";render();card(3)');await scan('окно клетки');await T(p,'$("modal").hidden=true;tradeUI(cur(),S.ps[1])');await scan('сделка');
   await T(p,'$("modal").hidden=true;S.phase="tele";cur().pos=24;S.tele=teleRandom(cur());teleUI()');await scan('перелёт');
   await T(p,'$("modal").hidden=true;S.phase="roll";render();newsOpen(true)');await scan('новости');await T(p,'newsOpen(false)');
   if(size!=='1366x768'){for(const tab of['players','firms']){await p.click(`#mnav [data-tab="${tab}"]`);await scan(tab)}}
   ok(!found.length,`${theme} ${size}: контраст не ниже 4,5:1 (${total} подписей)`,[...new Set(found.map(x=>x.replace(/^[^:]+: /,'')))].slice(0,14));
   await p.context().close()}}
 ok(!errs.length,'ошибок в консоли: '+errs.length,errs.slice(0,6));console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
