// Карточка клетки на телефоне: содержимое, совпадение с настоящей арендой, не обрезана и не накрыта, ничего не прыгает
const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots/ccard';require('fs').mkdirSync(OUT,{recursive:true});let fails=0;
const ok=(c,t,x)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||x===undefined?'':' -> '+JSON.stringify(x)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
const BASE='S.turn=0;S.phase="roll";S.debts=[];S.offer=null;S.msg="Ходит "+cur().name;S.ps.forEach(q=>q.bot=q.id>1);S.own={};UI.mobSel=null;';
const CASES={'свободная':['','cur().pos=47'],'чужая':['S.own={39:{o:1,br:0}};','cur().pos=39'],'своя с филиалами':['S.own={1:{o:0,br:2},3:{o:0,br:2}};','cur().pos=3'],'заложенная':['S.own={9:{o:1,br:0,m:1}};','cur().pos=9'],'чужая после хода':['S.own={9:{o:2,br:0}};S.phase="end";','cur().pos=9'],'просмотр чужой':['S.own={39:{o:1,br:0}};','cur().pos=3;render();UI.mobSel=39'],
 'сервис':['S.own={5:{o:1,br:0},17:{o:1,br:0}};','cur().pos=5'],'инфраструктура':['S.own={14:{o:2,br:0},22:{o:2,br:0}};','cur().pos=14'],'старт':['','cur().pos=0'],'проверка':['','cur().pos=12'],'мальдивы':['','cur().pos=24'],'донос':['','cur().pos=36'],'новости':['','cur().pos=2'],'случай':['','cur().pos=7'],'налог':['','cur().pos=4']};
