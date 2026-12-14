// Поля лиг (9ж): снимки в tests/shots/after9zh и проверка геометрии: все 48 клеток на плите, кубики и плашки в центре. node tests/shots-fields.cjs
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after9z');fs.mkdirSync(OUT,{recursive:true});
const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png'},P='/biznes-mir/';
const dir=path.resolve(__dirname,'..','dist-test');
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(!u.startsWith(P)){r.statusCode=404;return r.end()}u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
const shots=[];for(const l of [1,2,3,4,5,6]){shots.push([1920,1080,l],[1300,950,l])}shots.push([1366,768,1],[1366,768,4],[768,1024,1],[768,1024,4]);
const RING={x:.049,w:.902},IN={x:.167,w:.666},CEN={x:.177,w:.646};
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;
 for(const [w,h,l] of shots){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();const errs=[],f404=[];p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400&&!/favicon/.test(r.url()))f404.push(r.url())});
  await p.addInitScript(()=>localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'})));
  await p.goto('http://localhost:'+srv.address().port+P);await p.click('#quick');await p.waitForSelector('.c',{state:'attached'});
  await p.evaluate(L=>__t('S.league='+(L-1)+';render()'),l);await p.waitForTimeout(900);
  await p.evaluate(()=>__t('window.dispatchEvent(new Event("resize"))'));await p.waitForTimeout(500);
  const g=await p.evaluate(([RING,IN,CEN])=>{const bb=document.getElementById('board').getBoundingClientRect(),S0=bb.width/RING.w,X=bb.left-RING.x*S0,Y=bb.top-RING.x*S0,bg=getComputedStyle(document.getElementById('board'),'::before').backgroundImage;const rect=(a)=>({x0:X+a.x*S0,x1:X+(a.x+a.w)*S0,y0:Y+a.x*S0,y1:Y+(a.x+a.w)*S0});
   const ring=rect(RING),inn=rect(IN),cen=rect(CEN),T=1.5,out=[];
   for(let i=0;i<48;i++){const e=document.getElementById('c'+i);if(!e){out.push('нет c'+i);continue}const r=e.getBoundingClientRect();
    if(r.left<ring.x0-T||r.right>ring.x1+T||r.top<ring.y0-T||r.bottom>ring.y1+T)out.push('c'+i+' вне плиты снаружи');
    if(r.left<inn.x1-T&&r.right>inn.x0+T&&r.top<inn.y1-T&&r.bottom>inn.y0+T)out.push('c'+i+' заходит на внутренний квадрат')}
   const plate=(IN.x-RING.x)*S0,els=[];
   for(let i=0;i<48;i++){const c=document.getElementById('c'+i),l=document.getElementById('l'+i),r=c.getBoundingClientRect();els.push(['c'+i,r]);
    if(l){const q=l.getBoundingClientRect();els.push(['l'+i,q]);const d=i<12?r.bottom-q.top:i<24?q.right-r.left:i<36?q.bottom-r.top:r.right-q.left;
     if(Math.abs(d-plate)>2)out.push('c'+i+' глубина '+d.toFixed(1)+' вместо '+plate.toFixed(1))}else if(Math.abs(r.width-plate)>2||Math.abs(r.height-plate)>2)out.push('угол c'+i+' '+r.width.toFixed(1)+'x'+r.height.toFixed(1)+' вместо '+plate.toFixed(1))}
   for(let a=0;a<els.length;a++)for(let b=a+1;b<els.length;b++){const p=els[a][1],q=els[b][1],w=Math.min(p.right,q.right)-Math.max(p.left,q.left),h=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);if(w>1&&h>1)out.push('перекрытие '+els[a][0]+' '+els[b][0])}
   const mid=[];document.querySelectorAll('.mid .cube,.mid #rnd,.mid #log,.mid #msg,#fxcap:not([hidden])').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;if(r.left<cen.x0-T||r.right>cen.x1+T||r.top<cen.y0-T||r.bottom>cen.y1+T)mid.push((e.className||e.id)+' вне центра '+[r.left,r.top,r.right,r.bottom].map(Math.round)+' центр '+[cen.x0,cen.y0,cen.x1,cen.y1].map(Math.round)); });
   const wr=document.querySelector('.wrap').getBoundingClientRect();
   return{bg:/league[1-6][.]webp/.test(bg),pic:[Math.round(X),Math.round(Y),Math.round(S0)],cells:out,mid,fits:X>=-1&&Y>=-1&&X+S0<=innerWidth+1&&Y+S0<=innerHeight+1,scroll:document.documentElement.scrollHeight>innerHeight+1||document.documentElement.scrollWidth>innerWidth+1}},[RING,IN,CEN]);
  const ok=!errs.length&&!f404.length&&!g.cells.length&&!g.mid.length&&g.fits&&g.bg;
  await p.screenshot({path:OUT+`/${w}x${h}-liga${l}.png`});console.log((ok?'ОК ':'СБОЙ ')+w+'x'+h+' лига '+l+' bg '+g.bg+' картинка '+g.pic+' прокрутка '+g.scroll+(g.cells.length?' КЛЕТКИ '+g.cells.slice(0,4):'')+(g.mid.length?' ЦЕНТР '+g.mid:'')+(g.fits?'':' КАРТИНКА НЕ ВЛЕЗАЕТ')+(errs.length?' ОШИБКИ '+errs:'')+(f404.length?' 404 '+f404:''));if(!ok)bad++;await ctx.close()}
 await b.close();srv.close();console.log(bad?'SHOTS-FIELDS: замечаний '+bad:'shots-fields пройден');process.exit(bad?1:0)})();
