// Главный экран (этап 9): три размера, три состояния (нет сохранения, есть сохранение, сборка с PLATFORM). Замеры прокрутки и перекрытий, скриншоты в tests/shots/after9.
// node tests/shots-home.cjs [папка]; нужны dist-test и dist-test-platform (из корня: BM_TEST=1 VITE_PLATFORM=pikabu npx vite build --outDir dist-test-platform)
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after9');fs.mkdirSync(OUT,{recursive:true});
const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png'},P='/biznes-mir/';
const serve=dir=>http.createServer((q,r)=>{let u=q.url.split('?')[0];if(!u.startsWith(P)){r.statusCode=404;return r.end()}u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
const probe=()=>{const d=document.querySelector('.sdlg'),vis=e=>{if(!e)return false;const r=e.getBoundingClientRect(),s=getComputedStyle(e),dt=e.closest('details');if(dt&&!dt.open&&e.tagName!=='SUMMARY')return false;return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'},els=[...d.querySelectorAll('button,input,select,summary,.hprof,.hl')].filter(vis),ov=[];
 for(let i=0;i<els.length;i++)for(let j=i+1;j<els.length;j++){const a=els[i],b=els[j];if(a.contains(b)||b.contains(a))continue;const A=a.getBoundingClientRect(),B=b.getBoundingClientRect(),x=Math.min(A.right,B.right)-Math.max(A.left,B.left),y=Math.min(A.bottom,B.bottom)-Math.max(A.top,B.top);if(x>2&&y>2)ov.push((a.id||a.className||a.tagName)+' x '+(b.id||b.className||b.tagName))}
 const big=[...d.querySelectorAll('button.gold')].filter(vis).map(e=>e.id);const r=d.getBoundingClientRect();
 return{dlgScroll:d.scrollHeight>d.clientHeight+1,docScroll:document.documentElement.scrollHeight>innerHeight+1&&getComputedStyle(document.documentElement).overflowY!=='hidden'&&getComputedStyle(document.body).overflowY!=='hidden',dlg:[Math.round(r.top),Math.round(r.bottom)],vh:innerHeight,mainButtons:big,overlaps:ov.slice(0,5),clippedText:[...d.querySelectorAll('.hl span,.hsec button,#go,.hn')].filter(e=>vis(e)&&(e.scrollWidth>e.clientWidth+1)).map(e=>e.textContent.slice(0,16)),resume:vis(document.getElementById('resume')),net:vis(document.getElementById('netBtn')),tg:!!document.querySelector('#netTg,#shTg')}};
(async()=>{const sA=serve(path.resolve(__dirname,'..','dist-test')),sB=serve(path.resolve(__dirname,'..','dist-test-platform'));
 await new Promise(r=>sA.listen(0,r));await new Promise(r=>sB.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;
 for(const [w,h] of [[1300,950],[768,1024],[360,640]]){
  for(const st of ['новая','сохранение','platform']){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
   const port=(st==='platform'?sB:sA).address().port,url='http://localhost:'+port+P;
   if(st==='сохранение'){await p.addInitScript(()=>localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'})));await p.goto(url);await p.click('#quick');await p.waitForSelector('.c',{state:'attached'});await p.waitForTimeout(1500);await p.reload()}
   else await p.goto(url);
   await p.waitForTimeout(600);await p.screenshot({path:OUT+`/${w}x${h}-${st}.png`});const r=await p.evaluate(probe);
   const okp=!r.dlgScroll&&!r.docScroll&&r.mainButtons.length===1&&!r.overlaps.length&&!r.clippedText.length&&errs.length===0&&(st==='сохранение'?r.resume:!r.resume)&&(st==='platform'?(!r.net&&!r.tg):true);
   console.log((okp?'ОК ':'СБОЙ ')+w+'x'+h+' '+st+' '+JSON.stringify(r)+(errs.length?' ОШИБКИ '+errs.join('|'):''));if(!okp)bad++;await ctx.close()}}
 await b.close();sA.close();sB.close();console.log(bad?'SHOTS-HOME: замечаний '+bad:'shots-home пройден');process.exit(bad?1:0)})();
