// Опубликованный сайт открывается: меню, начало партии, картинки, ход, без ошибок
const {chromium}=require('playwright-core');
const URL='https://greg278974-maker.github.io/biznes-mir/';
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots/live';require('fs').mkdirSync(OUT,{recursive:true});let fails=0;
const ok=(c,t,x)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||x===undefined?'':' -> '+JSON.stringify(x)));if(!c)fails++};
(async()=>{const b=await chromium.launch({channel:'msedge'});
 for(const size of['1366x768','390x844','844x390']){const[w,h]=size.split('x').map(Number),phone=w<900;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone}),p=await ctx.newPage();const errs=[],bad=[],assets=new Set();
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
  p.on('response',r=>{const u=r.url();if(r.status()>=400)bad.push(r.status()+' '+u.replace(URL,''));if(u.startsWith(URL)){if(/\/assets\//.test(u)&&r.status()===200)assets.add(u.split('/assets/')[1].split('/')[0])}});
  const res=await p.goto(URL+'?v='+Date.now(),{waitUntil:'load'});ok(res.status()===200&&await p.title()==='Бизнес Мир'&&await p.isVisible('#go'),size+': сайт открывается, меню на экране',res.status());
  await p.click('#go');await p.waitForTimeout(2500);
  ok(await p.evaluate(()=>!!document.querySelector('#me .ava>img')&&document.querySelector('#me .ava>img').naturalWidth===512),size+': партия началась, аватар с рамкой');
  await p.evaluate(()=>document.querySelector('.turn [data-a="roll"]').click());await p.waitForTimeout(2500);
  ok(['buildings','dice','frames','tokens'].every(k=>assets.has(k)),size+': картинки зданий, кубиков, рамок и фишек загружаются',[...assets]);
  ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),size+': нет горизонтальной прокрутки');
  console.log('     404:',JSON.stringify([...new Set(bad)]));ok(!errs.filter(x=>!/status of 404/.test(x)).length&&!bad.filter(x=>!/favicon/.test(x)).length,size+': без ошибок в консоли и пропавших файлов игры',[errs.slice(0,4),bad.slice(0,4)]);
  await p.screenshot({path:`${OUT}/${size}.png`});await ctx.close()}
 console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,600));process.exit(1)});
