// Скриншоты оформления: node design-shots.js <do|posle>
const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots/design';const TAG=process.argv[2]||'posle';
const SCENE='S.turn=0;S.round=5;S.again=false;S.debts=[];S.offer=null;S.phase="roll";S.msg="Ходит "+cur().name;S.own={1:{o:0,br:0},3:{o:0,br:2},9:{o:1,br:0},13:{o:2,br:0},21:{o:1,br:0},26:{o:2,br:0},39:{o:3,br:0},44:{o:0,br:0},32:{o:1,br:0,m:1}};[7,12,30,45].forEach((v,k)=>{if(S.ps[k])S.ps[k].pos=v});S.dice=[3,5];render()';
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});
 const list=[['1366x768','night'],['390x844','night'],['844x390','night']];if(TAG!=='do')list.push(['1366x768','day'],['1366x768','bright']);
 for(const[size,theme]of list){const[w,h]=size.split('x').map(Number),phone=w<900;
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone}),p=await ctx.newPage();
  await p.addInitScript(t=>localStorage.setItem('bm-theme',t),theme);await p.goto(srv.url);await p.selectOption('#ty3','b').catch(()=>{});await p.click('#go');await p.waitForTimeout(300);
  await p.evaluate(c=>window.__t(c),SCENE);await p.waitForTimeout(2200);
  await p.screenshot({path:`${OUT}/${TAG}-${size}-${theme}.png`});await ctx.close()}
 await b.close();srv.close()})();
