// 9о: карточка игрока по нажатию. node tests/smoke-pcard.cjs [папка снимков]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after9o');fs.mkdirSync(OUT,{recursive:true});
const dir=path.resolve(__dirname,'..','dist-test'),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
for(const [w,h,tag] of [[1300,950,'1300'],[360,640,'360']]){const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}));localStorage.setItem('bm-fame',JSON.stringify({'гость':{name:'Гость',total:60000,wins:3,games:12}}))});
 await p.goto('http://localhost:'+srv.address().port+P);await p.click('#quick');await p.waitForSelector('.c',{state:'attached'});await p.waitForTimeout(900);
 await p.evaluate(()=>{__t('S.own[1]={o:1,br:2,m:0};S.own[3]={o:1,br:0,m:1};S.ps[1].sh[6]=3;S.ps[2].name="Гость";S.ps[2].bot=false;S.turn=0;S.phase="roll";render()')});
 await p.waitForTimeout(400);
 /* на телефоне карточки игроков живут на вкладке «Игроки» */
 if(w<600)await p.click('[data-tab=players]');
 const vis=await p.evaluate(()=>[...document.querySelectorAll('#psum [data-pid],#players [data-pid]')].filter(e=>e.getClientRects().length).map(e=>[e.closest('#psum')?'psum':'players',+e.dataset.pid]));
 ok(vis.length>=3,w+' видимых карточек игроков: '+vis.length);
 const me=await p.evaluate(()=>__t('viewer().id')),sel=(pid)=>(vis.find(x=>x[1]===pid)||[])[0]==='psum'?'#psum [data-pid="'+pid+'"]':'#players [data-pid="'+pid+'"]';
 const J=()=>p.evaluate(()=>__t('JSON.stringify(S)')),modalTxt=()=>p.evaluate(()=>{const m=document.getElementById('modal');return m.hidden?'':m.textContent});
 const s0=await J();
 // бот
 const botId=await p.evaluate(()=>__t('S.ps.find(q=>q.bot).id'));await p.click(sel(botId));await p.waitForTimeout(300);
 let t=await modalTxt();ok(/Бот/.test(t)&&!/Лига \d/.test(t)&&!/Всего:/.test(t),w+' карточка бота: метка Бот, без лиги и накопленного');
 ok(await p.evaluate(()=>!document.querySelector('#modal .pcm')),w+' у бота нет медалей');
 ok(await p.evaluate(()=>{const d=document.querySelector('#modal .pcd').closest('.dlg')||document.getElementById('mbody');return d.scrollHeight<=d.clientHeight+1}),w+' окно бота без прокрутки');
 await p.screenshot({path:OUT+'/'+tag+'-bot.png'});
 await p.click('#mclose');ok(await p.evaluate(()=>document.getElementById('modal').hidden),w+' Закрыть закрывает окно');
 // человек
 await p.click(sel(2));await p.waitForTimeout(300);t=await modalTxt();
 ok(/Гость/.test(t)&&/Лига/.test(t)&&/Партий: 12, побед: 3/.test(t),w+' карточка человека: имя, лига, партии и победы');
 ok(await p.evaluate(()=>document.querySelectorAll('#modal .pcm:not(.pcf) .mdl').length===12&&document.querySelectorAll('#modal .pcm:not(.pcf) .mdl.got').length===6),w+' медали: 12 значков, получено 6 (партии 1 и 10, победа 1, лиги 1-3): '+await p.evaluate(()=>document.querySelectorAll('#modal .pcm:not(.pcf) .mdl.got').length));
 ok(await p.evaluate(()=>[...document.querySelectorAll('#modal .mdl:not(.got)')].every(e=>e.title.length>3)),w+' у закрытых медалей есть подсказка');
 ok(await p.evaluate(()=>{const d=document.querySelector('#modal .pcd').closest('.dlg')||document.getElementById('mbody');return d.scrollHeight<=d.clientHeight+1}),w+' окно человека без прокрутки ('+await p.evaluate(()=>{const d=document.querySelector('#modal .pcd').closest('.dlg');return d.scrollHeight+'/'+d.clientHeight})+')');
 ok(await p.evaluate(()=>!!document.getElementById('pcTr')&&document.querySelectorAll('#modal .gold').length===1),w+' кнопка Предложить сделку есть, главная одна');
 await p.screenshot({path:OUT+'/'+tag+'-human.png'});await p.click('#mclose');
 // свои - профиль
 await p.click(sel(me));await p.waitForTimeout(300);ok(await p.evaluate(()=>!!document.getElementById('profTk')),w+' клик по своей карточке открывает профиль');await p.click('#mclose');
 // Enter
 await p.focus(sel(2));await p.keyboard.press('Enter');await p.waitForTimeout(250);t=await modalTxt();ok(/Гость/.test(t),w+' Enter открывает карточку');await p.click('#mclose');
 await p.focus(sel(botId));await p.keyboard.press('Space');await p.waitForTimeout(250);t=await modalTxt();ok(/Бот/.test(t),w+' пробел открывает карточку');await p.click('#mclose');
 // чужая фаза: сделка недоступна
 await p.evaluate(()=>__t('S.phase="buy";S.offer=1;render()'));await p.click(sel(2));await p.waitForTimeout(250);ok(await p.evaluate(()=>!document.getElementById('pcTr')),w+' вне хода сделки кнопки нет');await p.click('#mclose');

 await p.evaluate(()=>__t('S.phase="roll";S.offer=null;render()'));const s1=await J();
 await p.click(sel(2));await p.waitForTimeout(200);await p.click('#mclose');ok((await J())===s1,w+' состояние партии (JSON) до и после клика не меняется');
 ok(!errs.length,w+' ошибок в консоли нет '+errs.join('; '));await p.close()}
await b.close();srv.close();console.log(bad?'SMOKE-PCARD: замечаний '+bad:'smoke-pcard пройден');process.exit(bad?1:0)})();
