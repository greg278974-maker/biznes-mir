// отладочный пробник: node probe.cjs WxH "js-выражение" [снимок.png]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const dir=path.resolve(__dirname,'..','dist-test'),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});const [w,h]=process.argv[2].split('x').map(Number);const p=await b.newPage({viewport:{width:w,height:h}});
 await p.addInitScript(()=>localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'})));
 await p.goto('http://localhost:'+srv.address().port+P);await p.click('#quick');await p.waitForSelector('.c',{state:'attached'});
 await p.evaluate((LG)=>{const C=__t('cells.map(c=>({n:c.n,t:c.t,i:c.i}))'),find=n=>C.find(c=>c.n&&c.n.startsWith(n)).i;const J=find('Джойстик'),K=find('Кристалл');
  __t('S.league='+(LG-1));__t('S.own={};S.own['+J+']={o:0,br:3,m:0};S.own['+K+']={o:1,br:5,m:0};S.own['+find('Надёжа')+']={o:0,br:0,m:0};S.own['+find('Мудрец')+']={o:2,br:1,m:0};S.own['+find('Френдзона')+']={o:1,br:2,m:0};S.own['+find('Вольтаж')+']={o:0,br:4,m:0}');
  __t('S.ps.forEach((q,k)=>q.pos=['+[12,J,J,K]+'][k]);S.turn=0;S.phase="roll";render()');window.dispatchEvent(new Event('resize'))},process.env.LG||3);
 await p.waitForTimeout(1200);
 const r=await p.evaluate(process.argv[3]);console.log(typeof r==='string'?r:JSON.stringify(r,null,1));
 if(process.argv[4])await p.screenshot({path:process.argv[4]});await b.close();srv.close()})();
