// 9у: центр поля, журнал слева, таймер хода. node tests/smoke-center.cjs [папка снимков]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after9u');fs.mkdirSync(OUT,{recursive:true});
const dir=path.resolve(__dirname,'..','dist-test'),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
const start=async(w,h)=>{const p=await b.newPage({viewport:{width:w,height:h}});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
 await p.addInitScript(()=>localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'})));
 await p.goto('http://localhost:'+srv.address().port+P);await p.click('#quick');await p.waitForSelector('.c',{state:'attached'});await p.waitForTimeout(900);return p};
const R=`const R=s=>{const e=document.querySelector(s);if(!e||!e.getClientRects().length)return null;const q=e.getBoundingClientRect();return{l:q.left,t:q.top,r:q.right,b:q.bottom}};const hit=(a,b)=>a&&b&&Math.min(a.r,b.r)-Math.max(a.l,b.l)>.5&&Math.min(a.b,b.b)-Math.max(a.t,b.t)>.5;`;
for(const [w,h] of [[1300,950],[1600,900],[1920,1080]]){const p=await start(w,h);
 for(const who of ['human','bot']){
  await p.evaluate(who=>{__t('S.phase="roll";S.turn='+(who==='human'?0:1)+';S.msg="Налог на роскошь: очень длинная подпись события, которая точно не поместится в две строки центра поля и должна обрезаться многоточием, а полный текст виден в журнале";render()')},who);await p.waitForTimeout(300);
  const r=await p.evaluate(`(()=>{document.getElementById('msg').textContent='Налог на роскошь: очень длинная подпись события, которая точно не поместится в две строки центра поля и должна обрезаться многоточием, а полный текст виден в журнале';${R}
   const names=['#rnd','.cinfo','#dice','#msg','#turnT','#acts','#hint'],rects=names.map(n=>[n,R(n)]).filter(x=>x[1]),pairs=[];
   for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++)if(hit(rects[i][1],rects[j][1]))pairs.push(rects[i][0]+' x '+rects[j][0]);
   const btns=[...document.querySelectorAll('#acts button')].map(e=>e.getBoundingClientRect());const bhit=btns.some(q=>['#dice','#msg','.cinfo','#turnT'].some(n=>hit({l:q.left,t:q.top,r:q.right,b:q.bottom},R(n))));
   const mid=document.querySelector('.mid'),turns=[...mid.querySelectorAll('*')].filter(e=>e.id!=='annc'&&e.children.length===0&&/Ходит|Ваш ход/.test(e.textContent)&&e.getClientRects().length).length;
   const msg=document.getElementById('msg'),cs=getComputedStyle(msg),lh=parseFloat(cs.lineHeight)||parseFloat(cs.fontSize)*1.3;
   const lg=document.getElementById('log'),left=document.querySelector('.pl-left').getBoundingClientRect(),lr=lg.getBoundingClientRect();
   return{pairs,bhit,turns,turnT:document.getElementById('turnT').textContent,msgH:msg.getBoundingClientRect().height,lh,msgOver:msg.scrollHeight>msg.clientHeight+1,logIn:!!lg.closest('.pl-left')&&lr.left>=left.left-1&&lr.right<=left.right+1&&lr.bottom<=left.bottom+1,logOv:getComputedStyle(lg).overflow,logInMid:!!document.querySelector('.mid #log')}})()`);
  ok(!r.pairs.length&&!r.bhit,w+'x'+h+' '+who+': строка Лидер, зона кубиков, подпись события, подпись хода и кнопки не пересекаются '+r.pairs.join(', '));
  ok(r.turns===1,w+'x'+h+' '+who+': подпись хода одна ('+r.turns+'): «'+r.turnT+'»');
  ok(who==='human'?!/…/.test(r.turnT):/^Ходит: .+…$/.test(r.turnT),w+'x'+h+' '+who+': точки после имени только у бота');
  ok(r.msgH<=2*r.lh+4&&r.msgOver,w+'x'+h+' '+who+': подпись события не больше 2 строк и обрезана ('+Math.round(r.msgH)+' px)');
  ok(r.logIn&&!r.logInMid&&r.logOv==='hidden',w+'x'+h+' '+who+': журнал в левой панели, без прокрутки (overflow '+r.logOv+')');
  if(who==='human')await p.screenshot({path:OUT+'/'+w+'-human.png'});else await p.screenshot({path:OUT+'/'+w+'-bot.png'})}
 // кубики во время броска не выходят за зону
 await p.evaluate(`document.querySelectorAll('.die').forEach(d=>d.classList.add('throw'))`);let out=0;
 for(const t of [60,160,260,360,460]){await p.waitForTimeout(t===60?60:100);out+=await p.evaluate(`(()=>{${R}const z=R('#dice');return[...document.querySelectorAll('#dice .die')].filter(d=>{const q=d.getBoundingClientRect();return q.left<z.l-1||q.right>z.r+1||q.top<z.t-1||q.bottom>z.b+1}).length})()`);if(t===160)await p.screenshot({path:OUT+'/'+w+'-throw.png'})}
 ok(out===0,w+'x'+h+': кубики во время броска не выходят за зону ('+out+' выходов)');
 ok(!p.errs.length,w+'x'+h+' ошибок консоли нет '+p.errs.join('; '));await p.close()}
// таймер хода
{const p=await start(1300,950);
 await p.evaluate(()=>__t('S.phase="end";S.turn=0;S.trq=0;S.again=false;S.debts=[];render()'));await p.waitForTimeout(700);
 let t=await p.textContent('#acts [data-a=end]');ok(/Завершить ход \((8|7)\)/.test(t),'таймер: на кнопке отсчёт с 8 ('+t.trim()+')');
 await p.click('.c[data-i="5"]');await p.waitForTimeout(500);ok(await p.evaluate(()=>!document.getElementById('modal').hidden),'таймер: открыта карточка клетки');
 await p.waitForTimeout(9500);ok(await p.evaluate(()=>__t('S.phase')==='end'&&__t('S.turn')===0),'таймер: при открытом окне ход не завершается за 9,5 с');
 await p.click('#mclose');await p.waitForTimeout(400);t=await p.textContent('#acts [data-a=end]');ok(!/\(/.test(t),'таймер: после нажатия отсчёт остановлен ('+t.trim()+')');
 await p.waitForTimeout(9500);ok(await p.evaluate(()=>__t('S.phase')==='end'&&__t('S.turn')===0),'таймер: после нажатия ход не завершается сам');
 // новое действие запускает отсчёт заново
 await p.evaluate(()=>__t('S.ps[0].cash+=10;render()'));await p.waitForTimeout(500);t=await p.textContent('#acts [data-a=end]');ok(/\((8|7)\)/.test(t),'таймер: новое действие запускает отсчёт заново ('+t.trim()+')');
 await p.waitForTimeout(9300);ok(await p.evaluate(()=>__t('S.turn')!==0||__t('S.phase')!=='end'),'таймер: без нажатий ход завершается примерно через 8 с');
 ok(!p.errs.length,'таймер: ошибок консоли нет '+p.errs.join('; '));await p.close()}
await b.close();srv.close();console.log(bad?'SMOKE-CENTER: замечаний '+bad:'smoke-center пройден');process.exit(bad?1:0)})();
