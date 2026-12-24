// Окна: партия с ботами до 3 круга, окно покупки, аукцион, долг, предложение сделки, порядок waiting(), возврат окна долга после информационного окна.
// dist-test на подпути /biznes-mir/ (нужен window.__t).  node tests/smoke-dialogs.cjs [папка dist-test]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const R=path.resolve(process.argv[2]||path.join(__dirname,'..','dist-test')),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const s=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(!u.startsWith(P)){r.statusCode=404;return r.end()}u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=R+u;if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
let bad=0;const ok=(c,m,x)=>{console.log((c?'ОК ':'СБОЙ ')+m+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
const T=(p,c)=>p.evaluate(x=>window.__t(x),c);
s.listen(0,async()=>{const b=await chromium.launch({channel:'msedge'});const ctx=await b.newContext({viewport:{width:1300,height:950}});const p=await ctx.newPage();const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource/.test(m.text()))errs.push(m.text())});
 await p.addInitScript(()=>localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'})));
 await p.goto('http://localhost:'+s.address().port+P);await p.selectOption('#ty1','b');await p.selectOption('#ty2','b');await p.selectOption('#ty3','x');await p.click('#go');await p.waitForSelector('.c');
 /* до 3 круга: покупка (окно в панели хода), отказ -> аукцион */
 let sawBuy=0,sawAuction=0,declined=0;
 for(let i=0;i<3000&&await T(p,'S.round')<3;i++){await p.waitForTimeout(100);const ph=await T(p,'S.phase');
  if(ph==='buy'&&await T(p,'S.ps[S.turn].bot===false')){sawBuy++;const e=await p.$('#acts [data-a="buy"]:not([disabled]),#acts [data-a="skip"]');if(sawBuy%2===0&&await p.$('#acts [data-a="skip"]')){await p.click('#acts [data-a="skip"]');declined++}else if(await p.$('#acts [data-a="buy"]:not([disabled])'))await p.click('#acts [data-a="buy"]');else if(await p.$('#acts [data-a="skip"]'))await p.click('#acts [data-a="skip"]');continue}
  if(ph==='auction'&&await p.evaluate(()=>!document.getElementById('modal').hidden&&!!document.querySelector('#mbody [id^=au]'))){sawAuction++;const n=await p.$('#auNo');if(n)await n.click().catch(()=>{});continue}
  if(await p.evaluate(()=>{const m=document.getElementById('modal');if(m.hidden)return false;const b=m.querySelector('[data-a=skip],[data-a=notake],[data-a=offNo],button.alt,button');if(b){b.click();return true}return false}))continue;
  const e=await p.$('#acts button:not([disabled])');if(e&&await e.isVisible()){const a=await e.getAttribute('data-a');if(['roll','end','stay','notake'].includes(a))await e.click().catch(()=>{})}}
 ok(await T(p,'S.round')>=3,'сыграно до 3 круга',await T(p,'S.round'));ok(sawBuy>0,'окно покупки показывалось',sawBuy);ok(sawAuction>0||declined===0,'аукцион после отказа открывался',[sawAuction,declined]);
 /* долг: человек (id 0) в минусе при наличии имущества */
 await T(p,"S.turn=0;S.phase='end';S.again=false;S.trq=null;S.debts=[];render();0");
 const own=await T(p,"Object.keys(S.own).filter(i=>S.own[i].o===0).length");
 if(!own)await T(p,"S.own[1]={o:0,br:0};S.price[1]=S.price[1]||6;render();0");
 await T(p,"S.ps[0].cash=-5;S.debts=[0];debtUI();0");await p.waitForTimeout(300);
 ok(await p.evaluate(()=>!document.getElementById('modal').hidden&&!!document.querySelector('#mbody .debt-row, #mbody [data-dbust], #mbody #dBust')),'окно долга открыто',await p.evaluate(()=>document.getElementById('mbody').innerText.slice(0,80)));
 /* информационное окно поверх долга: карточка клетки, закрыть - окно долга возвращается */
 await T(p,"devPanel();0");await p.waitForTimeout(300);const info=await p.evaluate(()=>!!document.querySelector('#mbody #devX'));
 if(info){await p.click('#devX');await p.waitForTimeout(300)}else{await T(p,"modalClose();0")}
 ok(info,'информационное окно (панель разработчика) открылось поверх долга');
 ok(await p.evaluate(()=>!document.getElementById('modal').hidden&&!!document.querySelector('#mbody .debt-row, #mbody [data-dbust], #mbody #dBust')),'после закрытия информационного окна окно долга вернулось');
 /* порядок waiting(): долги, сделка, аукцион, предложение, телепорт */
 const order=[];
 await T(p,"S.trq={from:1,to:0,T:{a:[],b:[],ma:0,mb:0}};S.phase='offer';0");order.push(await T(p,"waiting()[0]"));
 await T(p,"S.debts=[];0");order.push(await T(p,"waiting()[0]"));
 await T(p,"S.trq=null;S.phase='auction';S.au={i:3,bid:0,cur:0,lead:null,act:[0,1],feed:[]};0");order.push(await T(p,"waiting()[0]"));
 await T(p,"S.au=null;S.phase='offer';S.offer=3;S.own[3]={o:0,br:0};S.tk=90;0");order.push(await T(p,"waiting()[0]"));
 await T(p,"S.phase='tele';S.turn=0;0");order.push(JSON.stringify(await T(p,"waiting()[0]")));
 await T(p,"S.phase='roll';0");order.push(JSON.stringify(await T(p,"waiting()")));
 ok(JSON.stringify(order)===JSON.stringify(['Вернуться к долгу'.replace('долгу','долгу'),'Вернуться к сделке','Вернуться к аукциону','Вернуться к предложению','""','null']),'waiting(): долг, сделка, аукцион, предложение, телепорт, ничего',order);
 /* сделка человека с ботом: принять (отдаёт компанию даром) и отклонить (просит компанию бота даром); предложение бота человеку: принять и отклонить */
 const calm=()=>T(p,"clearTimeout(botAct.w);clearTimeout(botAct.end);botAct.end=0;S.debts=[];S.trq=null;S.au=null;S.again=false;S.dbl=0;S.trades=0;S.lastTr={};S.ps.forEach(q=>{q.cash=1500;q.out=false});S.own={1:{o:0,br:0},39:{o:1,br:0}};S.turn=0;S.phase='roll';S.msg='';render();0");
 await calm();await T(p,"tradeUI(S.ps[0],S.ps[1]);0");await p.waitForTimeout(200);
 ok(await p.evaluate(()=>!document.getElementById('modal').hidden&&/Сделка с/.test(document.getElementById('mbody').innerText)),'окно предложения сделки открылось');
 await p.check('[data-k=b][value="1"]');await p.click('#trGo');await p.waitForTimeout(600);
 ok(await T(p,'S.own[1].o')===1&&await p.evaluate(()=>document.getElementById('modal').hidden),'сделка человека с ботом принята, окно закрылось');
 await calm();await T(p,"tradeUI(S.ps[0],S.ps[1]);0");await p.check('[data-k=a][value="39"]');await p.click('#trGo');await p.waitForTimeout(600);
 ok(await T(p,'S.own[39].o')===1&&await T(p,'S.own[1].o')===0&&(await p.textContent('#trRes')).length>0,'сделка человека с ботом отклонена, показан отказ');
 await T(p,"modalClose();0");
 for(const yes of [true,false]){await calm();await T(p,"S.turn=1;proposeTrade({to:0,T:{a:[1],b:[],ma:0,mb:0}});0");await p.waitForTimeout(400);
  ok(await p.evaluate(()=>!!document.querySelector('#modal #taOk')),'предложение бота человеку показано ('+(yes?'принять':'отклонить')+')');
  await p.click(yes?'#taOk':'#taNo');await p.waitForTimeout(500);ok(await T(p,'S.own[1].o')===(yes?1:0),'ответ человека '+(yes?'принят':'отклонён')+': владелец верный')}
 /* аукцион человек против бота: ставка человека */
 await calm();await T(p,"S.own={};S.ps[0].pos=1;S.phase='buy';S.offer=1;render();0");await p.click('#acts [data-a="skip"]');
 let bid=false;for(let i=0;i<80&&await T(p,"S.phase==='auction'||!!S.au");i++){await p.waitForTimeout(200);if(await p.$('#auUp')){if(!bid){bid=true;await p.click('#auUp')}else await p.click('#auNo').catch(()=>{})}}
 ok(bid&&await T(p,"S.phase!=='auction'&&!S.au"),'аукцион человек против бота: ставка сделана, аукцион завершён',bid);
 ok(errs.length===0,'консоль без ошибок',errs.slice(0,3));
 await b.close();s.close();console.log(bad?'SMOKE-DIALOGS НЕ ПРОЙДЕН: '+bad:'smoke-dialogs пройден');process.exit(bad?1:0)});
