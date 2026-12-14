// Рамки поля по лигам (9г): снимки в tests/shots/after9g. node tests/shots-boards.cjs
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after9g');fs.mkdirSync(OUT,{recursive:true});
const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png'},P='/biznes-mir/';
const dir=path.resolve(__dirname,'..','dist-test');
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(!u.startsWith(P)){r.statusCode=404;return r.end()}u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
const shots=[...[1,2,3,4,5,6].map(l=>[1300,950,l]),[1920,1080,2],[768,1024,2],[390,844,2],[1366,768,6]];
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;
 for(const [w,h,l] of shots){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();const errs=[],f404=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400&&!/favicon/.test(r.url()))f404.push(r.url())});
  await p.addInitScript(()=>localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'})));
  await p.goto('http://localhost:'+srv.address().port+P);await p.click('#quick');await p.waitForSelector('.c',{state:'attached'});
  await p.evaluate(L=>{S.league=L-1;document.querySelectorAll('.c').length;window.dispatchEvent(new Event('resize'))},l).catch(()=>{});
  await p.evaluate(()=>__t("S.league="+(document.body.dataset.league-1)+";0")).catch(()=>{});
  await p.evaluate(L=>__t('S.league='+(L-1)+';render()'),l);await p.waitForTimeout(900);
  await p.evaluate(()=>__t('window.dispatchEvent(new Event("resize"))'));await p.waitForTimeout(500);
  const info=await p.evaluate(()=>{const f=document.getElementById('bframe'),im=f.firstChild,b=document.getElementById('board').getBoundingClientRect(),r=im.getBoundingClientRect();return{hidden:f.hidden,league:document.body.dataset.league,src:im.getAttribute('src'),board:[Math.round(b.width),Math.round(b.left),Math.round(b.top)],frame:[Math.round(r.width),Math.round(r.left),Math.round(r.top)],scroll:document.documentElement.scrollWidth>innerWidth+1,loaded:im.complete&&im.naturalWidth>0}});
  const phone=w<=600;const okp=errs.length===0&&f404.length===0&&!info.scroll&&(phone?info.hidden:(!info.hidden&&info.loaded&&info.league==String(l)));
  await p.screenshot({path:OUT+`/${w}x${h}-liga${l}.png`});console.log((okp?'ОК ':'СБОЙ ')+w+'x'+h+' лига '+l+' '+JSON.stringify(info)+(errs.length?' ОШИБКИ '+errs:'')+(f404.length?' 404 '+f404:''));if(!okp)bad++;await ctx.close()}
 await b.close();srv.close();console.log(bad?'SHOTS-BOARDS: замечаний '+bad:'shots-boards пройден');process.exit(bad?1:0)})();
