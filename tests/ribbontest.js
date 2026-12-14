const {chromium}=require('playwright-core');const serve=require('./serve');
const OUT='E:/Мои игры/Бизнес мир 2.0/screenshots';let fails=0;
const ok=(c,t,extra)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||extra===undefined?'':' -> '+JSON.stringify(extra)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);const wait=(p,ms)=>p.waitForTimeout(ms);
const centre=p=>p.evaluate(()=>{const t=document.getElementById('tape').getBoundingClientRect(),x=t.left+t.width/2;let best=null,d=1e9;for(const el of document.querySelectorAll('.tc')){const r=el.getBoundingClientRect(),q=Math.abs(r.left+r.width/2-x);if(q<d){d=q;best=el}}
 const r=best.getBoundingClientRect(),n=best.nextElementSibling.getBoundingClientRect();return{i:+best.dataset.i,off:Math.round(d),sel:best.classList.contains('sel'),big:r.width>n.width+5&&r.height>n.height+5}});
const layout=p=>p.evaluate(()=>{const R=s=>document.querySelector(s).getBoundingClientRect(),v=s=>{const e=document.querySelector(s);return!!(e&&e.getClientRects().length)};
 const tv=R('#tapeview'),nav=R('#mnav'),tape=R('#tape'),mini=R('#mini'),dice=R('#tdice .dice'),rnd=R('#mrnd'),vsw=R('#vsw');
 const over=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;
 const cut=[...document.querySelectorAll('#ttrack .tc')].slice(48,96).filter(el=>{const b=el.querySelector('b');return b.scrollWidth>b.clientWidth+1||el.scrollHeight>el.clientHeight+1}).map(el=>el.querySelector('b').textContent);
 const btn=[...document.querySelectorAll('.turn button,#mnav button,#vsw button')].filter(b=>b.getClientRects().length).filter(b=>{const r=b.getBoundingClientRect(),at=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return!(at===b||b.contains(at))}).map(b=>b.textContent);
 return{board:v('.board'),fits:tv.left>=0&&tv.bottom<=innerHeight+1&&tv.right<=nav.left+1,overlap:over(tape,mini)||over(tape,dice)||over(tape,rnd)||over(tape,vsw)||over(mini,dice)||over(mini,vsw),right:Math.round(innerWidth-tv.right),tape:Math.round(tape.height),cut,btn,hs:document.documentElement.scrollWidth>innerWidth||document.documentElement.scrollHeight>innerHeight,card:v('#ccard')?document.getElementById('ccard').textContent.slice(0,40):''}});
async function check(p,name,phase,shot=true){const pos=await T(p,'cur().pos'),c=await centre(p),L=await layout(p);
 ok(c.i===pos&&c.off<=2&&c.sel&&c.big,`${name} ${phase}: клетка ${pos} по центру и крупнее соседних`,c);
 ok(!L.board&&L.fits&&!L.overlap&&!L.cut.length&&!L.btn.length&&!L.hs,`${name} ${phase}: ничего не перекрыто и не обрезано, прокрутки нет`,L);
 if(shot)await p.screenshot({path:`${OUT}/ribbon-land-${name}-${phase}.png`})}
