// 9ф: фишка в верхнем и нижнем ряду закрывает не больше 30% цены клетки, голова внутри клетки. node tests/smoke-price.cjs [папка снимков]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after9f');fs.mkdirSync(OUT,{recursive:true});
const dir=path.resolve(__dirname,'..','dist-test'),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)});
const SETS=[[1,2,3,4],[5,6,7,8],[9,10,11,25],[26,27,28,29],[30,31,32,33],[34,35,1,2]];
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
for(const [w,h] of [[1300,950],[1600,900],[1920,1080]]){const p=await b.newPage({viewport:{width:w,height:h}});
 await p.addInitScript(()=>localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'})));
 await p.goto('http://localhost:'+srv.address().port+P);await p.click('#quick');await p.waitForSelector('.c',{state:'attached'});await p.waitForTimeout(800);
 const all=[];
 for(const set of SETS){await p.evaluate(set=>{__t('S.ps.forEach((q,k)=>q.pos='+JSON.stringify(set)+'[k]);render()')},set);await p.waitForTimeout(450);
  all.push(...await p.evaluate(()=>{const out=[];for(const t of document.querySelectorAll('.fxl>.tk')){const pos=__t('S.ps['+t.dataset.p+'].pos'),c=document.getElementById('c'+pos),cr=c.getBoundingClientRect(),tr=t.getBoundingClientRect(),pz=c.querySelector('.pz');
   let pov=0;if(pz&&pz.offsetHeight){const pr=pz.getBoundingClientRect(),a=Math.max(0,Math.min(tr.right,pr.right)-Math.max(tr.left,pr.left))*Math.max(0,Math.min(tr.bottom,pr.bottom)-Math.max(tr.top,pr.top));pov=a/(pr.width*pr.height)}
   out.push({pos,price:!!(pz&&pz.offsetHeight),pov,headOut:Math.max(0,cr.top-tr.top),h:tr.height})}return out}));
  if(w===1300&&set[0]===30)await p.screenshot({path:OUT+'/1300-ряд-верх.png'});if(w===1300&&set[0]===1)await p.screenshot({path:OUT+'/1300-ряд-низ.png'})}
 const pr=all.filter(x=>x.price&&(x.pos>=1&&x.pos<=11||x.pos>=25&&x.pos<=35));ok(pr.length>=12,w+'x'+h+': проверено клеток с ценой '+pr.length);
 const worst=pr.reduce((m,x)=>x.pov>m.pov?x:m,{pov:0});ok(worst.pov<=.3,w+'x'+h+': фишка закрывает не больше 30% цены (худшая клетка '+worst.pos+': '+Math.round(worst.pov*100)+'%)');
 ok(all.every(x=>x.headOut<=2),w+'x'+h+': голова внутри клетки (допуск 2 px)');await p.close()}
await b.close();srv.close();console.log(bad?'SMOKE-PRICE: замечаний '+bad:'smoke-price пройден');process.exit(bad?1:0)})();
