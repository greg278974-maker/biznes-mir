// Прыжки блоков: 45 шагов партии против ботов. node jump.js <метка: do|posle> [размер...]
const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots';const TAG=process.argv[2]||'posle';
const ALL=['1366x768','1920x1080','390x844','360x640','844x390'];const SIZES=process.argv.slice(3).length?process.argv.slice(3):ALL;
const STEPS=45;
const init=([seed])=>{let a=seed;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 window.__cls=0;window.__src={};
 new PerformanceObserver(l=>{for(const e of l.getEntries()){if(!window.__on)continue;window.__cls+=e.value;for(const s of e.sources||[]){let n=s.node;if(!n)continue;if(n.nodeType!==1)n=n.parentElement;if(!n)continue;const k=n.id?'#'+n.id:n.parentElement&&n.parentElement.id?'#'+n.parentElement.id+'>'+n.tagName.toLowerCase():n.tagName.toLowerCase()+'.'+n.className;window.__src[k]=(window.__src[k]||0)+e.value}}}).observe({type:'layout-shift',buffered:true})};
const watch=()=>{const R={};window.__rects=R;
 const add=(k,e)=>{if(!e||!e.getClientRects().length)return;const r=e.getBoundingClientRect(),fixed=getComputedStyle(e).position==='fixed'||e.closest('.dock');
  const v=[r.left+(fixed?0:scrollX),r.top+(fixed?0:scrollY),r.width,r.height];const o=R[k]||(R[k]={lo:[...v],hi:[...v]});v.forEach((x,i)=>{o.lo[i]=Math.min(o.lo[i],x);o.hi[i]=Math.max(o.hi[i],x)})};
 window.__iv=setInterval(()=>{const q=s=>document.querySelector(s);
  /* во время открытого окна и на других вкладках не меряем */
  add('#acts',q('#acts'));add('#log',q('#log'));add('#msg',q('#msg'));add('#turnT',q('#turnT'));add('#hint',q('#hint'));add('.turn',q('.turn'));
  add('#players',q('#players'));add('#players box',q('#players')&&q('#players').parentElement);add('приёмы',q('#cards')&&q('#cards').parentElement);add('#gamebox',q('#gamebox'));add('#tab box',q('#tab')&&q('#tab').parentElement);
  add('#ccard',q('#ccard'));add('#psum',q('#psum'));add('#mlog',q('#mlog'));add('#tapeview',q('#tapeview'));add('#newsbar',q('#newsbar'));
  /* главная кнопка хода: первая в зоне кнопок */
  const main=document.querySelector('#acts button:not([data-aud])');add('главная кнопка',main)},80)};
async function drive(p){let steps=0,last='',guard=0;
 while(steps<STEPS&&guard++<1400){
  const st=await p.evaluate(()=>{const m=document.getElementById('modal');
   const rot=document.querySelector('#rotnews button');if(rot&&rot.getClientRects().length){rot.click();return null}
   if(!window.__t('S')||window.__t('S.over'))return'over';
   if(!m.hidden){const pick=m.querySelector('#auNo,#offNo,#taNo,.tp,[data-dmg],[data-dsh],[data-dbr],#dBust,#mclose,#trX');if(pick&&!pick.disabled)pick.click();return null}
   const b=[...document.querySelectorAll('#acts button')].filter(x=>!x.disabled&&x.getClientRects().length);
   if(b.length&&!window.__t('cur().bot')){const pref=['buy','roll','end','stay','notake'];let e;for(const s of pref){e=b.find(x=>x.dataset.a===s);if(e)break}e=e||b[0];
    if(e.dataset.a==='buy'&&window.__t('cur().cash<value(S.offer)'))e=b.find(x=>x.dataset.a==='skip')||e;e.click()}
   return window.__t('S.round+":"+S.turn+":"+S.phase+":"+S.log.length')});
  if(st==='over')break;if(st&&st!==last){last=st;steps++}
  await p.waitForTimeout(260)}
 return steps}
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});let fails=0;
 const results=await Promise.all(SIZES.map(async size=>{const[w,h]=size.split('x').map(Number),phone=w<900;
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone,deviceScaleFactor:1}),p=await ctx.newPage();const errs=[];
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
  await p.addInitScript(init,[7]);await p.goto(srv.url);await p.selectOption('#ty3','b').catch(()=>{});await p.evaluate(()=>{document.getElementById('hmore').open=true});await p.selectOption('#rounds','0');await p.click('#go');await p.waitForTimeout(1500);
  await p.screenshot({path:`${OUT}/jump-${TAG}-${size}-начало.png`});
  await p.evaluate(()=>{window.__on=true});await p.evaluate(watch);
  const steps=await drive(p);
  await p.screenshot({path:`${OUT}/jump-${TAG}-${size}-конец.png`});
  const r=await p.evaluate(()=>{clearInterval(window.__iv);return{cls:window.__cls,src:window.__src,rects:window.__rects,scroll:[document.documentElement.scrollWidth>innerWidth]}});
  await ctx.close();return{size,steps,errs,...r}}));
 for(const r of results){
  const move={};for(const[k,o]of Object.entries(r.rects)){const d=o.hi.map((x,i)=>Math.round(x-o.lo[i]));if(d.some(x=>x>1))move[k]=`x${d[0]} y${d[1]} w${d[2]} h${d[3]}`}
  /* строгие: зона кнопок, журнал, правая колонка, главная кнопка */
  const must=['#acts','#log','#players box','приёмы','#gamebox','главная кнопка'].filter(k=>move[k]);
  const good=r.cls<=0.02&&!must.length&&!r.errs.length&&r.steps>=STEPS;if(!good)fails++;
  console.log(`${good?'ОК  ':'СБОЙ'} ${r.size}: шагов ${r.steps}, CLS ${r.cls.toFixed(3)}, ошибок ${r.errs.length}`);
  console.log('      сдвиги:',JSON.stringify(move));
  const top=Object.entries(r.src).sort((a,b)=>b[1]-a[1]).slice(0,8).map(([k,v])=>k+' '+v.toFixed(3));if(top.length)console.log('      источники CLS:',top.join('; '));
  if(r.errs.length)console.log('      ',r.errs.slice(0,3))}
 console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