async function newGame(p){await p.selectOption('#ty1','h');await p.fill('#nm0','Григорий');await p.fill('#nm1','Анна');await p.click('#go');await wait(p,300)}
const hideModal=p=>p.evaluate(()=>{const m=document.getElementById('modal');m.hidden=true;m.dataset.kind=''});
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 const open=async(ctx,url)=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));await p.goto(url);return p};
 const phone=(w,h)=>b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,deviceScaleFactor:2});
 const sizes=[[844,390],[800,360],[740,360]];
 for(const[w,h]of sizes){const name=w+'x'+h,ctx=await phone(w,h),p=await open(ctx,srv.url);await newGame(p);
  ok(await p.evaluate(()=>document.body.classList.contains('tape')),name+': лента включена по умолчанию');
  const right=await p.evaluate(()=>Math.round(document.querySelector('.turn.dock').getBoundingClientRect().width));
  await check(p,name,'старт');
  /* бросок */
  await T(p,'window.__r=Math.random;let k=0;Math.random=()=>[0.4,0.7][k++%2];');await p.click('.turn [data-a="roll"]');
  await p.waitForFunction(()=>document.body.classList.contains('tmoving'),null,{timeout:5000});const a=Date.now();
  ok(await p.evaluate(()=>getComputedStyle(document.getElementById('ccard')).opacity==='0'),name+' бросок: пока едет, карточка спрятана');
  await p.waitForFunction(()=>!document.body.classList.contains('tmoving'),null,{timeout:5000});const d=Date.now()-a;await T(p,'Math.random=window.__r');await wait(p,350);
  ok(d>=700&&d<=1600,`${name} бросок: барабан крутился ${d} мс`);await hideModal(p);await check(p,name,'бросок');
  /* покупка */
  await T(p,'S.turn=0;S.own={};S.debts=[];S.again=false;S.ps[0].pos=9;S.dice=[1,1];land(S.ps[0]);render()');await wait(p,1700);await check(p,name,'покупка');
  const pr=await p.evaluate(()=>{const m=s=>(s.match(/\$[\d\s]+\d/)||[''])[0].replace(/\s/g,'');return{card:m([...document.querySelectorAll('#ccard .g span')].find(s=>s.textContent.startsWith('Цена')).textContent),btn:m(document.querySelector('.turn [data-a="buy"]').textContent)}});
  ok(pr.card&&pr.card===pr.btn,`${name} покупка: в карточке та же цена, что на кнопке (${pr.btn})`,pr);
  /* аукцион */
  await p.click('.turn [data-a="skip"]');await wait(p,500);ok(await p.isVisible('#modal #auNo'),name+' аукцион: окно торгов открылось');await p.screenshot({path:`${OUT}/ribbon-land-${name}-аукцион.png`});
  for(let k=0;k<40;k++){if(await T(p,'S.phase!=="auction"&&document.getElementById("modal").hidden'))break;await p.evaluate(()=>{const x=document.querySelector('#modal:not([hidden]) #auNo');if(x&&!x.disabled)x.click()});await wait(p,400)}
  /* сделка */
  await T(p,'S.turn=0;S.phase="end";S.own={31:{o:1,br:0}};UI.mobSel=null;render()');await wait(p,1600);
  const st=await T(p,'JSON.stringify([S.ps.map(q=>q.pos),S.phase])');await p.click('#mini [data-m="31"]',{force:true});await wait(p,1600);
  ok((await centre(p)).i===31&&await T(p,'JSON.stringify([S.ps.map(q=>q.pos),S.phase])')===st,name+' сделка: миникарта показывает клетку без хода');
  await p.screenshot({path:`${OUT}/ribbon-land-${name}-сделка.png`});
  await p.click('#ccard [data-act="trade"]');ok(await p.isVisible('#trGo'),name+' сделка: окно сделки открылось из карточки');await p.click('#trX');
  await p.click('#ccard [data-act="back"]');await wait(p,1600);
  const nb=await T(p,'(cur().pos+1)%48');await p.locator(`.tc[data-i="${nb}"]:visible`).nth(1).click();await wait(p,1600);ok((await centre(p)).i===nb,name+': нажатие на клетку ленты показывает её карточку');
  /* Мальдивы */
  await T(p,'UI.mobSel=null;S.turn=0;S.own={};S.ps[0].pos=24;land(S.ps[0]);render()');await wait(p,200);ok(await p.isHidden('#modal'),name+' Мальдивы: окно ждёт остановки ленты');await wait(p,1800);
  ok(await p.locator('#modal [data-tp]').count()===12&&await p.isVisible('#tpStay'),name+' Мальдивы: окно с 12 клетками');await p.screenshot({path:`${OUT}/ribbon-land-${name}-Мальдивы.png`});
  const tg=await T(p,'teleTargets(cur())');await p.click(`#modal [data-tp="${tg[5]}"]`);await wait(p,1800);await hideModal(p);
  ok((await centre(p)).i===await T(p,'cur().pos'),name+' Мальдивы: после перелёта лента на новой клетке');
  /* штраф и выход из «Проверки» по карточке */
  await T(p,'S.turn=0;S.phase="end";S.ps[0].pos=4;land(S.ps[0]);render()');await wait(p,1700);await hideModal(p);await check(p,name,'штраф');
  await T(p,'S.turn=0;S.phase="roll";S.again=false;S.ps[0].jail=1;S.ps[0].jt=0;S.ps[0].free=1;S.ps[0].pos=12;render()');await wait(p,1700);await check(p,name,'проверка');
  await p.click('.turn [data-a="card"]');await wait(p,300);ok(await T(p,'!S.ps[0].jail&&S.ps[0].free===0'),name+': выход из «Проверки» по карточке');
  /* вкладки */
  await p.click('#mnav [data-tab="players"]');ok(await p.isVisible('#tapeview')&&await p.isVisible('.pl-right'),name+': на «Игроках» лента остаётся слева, как раньше поле');
  await p.click('#mnav [data-tab="firms"]');ok(await p.isVisible('#newsbar'),name+': «Компании» со строкой новостей');await p.click('#mnav [data-tab="field"]');
  ok(await p.isVisible('#tapeview')&&await p.isHidden('.board'),name+': вкладка «Поле» показывает ленту');
  /* переключатель */
  await p.click('#vsw [data-view="field"]');await wait(p,500);
  const f=await p.evaluate(()=>({board:!!document.querySelector('.board').getClientRects().length,tv:!!document.getElementById('tapeview').getClientRects().length,saved:localStorage.getItem('bm-view'),vsw:[...document.querySelectorAll('#vsw button')].every(b=>{const r=b.getBoundingClientRect(),at=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return at===b&&r.height>=44}),w:Math.round(document.querySelector('.turn.dock').getBoundingClientRect().width)}));
  ok(f.board&&!f.tv&&f.saved==='field'&&f.vsw,name+': «Вид: Поле» работает в горизонтали',f);ok(await T(p,'UI.mobSel===null'),name+': переключатель не открывает чужую клетку');ok(f.w===right,name+`: ширина правой колонки не изменилась (${right} px)`,f);
  await p.screenshot({path:`${OUT}/ribbon-land-${name}-вид-поле.png`});
  await p.click('#vsw [data-view="tape"]');await wait(p,500);ok((await centre(p)).i===await T(p,'cur().pos'),name+': обратно в ленту');
  /* поворот посреди хода */
  await T(p,'S.turn=0;S.own={};S.phase="end";S.ps[0].pos=1;render()');await wait(p,1600);
  await T(p,'S.ps[0].pos=9;S.dice=[4,4];S.again=false;land(S.ps[0]);render()');await wait(p,300);
  await p.setViewportSize({width:h,height:w});await wait(p,600);
  const v=await centre(p);ok(v.i===9&&v.off<=2&&await p.evaluate(()=>!document.body.classList.contains('tmoving')&&!!document.querySelector('.turn.dock #ccard')&&document.querySelectorAll('#tapeview,#ccard,#vsw,#d0').length===4),name+' поворот в вертикаль посреди прокрутки: та же клетка, без повторной анимации и дублей',v);
  ok(await T(p,'S.phase==="buy"&&S.offer===9')&&await p.isVisible('.turn [data-a="buy"]'),name+' поворот: фаза покупки сохранилась');
  await p.setViewportSize({width:w,height:h});await wait(p,600);
  const v2=await centre(p);ok(v2.i===9&&v2.off<=2&&await p.evaluate(()=>!document.body.classList.contains('tmoving')&&!document.querySelector('.turn #ccard')),name+' поворот обратно: та же клетка',v2);
  await check(p,name,'после-поворота',false);
  await ctx.close()}
 /* изменение высоты (панель браузера) не обрывает прокрутку */
 {const ctx=await phone(844,390),p=await open(ctx,srv.url);await newGame(p);await T(p,'S.turn=0;S.phase="end";S.ps[0].pos=10;render()');await wait(p,150);await p.setViewportSize({width:844,height:370});await wait(p,300);
  ok(await p.evaluate(()=>document.body.classList.contains('tmoving')),'изменение высоты экрана во время прокрутки не обрывает её');await ctx.close()}
 /* боты ждут прокрутку */
 {const ctx=await phone(844,390),p=await open(ctx,srv.url);await p.selectOption('#ty0','h');await p.click('#go');await wait(p,300);
  await p.evaluate(()=>{window.__bad=0;setInterval(()=>{const moving=document.body.classList.contains('tmoving');const s=window.__t('!!S&&cur().bot?S.turn+":"+cur().pos+":"+S.phase:""');if(moving&&window.__prev&&s&&s!==window.__prev&&window.__wasMoving)window.__bad++;window.__prev=s;window.__wasMoving=moving},50)});
  await T(p,'S.turn=0;S.phase="end";nextTurn()');await wait(p,9000);const bad=await p.evaluate(()=>window.__bad);ok(bad===0,'боты не ходят, пока лента крутится',bad);await ctx.close()}
 /* широкий экран и компьютер */
 for(const[w,h,touch]of[[1300,950,false],[1000,480,true],[844,390,false]]){const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:touch,isMobile:touch}),p=await open(ctx,srv.url);await newGame(p);
  ok(await p.evaluate(()=>!document.body.classList.contains('tape')&&!!document.querySelector('.board').getClientRects().length&&!document.getElementById('tapeview').getClientRects().length&&!(document.getElementById('vsw')&&document.getElementById('vsw').getClientRects().length)),`${w}x${h}${touch?', касание':', мышь'}: обычное поле, как раньше`);await ctx.close()}
 /* две вкладки */
 {const ctx=await phone(844,390),A=await open(ctx,srv.url+'?local');await A.click('#netBtn');await A.fill('#netName','Хост');await A.selectOption('#netN','2');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
  const B=await open(ctx,srv.url+'?room='+code+'&local');await B.waitForSelector('#netFind');await B.fill('#netName','Гость');await B.click('#netFind');await B.waitForSelector('button[data-seat]');await B.click('button[data-seat]');await wait(B,800);await A.click('#netStart');await B.waitForFunction(()=>{try{return!!window.__t('S')}catch(e){return false}});await wait(A,1200);
  const same=async label=>{await wait(A,3200);const a=await centre(A),g=await centre(B),pos=await T(A,'cur().pos');ok(a.i===pos&&g.i===pos&&g.off<=2,`сеть, ${label}: у хоста и гостя клетка ${pos}`,{a,g})};
  await T(A,'S.turn=0;S.phase="roll";render()');await wait(A,600);await A.click('.turn [data-a="roll"]');await same('бросок хоста');
  await A.evaluate(()=>{document.getElementById('modal').hidden=true});await T(A,'S.turn=1;S.phase="roll";S.debts=[];render()');await wait(A,900);await B.click('.turn [data-a="roll"]');await same('бросок гостя');
  const keys=await T(A,'Object.keys(netSnapshot()).sort().join()');ok(!/tape|view|mob/i.test(keys),'в сеть не уходит ничего нового: '+keys);
  await B.screenshot({path:`${OUT}/ribbon-land-сеть-гость.png`});await ctx.close()}
 ok(errs.length===0,'ошибок в консоли: '+errs.length,errs.slice(0,6));
 console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,900));process.exit(1)});
