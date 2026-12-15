// 9ф: подпись изменения денег в карточке игрока, названия медалей в окне наград целиком. node tests/smoke-polish.cjs [папка снимков]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after9f');fs.mkdirSync(OUT,{recursive:true});
const dir=path.resolve(__dirname,'..','dist-test'),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
const open=async(w,h)=>{const p=await b.newPage({viewport:{width:w,height:h}});p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
 await p.addInitScript(()=>localStorage.setItem('bm-anim',JSON.stringify({move:'f',dice:'f',build:'f'})));
 await p.goto('http://localhost:'+srv.address().port+P);await p.waitForSelector('#nm0',{state:'attached'});await p.click('#quick');await p.waitForSelector('.c',{state:'attached'});await p.waitForTimeout(900);return p};
const T=(p,c)=>p.evaluate(x=>window.__t(x),c);
/* 1. подпись денег */
for(const [w,h] of [[1300,950],[1600,900],[1920,1080]]){const p=await open(w,h);
 for(const [d,k] of [[-150,0],[98499,1]]){
  await T(p,'S.ps['+k+'].cash+='+d+';render()');await p.waitForTimeout(300);
  const r=await p.evaluate(k=>{const card=document.querySelectorAll('#psum .pc,#players .pl'),c=[...card].filter(e=>e.getClientRects().length)[k];if(!c)return{noCard:1};const cr=c.getBoundingClientRect();const ms=[...document.querySelectorAll('.fxm')].filter(e=>{const q=e.getBoundingClientRect();return q.bottom>cr.top-30&&q.top<cr.bottom&&q.right>cr.left&&q.left<cr.right});const ov=e=>{const q=e.getBoundingClientRect();return Math.max(0,Math.min(q.bottom,cr.bottom)-Math.max(q.top,cr.top))};ms.sort((a,b)=>ov(b)-ov(a));const m=ms[0];if(!m)return null;const mr=m.getBoundingClientRect();
   const pl=c.matches('.pl'),sum=pl?c.querySelector(':scope>span.num'):c.querySelector(':scope>b'),sr=sum.getBoundingClientRect();const hit=(a,b2)=>Math.min(a.right,b2.right)-Math.max(a.left,b2.left)>1&&Math.min(a.bottom,b2.bottom)-Math.max(a.top,b2.top)>1;
   const nm=pl?c.querySelector(':scope>b'):c.querySelector(':scope>span:not(.pth):not(.num)'),bt=[...c.querySelectorAll('button')];
   return{inCard:mr.left>=cr.left-1&&mr.right<=cr.right+1&&mr.top>=cr.top-2&&mr.bottom<=cr.bottom+1,rightGap:Math.round(sr.right-mr.right),sum:hit(mr,sr),name:nm?(()=>{const g=document.createRange();g.selectNodeContents(nm);return hit(mr,g.getBoundingClientRect())})():false,mr:[mr.left,mr.top,mr.right,mr.bottom].map(Math.round),cr:[cr.left,cr.top,cr.right,cr.bottom].map(Math.round),btn:bt.some(x=>hit(mr,x.getBoundingClientRect())),txt:m.textContent}},k);
  ok(r&&r.inCard,w+'x'+h+' подпись '+(d<0?'списания':'начисления')+' внутри карточки игрока '+JSON.stringify(r));
  ok(r&&r.rightGap<=2&&r.rightGap>=-2&&!r.name&&!r.btn&&!r.sum,w+'x'+h+' подпись справа у суммы, не закрывает имя, кнопки и саму сумму');
  if(d<0&&w===1300)await p.screenshot({path:OUT+'/1300-списание.png'});
  const tx=r&&r.txt;await p.waitForTimeout(1400);ok(await p.evaluate(tx=>![...document.querySelectorAll('.fxm')].some(e=>e.textContent===tx),tx),w+'x'+h+' подпись исчезла через 1.2 с')}
 ok(!p.errs.length,w+'x'+h+' ошибок консоли нет');await p.close()}
/* 2. окно наград: названия медалей не обрезаны */
for(const [w,h] of [[360,640],[1300,950]]){const p=await open(w,h);
 await T(p,"S.ps[1].bot=false;S.ps[0].cash=99999;S.limit=12;S.an.mono={'0:g1':1,'0:g2':1};S.an.b5={3:0};S.an.min={0:40,1:500};over()");await p.waitForTimeout(700);
 const r=await p.evaluate(()=>{const sm=[...document.querySelectorAll('#mbody .rew .mdl small')],d=document.querySelector('#modal .dlg')||document.getElementById('mbody'),q=d.getBoundingClientRect();
  return{n:sm.length,cut:sm.filter(s=>s.scrollWidth>s.clientWidth+1||s.scrollHeight>s.clientHeight+1||getComputedStyle(s).textOverflow==='ellipsis'&&s.scrollWidth>s.clientWidth).length,tall:sm.filter(s=>s.getBoundingClientRect().height>2*parseFloat(getComputedStyle(s).lineHeight)+1).length,inside:q.left>=-1&&q.right<=innerWidth+1&&q.top>=-1&&q.bottom<=innerHeight+1,names:sm.map(s=>s.textContent).join('|')}});
 ok(r.n>=6&&r.cut===0&&r.tall===0,w+'x'+h+' окно наград: названия медалей целиком, до 2 строк ('+r.n+' значков) '+r.names);
 ok(r.inside,w+'x'+h+' окно наград внутри экрана');await p.screenshot({path:OUT+'/'+w+'-окно-наград.png'});
 ok(!p.errs.length,w+'x'+h+' ошибок консоли нет');await p.close()}
await b.close();srv.close();console.log(bad?'SMOKE-POLISH: замечаний '+bad:'smoke-polish пройден');process.exit(bad?1:0)})();
