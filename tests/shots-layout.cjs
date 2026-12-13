// Скриншоты раскладки до/после переноса: dist-test на подпути /biznes-mir/, посевной генератор и поддельные часы (как в golden), три размера, темы «Ночь» и «Макет».
// node tests/shots-layout.cjs <папка вывода> [папка dist-test]     затем сравнение: node tests/shots-layout.cjs --diff <папка1> <папка2>
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
if(process.argv[2]==='--diff'){(async()=>{const [A,B]=process.argv.slice(3);const br=await chromium.launch({channel:'msedge'});const pg=await br.newPage();let bad=0;
 for(const f of fs.readdirSync(A).filter(x=>x.endsWith('.png'))){const pa=path.join(A,f),pb=path.join(B,f);if(!fs.existsSync(pb)){console.log('НЕТ '+f);bad++;continue}
  const r=await pg.evaluate(async([x,y])=>{const load=u=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.src=u});const [i1,i2]=await Promise.all([load(x),load(y)]);
   if(i1.width!==i2.width||i1.height!==i2.height)return{size:false};const c=document.createElement('canvas');c.width=i1.width;c.height=i1.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i1,0,0);const d1=g.getImageData(0,0,c.width,c.height).data;g.clearRect(0,0,c.width,c.height);g.drawImage(i2,0,0);const d2=g.getImageData(0,0,c.width,c.height).data;
   let n=0;for(let k=0;k<d1.length;k+=4)if(Math.abs(d1[k]-d2[k])>24||Math.abs(d1[k+1]-d2[k+1])>24||Math.abs(d1[k+2]-d2[k+2])>24)n++;return{size:true,pct:n*100/(d1.length/4)}},['data:image/png;base64,'+fs.readFileSync(pa).toString('base64'),'data:image/png;base64,'+fs.readFileSync(pb).toString('base64')]);
  const ok=r.size&&r.pct<=(+process.env.TOL||1);const jf=f.replace('.png','.json');const jo=fs.existsSync(path.join(A,jf))&&fs.existsSync(path.join(B,jf))&&fs.readFileSync(path.join(A,jf),'utf8')===fs.readFileSync(path.join(B,jf),'utf8');console.log((ok&&jo?'ОК ':'РАЗНЫЕ ')+f+(r.size?' '+r.pct.toFixed(3)+'%':' размер')+' геометрия '+(jo?'совпала':'РАЗНАЯ'));if(!ok||!jo)bad++}
 await br.close();process.exit(bad?1:0)})();return}
if(process.argv[2]!=='--diff'){}
const OUT=process.argv[2]==='--diff'?'':path.resolve(process.argv[2]);if(OUT)fs.mkdirSync(OUT,{recursive:true});
const R=path.resolve(process.argv[3]||path.join(__dirname,'..','dist-test')),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const s=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(!u.startsWith(P)){r.statusCode=404;return r.end()}u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=R+u;if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
const SIZES=[[360,640],[390,844],[768,1024],[1300,950]],THEMES=['night','maket'];
if(process.argv[2]!=='--diff')s.listen(0,async()=>{const b=await chromium.launch({channel:'msedge'});
 for(const [w,h] of SIZES)for(const th of THEMES){const ctx=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:w<800,isMobile:w<800});const p=await ctx.newPage();
  await p.addInitScript(([sd,th])=>{let a=sd;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
   localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}));localStorage.setItem('bm-theme',th)},[7,th]);
  await p.clock.install({time:0});await p.goto('http://localhost:'+s.address().port+P);await p.clock.pauseAt(60000);
  await p.selectOption('#ty1','b');await p.selectOption('#ty2','b');await p.selectOption('#ty3','x');await p.click('#go');
  const rects=()=>p.evaluate(()=>{const sel=['#board','.turn','#tapeview','#mini','#ttrack','#psum','#mlog','#ccard','#dice','.mid','#c0','#c13','#c25','#c37','#l5','#sndBtn','#me','#vsw','#mnav','.tok','#fxl','#bxl'];const o={};for(const q of sel){const e=document.querySelector(q);if(!e){o[q]=null;continue}const r=e.getBoundingClientRect();o[q]=[r.x,r.y,r.width,r.height].map(v=>Math.round(v*100)/100)}o.tab=document.body.dataset.tab||'';o.cls=document.body.className;o.t=document.documentElement.style.cssText.length;return o});
  await p.clock.runFor(2500);await p.evaluate(()=>window.__t("S.own[1]={o:0,br:2};S.own[3]={o:1,br:0};S.own[6]={o:1,br:1};S.ps[0].cash=1234;S.ps[0].pos=17;S.ps[1].pos=30;render();0"));
  await p.clock.runFor(2500);await p.addStyleTag({content:'*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}'});await p.clock.runFor(300);await p.screenshot({path:path.join(OUT,w+'x'+h+'-'+th+'.png')});fs.writeFileSync(path.join(OUT,w+'x'+h+'-'+th+'.json'),JSON.stringify(await rects(),null,1));
  /* поворот / смена размера окна */
  await p.setViewportSize({width:h,height:w});await p.clock.runFor(1000);await p.screenshot({path:path.join(OUT,w+'x'+h+'-'+th+'-rot.png')});fs.writeFileSync(path.join(OUT,w+'x'+h+'-'+th+'-rot.json'),JSON.stringify(await rects(),null,1));
  await ctx.close()}
 await b.close();s.close();console.log('снимки в',OUT)});
