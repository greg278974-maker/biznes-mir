// Наклонное поле: точность кликов по 48 клеткам, размер и обрезка названий, поле и здания целиком на экране
const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots/design';let fails=0;
const ok=(c,t,x)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||x===undefined?'':' -> '+JSON.stringify(x)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
/* все компании куплены, уровни разные, две в залоге */
const FULL='S.turn=0;S.phase="roll";S.debts=[];S.offer=null;S.own={};OWN.forEach((i,k)=>{S.own[i]={o:k%S.ps.length,br:cells[i].t==="p"?k%6:0}});S.own[6].m=1;S.own[6].br=0;S.own[41].m=1;S.own[41].br=0;[2,2,13,26].forEach((v,k)=>{if(S.ps[k])S.ps[k].pos=v});render()';
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 for(const size of(process.argv[2]||'1366x768,1920x1080,1280x720,1440x900,1024x768,900x700,820x1180,1366x650,390x844,360x640,844x390').split(',')){const[w,h]=size.split('x').map(Number),phone=w<900&&size!=='820x1180';
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone}),p=await ctx.newPage();p.on('pageerror',e=>errs.push(size+' '+e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
  await p.addInitScript(()=>localStorage.setItem('bm-view','field'));
  await p.goto(srv.url);await p.selectOption('#ty1','h');await p.selectOption('#ty3','b').catch(()=>{});await p.click('#go');await p.waitForTimeout(500);
  for(const full of[false,true]){if(full){await T(p,FULL);await p.waitForTimeout(900)}
   const r=await p.evaluate(()=>{const b3=document.body.classList.contains('b3d'),miss=[],small=[],cut=[];let min=99;
    for(let i=0;i<48;i++){const c=document.getElementById('c'+i);c.scrollIntoView({block:'nearest'});const q=c.getBoundingClientRect();
     /* у срезанных углов центр внутри фигуры */
     const at=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2),got=at&&at.closest('.c');if(got!==c)miss.push([i,at&&(at.id||at.className.baseVal!==undefined?at.id||at.tagName:at.className)]);
     if(!b3)continue;for(const t of c.querySelectorAll('b,small')){if(!t.offsetWidth)continue;const f=parseFloat(getComputedStyle(t).fontSize);if(t.tagName==='B'){min=Math.min(min,f);if(f<11)small.push([i,f])}
       if(t.offsetLeft<-1||t.offsetTop<-1||t.offsetLeft+t.offsetWidth>c.offsetWidth+1||t.offsetTop+t.offsetHeight>c.offsetHeight+1||(getComputedStyle(t).writingMode.startsWith('vertical')?t.scrollHeight>t.offsetHeight+2:t.scrollWidth>t.offsetWidth+2))cut.push([i,t.textContent])}}
    scrollTo(0,0);const R=e=>e.getBoundingClientRect(),bd=R(document.getElementById('board'));let L=bd.left,Rt=bd.right,Tp=bd.top,Bt=bd.bottom;
    for(const e of document.querySelectorAll('.c,.bxl>.bd')){if(!e.getClientRects().length)continue;const q=R(e);L=Math.min(L,q.left);Rt=Math.max(Rt,q.right);Tp=Math.min(Tp,q.top);Bt=Math.max(Bt,q.bottom)}
    const over=[];for(const s of['.pl-left','.pl-right','#psum','#newsbar']){const e=document.querySelector(s);if(!e||!e.getClientRects().length)continue;const q=R(e);if(Math.min(q.right,Rt)-Math.max(q.left,L)>1&&Math.min(q.bottom,Bt)-Math.max(q.top,Tp)>1)over.push(s)}
    const mid=document.querySelector('.mid'),mr=[...mid.children].filter(e=>e.offsetParent===mid&&e.offsetHeight&&(e.offsetTop+e.offsetHeight>mid.clientHeight+1)).map(e=>e.id||e.className);
    const lg=document.getElementById('log');
    return{b3,min,miss,small,cut,over,mr,log:lg.offsetParent?lg.offsetHeight:null,inView:L>=-1&&Rt<=innerWidth+1,bottom:Math.round(Bt),vh:innerHeight,bld:document.querySelectorAll('.bxl>.bd').length,wide:document.documentElement.scrollWidth>innerWidth}});
   const n=size+(full?' (все куплены)':'');
   ok(!r.miss.length,n+': центры 48 клеток попадают в свою клетку'+(r.b3?', поле наклонено':', без наклона'),r.miss.slice(0,6));
   if(r.b3){ok(!r.small.length&&!r.cut.length,n+': названия от '+r.min.toFixed(1)+' px и помещаются в клетку',r.cut.slice(0,8));ok(!r.over.length&&!r.mr.length,n+': поле не налезает на панели, центр помещается (журнал '+r.log+' px)',[r.over,r.mr])}
   ok(r.inView&&!r.wide,n+': поле не обрезано по ширине');
   if(full&&!phone&&await T(p,'typeof bldDraw!=="undefined"'))ok(r.bld===await T(p,'OWN.length'),n+': зданий '+r.bld);
   await p.screenshot({path:`${OUT}/board-${size}${full?'-здания':''}.png`})}
  /* настоящий клик мышью открывает карточку нужной клетки */
  if(!phone){const bad=[];for(const i of[1,13,26,39,47,5]){const q=await p.evaluate(i=>{const e=document.getElementById('c'+i);e.scrollIntoView({block:'nearest'});const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},i);await p.mouse.click(q[0],q[1]);
     const t=await p.evaluate(()=>{const m=document.getElementById('modal');const v=m.hidden?'':m.querySelector('h2').textContent;m.hidden=true;return v});if(t!==await T(p,`cells[${i}].n.replace('\u00ad','')`))bad.push([i,t])}
   ok(!bad.length,size+': клик мышью открывает карточку той же клетки',bad)}
  await ctx.close()}
 ok(!errs.length,'ошибок в консоли: '+errs.length,errs.slice(0,6));console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