const look=p=>p.evaluate(()=>{const e=document.getElementById('ccard'),R=x=>x.getBoundingClientRect(),r=R(e),first=[...e.querySelectorAll('.vw,.k,.t')].find(x=>x.getClientRects().length);
 const pos=s=>{const x=document.querySelector(s);if(!x||!x.getClientRects().length)return null;const q=R(x);return[Math.round(q.left),Math.round(q.top+(x.closest('.dock,#mnav')?0:scrollY)),Math.round(q.width),Math.round(q.height)].join('/')};
 const at=document.elementFromPoint(r.left+r.width/2,r.bottom-6),at2=document.elementFromPoint(r.left+r.width/2,r.top+6);
 const btn=[...document.querySelectorAll('#acts>button,#mnav button,#ccard .vw button')].filter(b=>b.getClientRects().length&&b.getBoundingClientRect().height>0).filter(b=>{const q=R(b),a=document.elementFromPoint(q.left+q.width/2,q.top+q.height/2);return!(a===b||b.contains(a))}).map(b=>b.textContent);
 const o=document.querySelector('#ccard .ow'),oq=o&&R(o);
 return{text:e.innerText,h:Math.round(r.height),top:e.scrollTop,cut:first?Math.round(R(first).top-r.top):0,under:!(at&&e.contains(at))||!(at2&&e.contains(at2)),btn,ow:o?Math.round(Math.min(oq.bottom,r.bottom)-oq.top)/Math.round(oq.height):null,on:[...e.querySelectorAll('.rt tr.on td')].map(x=>x.textContent),
  rows:e.querySelectorAll('.rt tr').length,fixed:{card:pos('#ccard'),roll:pos('#acts>button'),nav:pos('#mnav'),news:pos('#newsbar'),psum:pos('#psum')},ov:getComputedStyle(e).overflowY,wide:document.documentElement.scrollWidth>innerWidth}});
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 for(const size of['390x844','390x664','360x640','844x390','1366x768'])for(const view of size==='1366x768'?['field']:['tape','field']){const[w,h]=size.split('x').map(Number),phone=w<900,name=size+' '+(view==='tape'?'лента':'поле');
  const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:phone,hasTouch:phone}),p=await ctx.newPage();p.on('pageerror',e=>errs.push(name+' '+e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
  await p.addInitScript(v=>{localStorage.setItem('bm-view',v);window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries())if(window.__go)window.__cls+=e.value}).observe({type:'layout-shift'})},view);
  await p.goto(srv.url);await p.selectOption('#ty1','h');await p.selectOption('#ty3','b').catch(()=>{});await p.click('#go');await p.waitForTimeout(500);
  /* клик по каждой из 48 клеток */
  for(let i=0;i<48;i++){await T(p,BASE+'render()');
   await p.evaluate(([i,t])=>{const m=document.getElementById('modal');m.hidden=true;const e=t?document.querySelector('.tc[data-i="'+i+'"]'):document.getElementById('c'+i);e.click()},[i,phone&&view==='tape']);
   if(phone){const bad=await T(p,`(()=>{const c=cells[${i}],t=document.getElementById('ccard').textContent;return c.g?!(t.includes(c.n.replace(/\\u00ad/g,''))&&document.querySelectorAll('#ccard .rt tr').length===(c.t==='p'?6:c.t==='tr'?4:3)):!t})()`);if(bad){ok(false,name+': клетка '+i+' без таблицы');break}}}
  ok(true,name+': клик по 48 клеткам');
  if(!phone){ok(await p.evaluate(()=>!document.getElementById('ccard').getClientRects().length),name+': карточки телефона на компьютере нет');await ctx.close();continue}
  await p.evaluate(()=>{document.getElementById('modal').hidden=true;scrollTo(0,0)});await T(p,BASE+'render()');await p.waitForTimeout(1700);await p.evaluate(()=>{window.__go=true});
  const seen={},bad={},low=[];
  for(const[k,[own,code]]of Object.entries(CASES)){await T(p,BASE+own+code+';render()');await p.waitForTimeout(1700);const r=await look(p);
   if(r.cut<0||r.top!==0||r.under||r.wide||r.ov!=='auto'||r.btn.length)bad[k]={cut:r.cut,top:r.top,under:r.under,btn:r.btn,ov:r.ov,wide:r.wide};
   if(r.ow!==null&&r.ow<.9)low.push(k+' '+r.ow.toFixed(2));
   /* высота карточки зависит только от экрана, кнопки и вкладки на местах */
   for(const[n,v]of Object.entries(r.fixed)){if(!v)continue;const key=n==='roll'?'roll'+(await T(p,'S.phase')):n;if(!seen[key])seen[key]=v;else if(seen[key]!==v&&!(n==='card'&&view==='field'&&false))(bad[k]=bad[k]||{})[n]=[seen[key],v]}
   const t=r.text;
   if(k==='свободная')ok(/Свободна/.test(t)&&/цена покупки \$/.test(t)&&r.rows===6&&!r.on.length&&/Филиал/.test(t)&&/Залог/.test(t),name+' свободная: «Свободна», цена, шесть ступеней, филиал и залог',t);
   if(k==='чужая')ok(/Бот Алия/.test(t)&&/из 3 компаний/.test(t)&&r.on[0].startsWith('Без филиалов'),name+' чужая: владелец, прогресс отрасли, ступень подсвечена',[r.on,t]);
   if(k==='своя с филиалами')ok(r.on[0]==='2 филиала'&&r.on[1]===await T(p,'fmt(rentOf(3,0))')&&/2 из 2/.test(t)&&/вся отрасль, ×2/.test(t),name+' своя с филиалами: подсвечено «2 филиала» '+r.on[1]+', равно списанию',[r.on,t]);
   if(k==='заложенная')ok(/в залоге/.test(t),name+' заложенная: пометка «в залоге»',t);
   if(k==='сервис')ok(r.rows===4&&r.on[0]==='2 компании'&&r.on[1]===await T(p,'fmt(rentOf(5,0))')&&/У владельца 2 из 4/.test(t),name+' сервис: 4 ступени, подсвечено 2 компании '+r.on[1],[r.on,t]);
   if(k==='инфраструктура')ok(r.rows===3&&r.on[0]==='2 компании'&&/кубики × \$/.test(r.on[1])&&await T(p,`money(7*${r.on[1].replace(/\D/g,'')}/1000)===rentOf(14,7)`)&&/У владельца 2 из 3/.test(t),name+' инфраструктура: множитель '+r.on[1]+' совпадает со списанием',[r.on,t]);
   if(['старт','проверка','мальдивы','донос','новости','случай','налог'].includes(k))if(r.rows||t.length<10)ok(false,name+' '+k+': описание клетки',t);
   if(['своя с филиалами','чужая','сервис'].includes(k)&&['360x640','390x844','844x390'].includes(size))await p.screenshot({path:`${OUT}/${size}-${view}-${k}.png`})}
  ok(!Object.keys(bad).length,name+': 13 клеток, карточка не обрезана и не накрыта, кнопки и вкладки на местах',bad);
  ok(!low.length,name+': строка владельца видна без прокрутки (высота карточки '+(await look(p)).h+' px)',low);
  /* прокрутка: перерисовка той же клетки сохраняет, другая клетка начинает сверху */
  await T(p,BASE+'S.own={1:{o:0,br:2},3:{o:0,br:2}};cur().pos=3;render()');await p.waitForTimeout(1700);
  const s1=await p.evaluate(()=>{const e=document.getElementById('ccard');e.scrollTop=60;return e.scrollTop});await T(p,'S.price[3]*=1.1;render()');const s2=await p.evaluate(()=>document.getElementById('ccard').scrollTop);await T(p,'UI.mobSel=39;render()');const s3=await p.evaluate(()=>document.getElementById('ccard').scrollTop);
  ok(s1>0&&s2===s1&&s3===0,name+': прокрутка внутри карточки, сброс только при смене клетки',[s1,s2,s3]);
  const cls=await p.evaluate(()=>window.__cls);ok(cls<=.02,name+': CLS при смене клеток '+cls.toFixed(3));await ctx.close()}
 ok(!errs.length,'ошибок в консоли: '+errs.length,errs.slice(0,6));console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
