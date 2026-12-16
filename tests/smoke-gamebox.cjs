// Этап 15: блок «Партия»: Настройки и Звук в две колонки, «Темп» на всю ширину третьей строкой, ничего не вылезает за рамку.
// node smoke-gamebox.cjs [папка снимков] (нужен dist-test)
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.join(__dirname,'..'),DIST='dist-test';const OUT=path.join(__dirname,'shots',process.argv[2]||'after15');fs.mkdirSync(OUT,{recursive:true});
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,DIST,u);if(!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
srv.listen(0,async()=>{const url='http://localhost:'+srv.address().port+'/';const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t,x)=>{console.log((c?'ОК ':'СБОЙ ')+t+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
 for(const [w,h] of [[1280,720],[1920,1080],[390,844],[360,740]]){const c=await b.newContext({viewport:{width:w,height:h}});const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(url);await p.waitForSelector('#quick');
  await p.evaluate(()=>document.getElementById('quick').click());await p.waitForTimeout(1500);
  const r=await p.evaluate(()=>{const R=id=>{const e=document.getElementById(id);if(!e)return null;const q=e.getBoundingClientRect();return{l:q.left,r:q.right,t:q.top,b:q.bottom,w:q.width,h:q.height,vis:q.width>0&&q.height>0}};return{box:R('gamebox'),opt:R('optBtn'),snd:R('sndBtn'),pace:R('paceBtn'),iw:innerWidth,ih:innerHeight,sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight}});
  ok(r.pace&&r.pace.vis&&r.snd&&r.snd.vis,w+'x'+h+' кнопки «Звук» и «Темп» видны');
  if(w>700){ok(r.pace.l>=r.box.l&&r.pace.r<=r.box.r&&r.pace.b<=r.box.b+0.5,w+'x'+h+' «Темп» внутри рамки блока',[r.pace,r.box]);
   ok(Math.abs(r.opt.l-r.pace.l)<2&&Math.abs(r.pace.r-r.snd.r)<2,w+'x'+h+' «Темп» на всю ширину под обеими кнопками (левый край как у «Настроек», правый как у «Звука»)',[r.opt,r.snd,r.pace]);
   ok(r.pace.t>=Math.max(r.opt.b,r.snd.b)-1,w+'x'+h+' «Темп» третьей строкой',[r.opt,r.snd,r.pace]);
   ok(r.snd.l>=r.opt.r-1&&Math.abs(r.snd.t-r.opt.t)<3,w+'x'+h+' «Настройки» и «Звук» в одной строке, две колонки',[r.opt,r.snd]);
   ok(r.sw<=r.iw+1&&r.sh<=r.ih+1,w+'x'+h+' без прокрутки страницы',[r.sw,r.sh,r.iw,r.ih]);
   const el=await p.$('#gamebox');await el.screenshot({path:OUT+'/gamebox-'+w+'x'+h+'.png'})}
  else{ok(r.pace.l>=0&&r.pace.r<=r.iw&&r.snd.r<=r.iw,w+'x'+h+' кнопки внутри экрана',[r.pace,r.snd,r.iw]);await p.screenshot({path:OUT+'/gamebox-'+w+'x'+h+'.png'})}
  ok(errs.length===0,w+'x'+h+' без ошибок',errs.slice(0,2));await c.close()}
 await b.close();srv.close();console.log(bad?'ПРОВАЛ: '+bad:'smoke-gamebox пройден');process.exit(bad?1:0)});
