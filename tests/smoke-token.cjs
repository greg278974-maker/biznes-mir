// 9т: фишка целиком внутри клетки (голова и кольцо), одинаковый размер. node tests/smoke-token.cjs [папка снимков]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after9t');fs.mkdirSync(OUT,{recursive:true});
const dir=path.resolve(__dirname,'..','dist-test'),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)});
const SETS=[[3,15,27,39],[9,20,33,44],[0,12,24,36],[5,18,30,42],[1,11,25,35],[13,23,37,47]];
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
for(const [w,h,lgs] of [[1920,1080,[3]],[1600,900,[3]],[1300,950,[1,2,3,4,5,6]]]){const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'})));
 await p.goto('http://localhost:'+srv.address().port+P);await p.click('#quick');await p.waitForSelector('.c',{state:'attached'});await p.waitForTimeout(800);
 for(const lg of lgs){const res=[];
  for(const set of SETS){
   await p.evaluate(([set,lg])=>{__t('S.league='+(lg-1));__t('S.own={};S.own[8]={o:1,br:2,m:0};S.own[20]={o:0,br:0,m:0};S.own[33]={o:2,br:3,m:0}');__t('S.ps.forEach((q,k)=>q.pos='+JSON.stringify(set)+'[k]);S.turn=0;S.phase="roll";render()');window.dispatchEvent(new Event('resize'))},[set,lg]);
   await p.waitForTimeout(450);
   const r=await p.evaluate(()=>{const out=[];const inPoly=(pt,poly)=>{let c=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>pt[1])!==(b[1]>pt[1])&&pt[0]<(b[0]-a[0])*(pt[1]-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
    for(const t of document.querySelectorAll('.fxl>.tk')){const id=+t.dataset.p,pos=__t('S.ps['+id+'].pos'),c=document.getElementById('c'+pos),cr=c.getBoundingClientRect(),tr=t.getBoundingClientRect();
     const cw=tr.width,rw=cw*1.2,rh=rw/2.2,rcx=tr.left+cw/2,rbot=tr.bottom+.04*tr.height,rcy=rbot-rh/2;
     const corner=c.classList.contains('corner');let pr=null;if(corner){const P=__t('cornerPts('+pos+',+document.body.dataset.league)');pr=P.map(([x,y])=>[cr.left+x*cr.width,cr.top+y*cr.height])}
     const inside=(x,y)=>corner?inPoly([x,y],pr):(x>=cr.left-2&&x<=cr.right+2&&y>=cr.top-2&&y<=cr.bottom+2);
     const pts=[[tr.left,tr.top],[tr.right,tr.top]];for(let a=0;a<16;a++){const th=a/16*Math.PI*2;pts.push([rcx+(rw/2-(corner?0:0))*Math.cos(th),rcy+rh/2*Math.sin(th)])}
     const bad=pts.filter(([x,y])=>!inside(x,y)).length;
     const ln=document.getElementById('l'+pos),lr=ln&&ln.offsetWidth?ln.getBoundingClientRect():null,ovl=lr&&!corner?Math.max(0,Math.min(tr.right,lr.right)-Math.max(tr.left,lr.left))*Math.max(0,Math.min(tr.bottom,lr.bottom)-Math.max(tr.top,lr.top)):0;
     out.push({pos,h:Math.round(tr.height*10)/10,w:Math.round(tr.width*10)/10,bad,corner,ovl:Math.round(ovl),bot:corner?Math.round(cr.bottom-rbot):null,top:Math.round(tr.top-cr.top)})}
    return out});res.push(...r);
   if(lg===3&&w===1300&&(set[0]===3||set[0]===0)){await p.screenshot({path:OUT+'/'+w+'-set'+set[0]+'.png'})}}
  const hs=res.map(x=>x.h);const bads=res.filter(x=>x.bad);const ovs=res.filter(x=>x.ovl>4);
  ok(!bads.length,w+'x'+h+' лига '+lg+': голова и кольцо внутри клетки ('+res.length+' фишек) '+bads.map(x=>'клетка '+x.pos+' точек вне '+x.bad).join('; '));
  ok(Math.max(...hs)-Math.min(...hs)<=1,w+'x'+h+' лига '+lg+': одинаковый рост фишек ('+Math.min(...hs)+'..'+Math.max(...hs)+' px)');
  ok(!ovs.length,w+'x'+h+' лига '+lg+': фишка не заходит на полоску сектора '+ovs.map(x=>x.pos+':'+x.ovl).join(','));
  const cr=res.filter(x=>x.corner);if(lg>=1)ok(cr.every(x=>x.bot>=5),w+'x'+h+' лига '+lg+': кольцо в углу не ближе 6 px к нижнему краю ('+cr.map(x=>x.bot).join(',')+')')}
 ok(!errs.length,w+'x'+h+' ошибок консоли нет '+errs.join('; '));await p.close()}
await b.close();srv.close();console.log(bad?'SMOKE-TOKEN: замечаний '+bad:'smoke-token пройден');process.exit(bad?1:0)})();
