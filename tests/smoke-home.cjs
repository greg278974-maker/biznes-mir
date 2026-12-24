// 9х: главный экран по линейке. node tests/smoke-home.cjs [папка снимков]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after9x');fs.mkdirSync(OUT,{recursive:true});
const dir=path.resolve(__dirname,'..','dist-test'),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
for(const [w,h] of [[1920,1080],[1600,900],[1300,950],[1366,768]]){const p=await b.newPage({viewport:{width:w,height:h}});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
 await p.goto('http://localhost:'+srv.address().port+P);await p.waitForSelector('#hprof',{state:'visible'});await p.waitForTimeout(700);
 const r=await p.evaluate(()=>{const R=s=>{const e=document.querySelector(s);const q=e.getBoundingClientRect();return{t:q.top,b:q.bottom,l:q.left,r:q.right}},bl=['.hgrid>.hprof','.hgrid>.hmid','.hgrid>.htbl'].map(R);
  const rg=document.createRange();rg.selectNodeContents(document.querySelector('.home>.hlogo'));const tq=rg.getBoundingClientRect(),sh=R('.shead'),last=[...document.querySelectorAll('.home>p')].pop(),lp=last&&last.getBoundingClientRect();
  return{bl,title:tq.top,titleBottom:tq.bottom,blocksTop:bl[0].t,blocksBottom:bl[0].b,sheadTop:sh.t,sheadBottom:sh.b,lastBottom:lp?lp.bottom:sh.b,sc:[document.documentElement.scrollHeight,innerHeight],bodyW:[document.documentElement.scrollWidth,innerWidth]}});
 const tops=r.bl.map(x=>Math.round(x.t*100)/100),bots=r.bl.map(x=>Math.round(x.b*100)/100);
 ok(Math.max(...tops)-Math.min(...tops)<=.5&&Math.max(...bots)-Math.min(...bots)<=.5,w+'x'+h+': три блока с общим верхом и низом ('+tops.join('/')+' и '+bots.join('/')+')');
 const hp=r.title/h*100;ok(hp>=0&&hp<=9,w+'x'+h+': заголовок на '+hp.toFixed(1)+'% высоты от верха (не выше края, до 9%)');
 ok(r.blocksTop-r.titleBottom>=-4&&r.blocksTop-r.titleBottom<=44,w+'x'+h+': отступ заголовок-блоки '+Math.round(r.blocksTop-r.titleBottom)+' px');
 ok(Math.round(r.sheadTop-r.blocksBottom)>=12&&Math.round(r.sheadTop-r.blocksBottom)<=44,w+'x'+h+': отступ блоки-нижние кнопки '+Math.round(r.sheadTop-r.blocksBottom)+' px (12-44)');
 ok(r.sheadBottom<=h&&r.lastBottom<=h+1,w+'x'+h+': нижние кнопки и подпись внутри окна');ok(r.sc[0]<=r.sc[1]&&r.bodyW[0]<=r.bodyW[1],w+'x'+h+': без прокрутки страницы');
 ok(!p.errs.length,w+'x'+h+': ошибок консоли нет');await p.screenshot({path:OUT+'/home-'+w+'x'+h+'.png'});await p.close()}
await b.close();srv.close();console.log(bad?'SMOKE-HOME: замечаний '+bad:'smoke-home пройден');process.exit(bad?1:0)})();
