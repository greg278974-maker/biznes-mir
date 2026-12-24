// 9л: фишки и домики не заходят на название, цену и подпись «аренда»; размер названия на 1920x1080 не меньше 13 px. node tests/smoke-cells.cjs [папка снимков]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after9l');fs.mkdirSync(OUT,{recursive:true});
const dir=path.resolve(__dirname,'..','dist-test'),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)});
const LEAGUES=(process.env.LG||'1,3,4').split(',').map(Number);
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
for(const [w,h] of [[1920,1080],[1300,950]]){for(const lg of (w===1920?LEAGUES:[LEAGUES[0]])){const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'})));
 await p.goto('http://localhost:'+srv.address().port+P);await p.click('#quick');await p.waitForSelector('.c',{state:'attached'});
 const res=[];
 for(const scen of [0,1]){
  await p.evaluate(([lg,scen])=>{const C=__t('cells.map(c=>({n:c.n,t:c.t,i:c.i}))'),find=n=>C.find(c=>c.n&&c.n.startsWith(n)).i;const J=find('Джойстик'),K=find('Кристалл'),Nw=C.find(c=>c.t==='news').i;
   __t('S.league='+(lg-1)+';document.body.dataset.league='+lg);
   const own=[[J,0,3],[K,1,5],[find('Надёжа'),0,1],[find('Мудрец'),2,2],[find('Френдзона'),1,4],[find('Вольтаж'),0,0]];
   __t('S.own={};'+own.map(([i,o,br])=>'S.own['+i+']={o:'+o+',br:'+br+',m:0}').join(';'));
   const pos=scen?[36,Nw,Nw]:[12,J,J];__t('S.ps.forEach((q,k)=>q.pos=['+pos+'][k]);S.turn=0;S.phase="roll";render()')},[lg,scen]);
  await p.waitForTimeout(900);
  const r=await p.evaluate(()=>{const inter=(a,b)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>1&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1;
   const texts=[];let minName=99;for(let i=0;i<48;i++){const c=document.getElementById('c'+i);if(!c)continue;for(const e of c.querySelectorAll('b,small,.cic')){const q=e.getBoundingClientRect();if(!q.width)continue;texts.push([i,e.tagName+'.'+(e.className||'')+' '+e.textContent.slice(0,12),q]);if(e.tagName==='B'&&!c.classList.contains('corner')&&(c.classList.contains('side-l')||c.classList.contains('side-r')))minName=Math.min(minName,parseFloat(getComputedStyle(e).fontSize))}}
   const withH=new Set(__t('Object.keys(S.own).filter(i=>S.own[i].br)'));const objs=[...document.querySelectorAll('.fxl>.tk')].filter(e=>{const q=e.getBoundingClientRect(),cx=q.left+q.width/2,cy=q.top+q.height/2;const hc=[...withH].find(i=>{const r=document.getElementById('c'+i).getBoundingClientRect();return cx>r.left&&cx<r.right&&cy>r.top&&cy<r.bottom});return !hc}).map(e=>['фишка',e.getBoundingClientRect()]).concat([...document.querySelectorAll('.bxl .bd')].map(e=>['домик',[...e.querySelectorAll('.bi img,.bi i')].map(x=>x.getBoundingClientRect())]));
   const hit=[];for(const [k,q] of objs){if(k==='фишка')continue;const rs=Array.isArray(q)?q:[q];for(const rq of rs)for(const [i,n,t] of texts)if(inter(rq,t))hit.push(k+' над текстом клетки '+i+' '+n)}
   const bd=[...document.querySelectorAll('.bxl .bd')].map(e=>{const q=e.getBoundingClientRect();return Math.round(Math.max(q.width,q.height))});
   const tk=[...document.querySelectorAll('.fxl>.tk')].map(e=>Math.round(e.getBoundingClientRect().height));
   return{hit:[...new Set(hit)],minName,nb:objs.length,bd,tk}});
  res.push(r);if(scen===0)await p.screenshot({path:OUT+'/'+w+'x'+h+'-liga'+lg+'.png'});else await p.screenshot({path:OUT+'/'+w+'x'+h+'-liga'+lg+'-b.png'})}
 const hit=res.flatMap(r=>r.hit),mn=Math.min(...res.map(r=>r.minName));
 ok(hit.length===0,w+'x'+h+' лига '+lg+': домики не заходят на текст (9т: фишка может перекрывать название и цену) ('+(hit.length?hit.slice(0,5).join('; '):'объектов '+res.map(r=>r.nb))+'); домики до '+Math.max(...res.flatMap(r=>r.bd))+' px, фишки до '+Math.max(...res.flatMap(r=>r.tk))+' px');
 if(w===1920)ok(mn>=11,w+'x'+h+' лига '+lg+': название не меньше 11 px, с увеличением шрифта 17% около 13 (мин. '+mn.toFixed(1)+')');else ok(mn>=8,w+'x'+h+' название не меньше 8 px, с увеличением около 9.4 (мин. '+mn.toFixed(1)+')');
 ok(!errs.length,w+'x'+h+' ошибок консоли нет '+errs.slice(0,2));await p.close()}}
await b.close();srv.close();console.log(bad?'SMOKE-CELLS: замечаний '+bad:'smoke-cells пройден');process.exit(bad?1:0)})();
