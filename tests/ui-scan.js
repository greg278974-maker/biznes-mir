// Что прокручивается и что не помещается: node ui-scan.js <метка>
const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots/ui';const TAG=process.argv[2]||'posle';
const GAME='S.turn=0;S.round=5;S.phase="roll";S.debts=[];S.offer=null;S.msg="Ходит "+cur().name;S.own={1:{o:0,br:0},3:{o:0,br:2},13:{o:0,br:0},39:{o:0,br:0},9:{o:1,br:5},14:{o:2,br:0},21:{o:1,br:1},26:{o:2,br:4},44:{o:3,br:3},32:{o:1,br:0,m:1}};[3,3,30,45].forEach((v,k)=>{if(S.ps[k])S.ps[k].pos=v});for(let i=0;i<9;i++)log("Строка журнала номер "+i+": компания меняет руководство и переносит производство");render()';
const scrolls=p=>p.evaluate(()=>{const out=[];const de=document.documentElement;if(de.scrollHeight>innerHeight+1)out.push('страница +'+(de.scrollHeight-innerHeight));if(de.scrollWidth>innerWidth+1)out.push('страница вширь +'+(de.scrollWidth-innerWidth));
 for(const e of document.querySelectorAll('body *')){if(!e.getClientRects().length)continue;const c=getComputedStyle(e);if(!/(auto|scroll)/.test(c.overflowY+c.overflowX))continue;const dy=e.scrollHeight-e.clientHeight,dx=e.scrollWidth-e.clientWidth;if(dy>1||dx>1)out.push((e.id?'#'+e.id:'.'+e.className)+' +'+dy+(dx>1?' вширь +'+dx:''))}return out});
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});
 for(const size of(process.argv[3]||'1440x800,1512x806,1920x1080,390x844,1280x720').split(',')){const[w,h]=size.split('x').map(Number),phone=w<900;const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone}),p=await ctx.newPage();
  await p.goto(srv.url);await p.waitForTimeout(500);console.log(size,'старт:',JSON.stringify(await scrolls(p)));await p.screenshot({path:`${OUT}/${TAG}-${size}-старт.png`});
  await p.selectOption('#ty3','b');await p.click('#go');await p.waitForTimeout(600);await p.evaluate(c=>window.__t(c),GAME);await p.waitForTimeout(1500);
  console.log(size,'партия:',JSON.stringify(await scrolls(p)));await p.screenshot({path:`${OUT}/${TAG}-${size}-партия.png`});
  if(!phone)console.log(size,'аватары:',await p.evaluate(()=>JSON.stringify([...document.querySelectorAll('#players .pl')].map(e=>{const i=e.querySelector('.avw>img,.avw>i'),a=e.querySelector('.avw'),r=i&&i.getBoundingClientRect(),q=a.getBoundingClientRect(),c=i&&getComputedStyle(i);return[e.className,i?i.tagName:'нет',r?Math.round(r.width)+'x'+Math.round(r.height):0,Math.round(q.width)+'x'+Math.round(q.height),c&&c.visibility+' '+c.opacity+' '+c.position+' '+c.zIndex]}))));
  await p.evaluate(()=>window.__t('S.turn=0;S.own={};S.ps.forEach(q=>q.cash=1500);startAuction(9);for(let k=0;k<7;k++)S.au.feed.push("Игрок: $"+(100+k*10)+" 000");auDraw()'));await p.waitForTimeout(500);console.log(size,'аукцион:',JSON.stringify(await scrolls(p)));
  await p.evaluate(()=>window.__t('S.au=null;S.phase="roll";document.getElementById("modal").hidden=true;S.own={};OWN.slice(0,24).forEach((i,k)=>S.own[i]={o:k%2,br:0});render()'));await p.waitForTimeout(300);
  const win=async(n,code,close)=>{await p.evaluate(c=>window.__t(c),code);await p.waitForTimeout(350);const r=await scrolls(p);console.log(size,n+':',JSON.stringify(r.filter(x=>!/^#ccard/.test(x))));await p.screenshot({path:`${OUT}/${TAG}-${size}-${n}.png`});await p.evaluate(()=>{for(const id of['modal','peek','pickov','optov','askov'])document.getElementById(id).hidden=true})};
  await win('12-компаний','S.own={};OWN.slice(0,12).forEach(i=>S.own[i]={o:0,br:0});S.ps[0].cards=["x2","frz","law"];S.ps[0].x2=true;render()');
  await win('сделка','tradeUI(S.ps[0],S.ps[1])');
  await win('долг','S.own={};OWN.slice(0,14).forEach(i=>S.own[i]={o:0,br:0});S.debts=[0];S.ps[0].cash=-5;debtUI()');await p.evaluate(()=>window.__t('S.debts=[];S.ps[0].cash=1500;render()'));
  await win('перелёт','S.ps[0].pos=24;S.phase="tele";S.tele=teleRandom(S.ps[0]);teleUI()');await p.evaluate(()=>window.__t('S.phase="roll";render()'));
  await win('клетка','card(3)');await win('профиль','profile()');await win('журнал','logWindow(0)');await win('новости','newsOpen(true)');await p.evaluate(()=>window.__t('newsOpen(false)'));
  await win('настройки','drawOpts();$("optov").hidden=false');await win('правила','$("rulesBtn").click()');
  if(phone){for(const t of['players','firms','field']){await p.click('#mnav [data-tab="'+t+'"]');await p.waitForTimeout(400);console.log(size,'вкладка '+t+':',JSON.stringify((await scrolls(p)).filter(x=>!/^#ccard/.test(x))));await p.screenshot({path:`${OUT}/${TAG}-${size}-вкладка-${t}.png`})}
   await p.click('#vsw [data-view="field"]');await p.waitForTimeout(600);console.log(size,'вид поле:',JSON.stringify(await scrolls(p)));await p.screenshot({path:`${OUT}/${TAG}-${size}-вид-поле.png`});await p.click('#vsw [data-view="tape"]');await p.waitForTimeout(500)}
  await p.evaluate(()=>window.__t('S.au=null;S.phase="end";document.getElementById("modal").hidden=true;S.ps[0].cash=3000;endGame()'));await p.waitForTimeout(600);console.log(size,'итоги:',JSON.stringify(await scrolls(p)));await p.screenshot({path:`${OUT}/${TAG}-${size}-итоги.png`});
  await ctx.close()}
 await b.close();srv.close()})();
