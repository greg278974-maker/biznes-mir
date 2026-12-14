// Баги: фишка видна в аватаре текущей строки, «Партия окончена», имя бота в пустом слоте
const {chromium}=require('playwright-core');const serve=require('./serve');let fails=0;
const ok=(c,t,x)=>{console.log((c?'ОК   ':'СБОЙ ')+t+(c||x===undefined?'':' -> '+JSON.stringify(x)));if(!c)fails++};
const T=(p,c)=>p.evaluate(c=>window.__t(c),c);
(async()=>{const srv=await serve();const b=await chromium.launch({channel:'msedge'});const errs=[];
 for(const size of['1440x800','1920x1080']){const[w,h]=size.split('x').map(Number);const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
  await p.goto(srv.url);await p.selectOption('#ty1','h');await p.fill('#nm1','Вторая');await p.selectOption('#ty3','b');
  ok(await p.getAttribute('#nm3','placeholder')==='Бот Роза',size+': в пустом слоте с ботом подсказка «Бот Роза»');await p.click('#go');await p.waitForTimeout(700);
  ok(await T(p,'S.ps[3].name==="Бот Роза"&&S.ps[3].bot')&&!(await p.textContent('#players')).includes('Игрок 4'),size+': бот без имени называется «Бот Роза»',await T(p,'S.ps.map(q=>q.name)'));
  for(let k=0;k<4;k++){await T(p,`S.turn=${k};S.phase="roll";render()`);await p.waitForTimeout(250);
   const r=await p.evaluate(()=>{const row=document.querySelector('#players .pl.cur'),a=row.querySelector('.ava'),f=row.querySelector('.avw>img,.avw>i'),fr=a.querySelector(':scope>img'),A=a.getBoundingClientRect(),F=f.getBoundingClientRect(),R=fr&&fr.getBoundingClientRect();
     const at=document.elementsFromPoint(F.left+F.width/2,F.top+F.height/2);return{img:f.tagName,loaded:f.tagName!=='IMG'||f.naturalWidth>0,h:Math.round(F.height),frame:R?[Math.round(R.left-A.left),Math.round(R.top-A.top),Math.round(R.width-A.width),Math.round(R.height-A.height)]:null}});
   ok(r.loaded&&r.h>=16&&(!r.frame||r.frame.every(x=>Math.abs(x)<=1)),size+': ход '+(k+1)+' — фишка в аватаре текущей строки видна, рамка по размеру аватара',r)}
  ok(await T(p,'$("rnd").textContent==="Круг 1 из 18"'),size+': обычная подпись круга');
  await T(p,'S.turn=0;S.limit=12;S.round=12;render()');await T(p,'S.turn=3;S.phase="end";nextTurn()');await p.waitForTimeout(500);
  ok(await T(p,'S.over&&$("rnd").textContent==="Партия окончена"'),size+': после последнего круга «Партия окончена»',await T(p,'[S.round,$("rnd").textContent]'));
  await p.close()}
 /* окна всегда поверх поля, в том числе плоского */
 for(const size of['1440x800','1920x1080','1024x768','820x1180','1366x650']){const[w,h]=size.split('x').map(Number);const p=await b.newPage({viewport:{width:w,height:h}});await p.goto(srv.url);await p.click('#go');await p.waitForTimeout(700);
  const bad=[];for(const code of['card(3)','profile()','logWindow(0)','drawOpts();$("optov").hidden=false','S.turn=0;S.own={};startAuction(9)']){await T(p,code);await p.waitForTimeout(300);
   bad.push(...await p.evaluate(c=>{const out=[];for(let x=60;x<innerWidth;x+=Math.round(innerWidth/14))for(let y=60;y<innerHeight;y+=Math.round(innerHeight/14)){const e=document.elementFromPoint(x,y);if(e&&e.closest('.board'))out.push(c+' '+(e.id||e.className))}return[...new Set(out)]},code));
   await p.evaluate(()=>{window.__t('S.au=null;S.phase="roll"');for(const id of['modal','peek','optov','pickov'])document.getElementById(id).hidden=true})}
  ok(!bad.length,size+': окна поверх поля, фишки и здания не пробиваются',bad.slice(0,4));await p.close()}
 ok(!errs.length,'ошибок в консоли: '+errs.length,errs.slice(0,5));console.log(fails?'НЕ ПРОЙДЕНО: '+fails:'все проверки пройдены');await b.close();srv.close()})().catch(e=>{console.log('ТЕСТ УПАЛ',e.message.slice(0,600));process.exit(1)});
