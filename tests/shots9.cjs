// Скриншоты и замеры для этапа 9б. node tests/shots9.cjs before|after  (папка tests/shots/<before9b|after9b>)
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const R=path.resolve(path.join(__dirname,'..','dist-test')),P='/biznes-mir/',TAG=process.argv[2]||'before',OUT=path.join(__dirname,'shots',TAG+'9b');fs.mkdirSync(OUT,{recursive:true});
const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png'};
const s=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(!u.startsWith(P)){r.statusCode=404;return r.end()}u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=R+u;if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
const T=(p,c)=>p.evaluate(x=>window.__t(x),c);
const SZ=process.env.SZ?process.env.SZ.split(';').map(x=>x.split('x').map(Number)):[[1300,950],[768,1024],[390,844],[360,640]];
const ONLY=process.argv[3]?process.argv[3].split(','):null;const want=k=>!ONLY||ONLY.includes(k);
s.listen(0,async()=>{const b=await chromium.launch({channel:'msedge'});const port=s.address().port;
 for(const [w,h] of SZ){
  const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}))});
  await p.goto('http://localhost:'+port+P);await p.waitForTimeout(400);
  for(let k=0;k<4;k++)await p.selectOption('#ty'+k,'h');
  await p.click('#go');await p.waitForSelector('.c',{state:'attached'});await p.waitForTimeout(500);
  const tag=w+'x'+h,shot=(n,o)=>(o&&o.clip&&!(o.clip.width>0))?null:p.screenshot(Object.assign({path:OUT+`/${tag}-${n}.png`},o||{}));
  await T(p,'S.ps.forEach(q=>q.bot=false);S.turn=0;S.phase="end";render()');
  const res={};
  if(want('1')){
   await T(p,'(()=>{const q=cur();q.pos=20;S.tele=teleRandom(q);S.phase="tele";render();teleUI()})()');await p.waitForTimeout(500);await shot('1-tele');
   res.tele=await p.evaluate(()=>{const d=document.querySelector('#modal .dlg');if(!d)return null;const r=d.getBoundingClientRect();return{scroll:d.scrollHeight>d.clientHeight+1,ex:d.scrollHeight-d.clientHeight,h:Math.round(r.height),vh:innerHeight,clipped:[...d.querySelectorAll('.tp')].filter(e=>{const x=e.getBoundingClientRect();return e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1}).length,gold:[...d.querySelectorAll('.gold')].length,tiles:d.querySelectorAll('.tp').length}});
   await T(p,'S.phase="end";S.tele=null;$("modal").hidden=true;render()');
   await T(p,'(()=>{const q=cur();q.cash=10;q.pos=1;S.phase="buy";S.offer=1;delete S.own[1];render()})()');await p.waitForTimeout(500);await shot('1-buy-short');
   res.buy=await p.evaluate(()=>{const a=document.getElementById('acts');const bs=[...(a?a.querySelectorAll('button'):[])].map(x=>({t:x.textContent.slice(0,30),gold:x.classList.contains('gold'),dis:x.disabled,r:(r=>[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)])(x.getBoundingClientRect())}));return{bs,scroll:a?a.scrollHeight>a.clientHeight+1:null,hint:(document.getElementById('hint')||{}).textContent}});
   await T(p,'S.phase="end";render()')}
  if(want('2')&&w<=600){
   await T(p,'(()=>{const q=cur();S.own[1]={o:0,br:2,m:false};S.own[3]={o:0,br:0,m:false};q.pos=1;q.cash=900;S.phase="end";UI.mobSel=null;render()})()');await p.waitForTimeout(1800);await shot('2-mobcard');
   res.mob=await p.evaluate(()=>{const c=document.getElementById('ccard');if(!c)return null;const r=c.getBoundingClientRect();const kids=[...c.querySelectorAll('button,.t,.hd,table')].map(e=>e.getBoundingClientRect());const btns=[...c.querySelectorAll('button')].map(e=>e.getBoundingClientRect());const ov=[];for(let i=0;i<btns.length;i++)for(let j=0;j<kids.length;j++){const a=btns[i],k=kids[j];if(a===k)continue;if(a.left<k.right-1&&k.left<a.right-1&&a.top<k.bottom-1&&k.top<a.bottom-1&&!c.querySelectorAll('button')[i].contains(c.querySelectorAll('button,.t,.hd,table')[j])&&!c.querySelectorAll('button,.t,.hd,table')[j].contains(c.querySelectorAll('button')[i]))ov.push([i,j])}return{h:Math.round(r.height),top:Math.round(r.top),bottom:Math.round(r.bottom),vh:innerHeight,scroll:c.scrollHeight>c.clientHeight+1,ex:c.scrollHeight-c.clientHeight,overlaps:ov.length}})}
  if(want('3')){
   res.corner={};for(const pos of [0,12,24,36]){for(const n of [2,3,4]){await T(p,`(()=>{S.ps.forEach((q,k)=>{q.pos=k<${n}?${pos}:5+k;q.out=false});S.phase="end";render()})()`);await p.waitForTimeout(350);
    const m=await p.evaluate(pos=>{const c=document.getElementById('c'+pos).getBoundingClientRect();const tk=[...document.querySelectorAll('.tk')].map(e=>{const r=e.getBoundingClientRect(),i=e.querySelector('img,i')||e;const ri=i.getBoundingClientRect();return{id:e.dataset.p,l:ri.left,t:ri.top,r:ri.right,b:ri.bottom}}).filter(x=>x.r>c.left-40&&x.l<c.right+40&&x.b>c.top-40&&x.t<c.bottom+40);let ov=0,out=0;for(let i=0;i<tk.length;i++){const a=tk[i];if(a.l<c.left-1||a.r>c.right+1||a.t<c.top-1||a.b>c.bottom+1)out++;for(let j=i+1;j<tk.length;j++){const k=tk[j],ix=Math.min(a.r,k.r)-Math.max(a.l,k.l),iy=Math.min(a.b,k.b)-Math.max(a.t,k.t);if(ix>2&&iy>2&&ix*iy>0.35*Math.min((a.r-a.l)*(a.b-a.t),(k.r-k.l)*(k.b-k.t)))ov++}}return{n:tk.length,ov,out}},pos);res.corner[pos+'/'+n]=m;
    if(n===4){const bb=await p.evaluate(pos=>{const r=document.getElementById('c'+pos).getBoundingClientRect();return{x:Math.max(0,r.left-30),y:Math.max(0,r.top-30),width:r.width+60,height:r.height+60}},pos);await shot('3-corner'+pos,{clip:bb})}}}}
  if(want('4')){
   await T(p,'S.ps.forEach((q,k)=>{q.pos=k+5});S.phase="end";render()');await p.waitForTimeout(300);await shot('4-full');
   res.snd=await p.evaluate(()=>{const b=document.getElementById('sndBtn');if(!b)return null;b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect(),st=getComputedStyle(b);const ov=[];for(const e of document.querySelectorAll('button,.box,#turn,.turn,input,select,.board')){if(e===b||e.contains(b)||b.contains(e)||!e.offsetParent)continue;const k=e.getBoundingClientRect();if(!k.width||!k.height)continue;const ix=Math.min(r.right,k.right)-Math.max(r.left,k.left),iy=Math.min(r.bottom,k.bottom)-Math.max(r.top,k.top);if(ix>2&&iy>2)ov.push((e.id||e.className||e.tagName).toString().slice(0,24)+' '+Math.round(ix)+'x'+Math.round(iy))}const top=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return{shown:st.display!=='none'&&r.width>0,r:[Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)],pos:st.position,hit:top===b||b.contains(top),ov:ov.slice(0,6)}})}
  if(want('5')){
   res.price=await p.evaluate(()=>{const e=[...document.querySelectorAll('.c small.pz,.c small.pr')].filter(x=>x.offsetParent);const f=x=>parseFloat(getComputedStyle(x).fontSize);const sz=e.map(f);const c=document.getElementById('c1').getBoundingClientRect();return{n:e.length,ovf:e.filter(x=>x.scrollWidth>x.clientWidth+1||x.getBoundingClientRect().right>x.closest('.c').getBoundingClientRect().right+1).length,min:Math.min(...sz).toFixed(1),max:Math.max(...sz).toFixed(1),cell:[Math.round(c.width),Math.round(c.height)],txt:e.slice(0,3).map(x=>x.textContent)}});
   await T(p,'S.phase="end";render()');await shot('5-board',{clip:await p.evaluate(()=>{const r=document.getElementById('board').getBoundingClientRect();return{x:r.left,y:r.top,width:r.width,height:r.height}})})}
  console.log(tag,JSON.stringify(res));console.log(tag,'ошибки',JSON.stringify(errs));await ctx.close()}
 await b.close();s.close()});
