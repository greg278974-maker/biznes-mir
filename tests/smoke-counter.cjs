// Этап 9ш: встречная цена в окне выкупа и в окне сделки бота. node tests/smoke-counter.cjs [папка снимков]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after9sh');fs.mkdirSync(OUT,{recursive:true});
const dir=path.resolve(__dirname,'..','dist-test'),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
for(const [w,h] of [[1300,950],[390,844]]){const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|404/.test(m.text()))errs.push(m.text())});
 const T=code=>p.evaluate(c=>window.__t(c),code),txt=s=>p.evaluate(s=>{const e=document.querySelector(s);return e?e.innerText.replace(/\u00a0/g,' '):''},s);
 await p.goto('http://localhost:'+srv.address().port+P);await p.waitForSelector('#nm0',{state:'attached'});await p.evaluate(()=>document.getElementById('quick').click());await p.waitForTimeout(500);
 /* окно A: бот-покупатель (ход бота), человек владеет компанией */
 await T('(()=>{const g=OWN.filter(i=>cells[i].t==="p");window.__a=g[0];S.own[g[0]]={o:0,br:0};S.turn=1;S.ps[1].cash=3000;S.offer=g[0];S.tk=money(value(g[0])*1.5);S.phase="offer";hooks.render();hooks.askOwner()})()');await p.waitForTimeout(300);
 const m1=await txt('#mbody');ok(/Цена банка этой компании: \$/.test(m1),w+' A: справка «Цена банка этой компании»');
 ok(await p.evaluate(()=>!!document.getElementById('offCt'&&'offCt')&&document.getElementById('offCt').title==='Предложите другую цену: бот ответит сразу'),w+' A: кнопка «Назвать свою цену» с подсказкой');
 await p.click('#offCt');const v0=await p.inputValue('#ctP');const tk=await T('S.tk');ok(v0.replace(/\s/g,'')===String(Math.round(tk*1.2/10)*10*1000),w+' A: по умолчанию цена бота + 20% ('+v0+')');
 await p.screenshot({path:OUT+'/'+w+'-A-field.png'});
 await p.fill('#ctP','99999999');await p.click('#ctGo');await p.waitForTimeout(200);
 const e1=await txt('#ctMsg');ok(/не согласен\. Максимум, что он даст: около \$/.test(e1),w+' A: отказ бота с подсказкой: '+e1);ok(/Попыток осталось: 2 из 3/.test(await txt('#ctRange')),w+' A: счётчик попыток');
 await p.screenshot({path:OUT+'/'+w+'-A-refuse.png'});
 await p.click('#ctGo');await p.click('#ctGo');await p.waitForTimeout(150);ok(await p.evaluate(()=>document.getElementById('ctGo').disabled),w+' A: после 3 попыток кнопка отключена');
 ok(await p.evaluate(()=>!!document.getElementById('offOk')&&!document.getElementById('offOk').disabled),w+' A: исходная цена остаётся доступной');
 const cash0=await T('S.ps[0].cash');await p.click('#offOk');await p.waitForTimeout(300);ok(await T('S.own[__a].o')===1&&await T('S.ps[0].cash')===cash0+tk,w+' A: «Продать за исходную» проходит после отказов');
 /* согласие бота: у бота собрана отрасль, цена в пределах предела */
 await T('(()=>{const g=OWN.filter(i=>cells[i].g===cells[__a].g);g.slice(1).forEach(i=>{S.own[i]={o:1,br:0}});S.own[__a]={o:0,br:0};S.ps[1].cash=9000;S.offer=__a;S.tk=money(value(__a)*1.5);S.phase="offer";S.turn=1;S.ctr=null;hooks.render();hooks.askOwner()})()');await p.waitForTimeout(200);
 await p.click('#offCt');const lim=Math.floor(await T('takeLimit(S.ps[1],__a)')/10)*10;await p.fill('#ctP',String(lim*1000));const c1=await T('S.ps[0].cash');await p.click('#ctGo');await p.waitForTimeout(300);
 ok(await T('S.own[__a].o')===1&&await T('S.ps[0].cash')===c1+lim,w+' A: бот соглашается на названную цену '+lim+', сделка по ней');
 /* окно B: бот предлагает человеку купить его компанию */
 await p.waitForTimeout(2500);/* ход, начатый после сделки A, дотикал: дальше состояние задаём заново */
 await T('(()=>{S.ctr=null;const g=OWN.filter(i=>cells[i].g===cells[__a].g);S.own[__a]={o:0,br:0};S.turn=1;S.ps[0].cash=500;S.ps[1].cash=9000;S.trades=1;S.phase0="roll";S.phase="offer";const Tt={a:[__a],b:[],ma:0,mb:100};S.trq={from:1,to:0,T:Tt,bot:true};hooks.render();hooks.tradeAsk(S.ps[1],S.ps[0],Tt)})()');await p.waitForTimeout(300);
 const m2=await txt('#mbody');ok(/Цена банка: /.test(m2),w+' B: справка «Цена банка»');ok(await p.evaluate(()=>{const e=document.getElementById('taCt');return !!e&&e.title==='Предложите другую цену: бот ответит сразу'}),w+' B: кнопка «Своя цена» с подсказкой');
 await p.screenshot({path:OUT+'/'+w+'-B-ask.png'});await p.click('#taCt');await p.waitForTimeout(200);
 ok(await p.evaluate(()=>document.getElementById('trMa')&&document.querySelector('#mbody h2').textContent.startsWith('Своя цена')),w+' B: открылась форма встречного');
 const pre=await p.inputValue('#trMa');ok(pre.replace(/\s/g,'')==='100000',w+' B: зеркальное предложение: бот платит '+pre);ok(await p.evaluate(()=>!!document.querySelector('[data-k=b]:checked')),w+' B: компания игрока отмечена');
 await p.fill('#trMa','9000000');await p.click('#trGo');await p.waitForTimeout(250);
 const rej=await txt('#trRes');ok(/Бот Алия/.test(rej),w+' B: ответ бота с причиной: '+rej);ok(await T('S.trades')===1,w+' B: S.trades хода бота не вырос');
 await p.screenshot({path:OUT+'/'+w+'-B-form.png'});
 await p.fill('#trMa','100000');await p.click('#trGo');await p.waitForTimeout(300);
 ok(await T('S.own[__a].o')===1&&await T('S.trq')===undefined&&await T('S.phase')==='roll',w+' B: встречное принято, сделка проведена, фаза возвращена');
 /* сеть: кнопок нет */
 await T('(()=>{NET.on=true;NET.me=0;NET.host=true;const Tt={a:[__a],b:[],ma:0,mb:100};S.own[__a]={o:0,br:0};S.turn=1;S.offer=__a;S.tk=100;S.trq={from:1,to:0,T:Tt,bot:true};hooks.tradeAsk(S.ps[1],S.ps[0],Tt)})()');await p.waitForTimeout(150);
 ok(await p.evaluate(()=>!document.getElementById('taCt')),w+' по сети: кнопки «Своя цена» нет (окно B)');
 await T('(()=>{S.phase="offer";hooks.askOwner()})()');await p.waitForTimeout(100);ok(await p.evaluate(()=>!document.getElementById('offCt')),w+' по сети: кнопки «Назвать свою цену» нет (окно A)');
 ok(errs.length===0,w+' в консоли 0 ошибок: '+errs.join(';'));await c.close()}
await b.close();srv.close();console.log(bad?'ПРОВАЛ: '+bad:'smoke-counter пройден');process.exit(bad?1:0)})();
