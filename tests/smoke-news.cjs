// 9д: окно «Новости рынка» целиком в окне и сверху всех плашек; кубики в броске не заходят на строку «Лидер» и полосу кругов. node tests/smoke-news.cjs [папка снимков]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after9d');fs.mkdirSync(OUT,{recursive:true});
const dir=path.resolve(__dirname,'..','dist-test'),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
for(const [w,h] of [[1920,1080],[1366,768],[1300,950],[768,1024],[360,640]]){const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'})));
 await p.goto('http://localhost:'+srv.address().port+P);if(w<=600){await p.click('#tblBtn').catch(()=>{});await p.click('#tblOk').catch(()=>{})}await p.click('#quick');await p.waitForSelector('.c',{state:'attached'});
 for(const n of [3,40]){await p.evaluate(n=>__t("S.rotNews={id:(S.rotNews?S.rotNews.id:0)+1,list:Array.from({length:"+n+"},(_,k)=>({i:1,text:'Смена состава: Компания '+k+' выходит на поле вместо Старой (отрасль Еда)'}))};render()"),n);await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{const e=document.getElementById('rotnews'),q=e.getBoundingClientRect(),pts=[[.5,.02],[.5,.5],[.1,.5],[.9,.98]].map(([x,y])=>{const t=document.elementFromPoint(q.left+q.width*x,q.top+Math.min(q.height-1,q.height*y));return !!t&&e.contains(t)});return{hidden:e.hidden,inside:q.left>=0&&q.top>=0&&q.right<=innerWidth&&q.bottom<=innerHeight,top:pts[0],all:pts.every(Boolean),scroll:e.scrollHeight>e.clientHeight,h:Math.round(q.height)}});
  ok(!r.hidden&&r.inside&&r.all,w+'x'+h+' окно новостей ('+n+' строк) внутри окна, ничем не перекрыто, высота '+r.h+(r.scroll?', прокрутка внутри':''));if(n===3)await p.screenshot({path:OUT+'/'+w+'x'+h+'-news.png'})}
 await p.evaluate(()=>document.getElementById('rotnews').hidden=true);
 if(w>=700){const r=await p.evaluate(async()=>{const ds=[...document.querySelectorAll('.die')],cin=document.querySelector('.cinfo').getBoundingClientRect(),rn=document.getElementById('rnd').getBoundingClientRect(),res=[];
  for(const t of [0,.1,.245,.35,.5]){ds.forEach(d=>{d.classList.remove('throw');d.style.animation='none'});void document.body.offsetHeight;ds.forEach((d,i)=>{d.classList.add('throw');d.style.animation='';d.style.animationPlayState='paused';d.style.animationDelay='-'+(t+(i?.08:0))+'s'});await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
   for(const d of ds){const q=d.getBoundingClientRect();res.push(q.top<cin.bottom-1||q.top<rn.bottom)}}
  ds.forEach(d=>{d.classList.remove('throw');d.style.animation=''});return res});
  ok(r.every(x=>!x),w+'x'+h+' кубики в броске не заходят на «Лидер» и полосу кругов (5 кадров)')}
 ok(!errs.length,w+'x'+h+' ошибок консоли нет');await p.close()}
await b.close();srv.close();console.log(bad?'SMOKE-NEWS: замечаний '+bad:'smoke-news пройден');process.exit(bad?1:0)})();
