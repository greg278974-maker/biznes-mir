// Скриншоты рамок аватара (этап 8б) в tests/shots/after8b. node tests/shots8b.cjs
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const R=path.resolve(path.join(__dirname,'..','dist-test')),P='/biznes-mir/',OUT=path.join(__dirname,'shots','after8b');fs.mkdirSync(OUT,{recursive:true});
const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png'};
const s=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(!u.startsWith(P)){r.statusCode=404;return r.end()}u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=R+u;if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
const T=(p,c)=>p.evaluate(x=>window.__t(x),c);
s.listen(0,async()=>{const b=await chromium.launch({channel:'msedge'});const port=s.address().port;
 for(const [w,h] of [[1300,950],[768,1024]]){
  const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}));localStorage.setItem('bm-fame',JSON.stringify({'а':{name:'А',total:0,wins:0,games:1},'б':{name:'Б',total:5000000,wins:9,games:9}}))});
  await p.goto('http://localhost:'+port+P);await p.waitForTimeout(500);
  await p.screenshot({path:OUT+`/${w}-1-старт.png`});
  for(let k=0;k<4;k++)await p.selectOption('#ty'+k,k<3?'h':'b');await p.fill('#nm0','А');await p.fill('#nm1','Б');await p.fill('#nm2','В');
  await p.click('#go');await p.waitForSelector('.c');await p.waitForTimeout(500);
  await T(p,'(()=>{const L=[[0,1],[5,3],[3,2]];S.ps.forEach((q,k)=>{if(L[k]){q.title=L[k][0];q.stage=L[k][1]}});S.turn=0;S.phase="end";render()})()');await p.waitForTimeout(400);
  await p.screenshot({path:OUT+`/${w}-2-поле-и-панели.png`});
  const av=await p.evaluate(()=>[...document.querySelectorAll('.ava')].map(a=>{const r=a.getBoundingClientRect(),l=a.querySelector('.lvl'),v=a.querySelector('.avw').getBoundingClientRect(),i=a.querySelector('img:not(.face)');return{s:Math.round(r.width),lvl:l?l.textContent:null,lvlShown:l?getComputedStyle(l).display!=='none':false,cx:l?Math.round((l.getBoundingClientRect().left+l.getBoundingClientRect().width/2-r.left)/r.width*100):null,cy:l?Math.round((l.getBoundingClientRect().top+l.getBoundingClientRect().height/2-r.top)/r.height*100):null}}));
  console.log(w,JSON.stringify(av));
  const list=await p.$$('.ava');let n=0;for(const a of list){const bb=await a.boundingBox();if(bb&&bb.width>40&&n<5){await a.screenshot({path:OUT+`/${w}-ava-${n}-${Math.round(bb.width)}px.png`});n++}}
  for(const k of [1,2]){await T(p,'S.turn='+k+';S.phase="end";render()');await p.waitForTimeout(300);const a=(await p.evaluateHandle(()=>[...document.querySelectorAll('.ava')].sort((x,y)=>y.getBoundingClientRect().width-x.getBoundingClientRect().width)[0])).asElement();const bb=await a.boundingBox();await a.screenshot({path:OUT+`/${w}-viewer${k}-${Math.round(bb.width)}px.png`});await p.screenshot({path:OUT+`/${w}-2-панели-ход${k}.png`})}
  await T(p,'S.turn=1;render()');
  await T(p,'profile(S.ps[1])').catch(()=>{});await p.waitForTimeout(400);await p.screenshot({path:OUT+`/${w}-3-профиль.png`});await T(p,'modalClose()').catch(()=>{});
  await T(p,'S.ps[2].title=0;S.ps[2].stage=1;S.ps[0].cash=99999;over()');await p.waitForTimeout(800);await p.screenshot({path:OUT+`/${w}-4-конец-партии.png`});
  console.log(w,'ошибки',JSON.stringify(errs));await ctx.close()}
 await b.close();s.close()});
