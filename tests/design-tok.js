// Фишка стоит на своей клетке: середина каждой фишки внутри прямоугольника клетки, все 48 клеток
const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots/design';let fails=0;
const ok=(c,t,x)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||x===undefined?'':' -> '+JSON.stringify(x)));if(!c)fails++};
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 for(const[size,themes]of[['1366x768',['night','day','bright','maket']],['1920x1080',['night','day','bright','maket']],['1280x720',['night']],['820x1180',['night']],['390x844',['night']],['844x390',['night']]])for(const theme of themes){
  const[w,h]=size.split('x').map(Number),phone=w<900&&size!=='820x1180';const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone}),p=await ctx.newPage();
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
  await p.addInitScript(t=>{localStorage.setItem('bm-theme',t);localStorage.setItem('bm-view','field')},theme);await p.goto(srv.url);await p.selectOption('#ty1','h');await p.selectOption('#ty3','b').catch(()=>{});await p.click('#go');await p.waitForTimeout(600);
  const r=await p.evaluate(()=>{const t=window.__t,out=[],crowd=[];
   const check=(i,sel)=>{const c=document.getElementById('c'+i).getBoundingClientRect(),res=[];for(const e of document.querySelectorAll(sel)){const q=e.getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2;if(!(x>c.left&&x<c.right&&y>c.top&&y<c.bottom))res.push([i,e.dataset.p,Math.round(x-c.left),Math.round(y-c.top),Math.round(c.width),Math.round(c.height)])}return res};
   /* по очереди все фишки из набора, чтобы проверить и самые высокие */
   const all=t('TOKENS');
   for(let i=0;i<48;i++){t(`S.turn=0;S.phase="roll";S.ps[0].token="${all[i%14]}";S.ps.forEach((q,k)=>q.pos=k?(${i}+11*k)%48:${i});render()`);out.push(...check(i,'.fxl>.tk.me'));
     t(`S.ps.forEach((q,k)=>{q.pos=${i};q.token=["p2","t7","p1","t3"][k]});render()`);crowd.push(...check(i,'.fxl>.tk'))}
   return{out,crowd,n:document.querySelectorAll('.fxl>.tk').length,b3:document.body.classList.contains('b3d')}});
  ok(!r.out.length,`${size} ${theme}${r.b3?', наклон':''}: 48 из 48 клеток, середина своей фишки внутри клетки`,r.out.slice(0,6));
  ok(!r.crowd.length,`${size} ${theme}: четыре фишки веером, все середины внутри клетки`,r.crowd.slice(0,6));
  if(theme==='night'){await p.evaluate(()=>window.__t('S.ps.forEach((q,k)=>{q.pos=[24,23,0,13][k];q.token=["t1","p2","t7","p4"][k]});render()'));await p.waitForTimeout(500);await p.screenshot({path:`${OUT}/tok-${size}.png`});
   await p.evaluate(()=>window.__t('S.ps.forEach((q,k)=>q.pos=24);render()'));await p.waitForTimeout(400);await p.screenshot({path:`${OUT}/tok-${size}-угол.png`})}
  await ctx.close()}
 ok(!errs.length,'ошибок в консоли: '+errs.length,errs.slice(0,6));console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
