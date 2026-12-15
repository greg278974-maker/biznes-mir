// 9н: рамка владельца замкнута, домик только при филиалах, фишки одного размера и внутри клетки. node tests/smoke-owner.cjs [папка снимков]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const OUT=path.join(__dirname,'shots',process.argv[2]||'after9n');fs.mkdirSync(OUT,{recursive:true});
const dir=path.resolve(__dirname,'..','dist-test'),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const srv=http.createServer((q,r)=>{let u=q.url.split('?')[0];u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=path.join(dir,u);if(!fs.existsSync(f)){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'x');fs.createReadStream(f).pipe(r)});
(async()=>{await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({channel:'msedge'});let bad=0;const ok=(c,t)=>{console.log((c?'ОК ':'СБОЙ ')+t);if(!c)bad++};
for(const [w,h] of [[1920,1080],[1600,900],[1300,950]]){const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'})));
 await p.goto('http://localhost:'+srv.address().port+P);await p.click('#quick');await p.waitForSelector('.c',{state:'attached'});
 await p.evaluate(()=>{const C=__t('cells.map(c=>({n:c.n,t:c.t,i:c.i}))'),find=n=>C.find(c=>c.n&&c.n.startsWith(n)).i;const J=find('Джойстик'),K=find('Кристалл');
  __t('S.league=2');__t('S.own={};'+[[J,0,3],[K,1,5],[find('Надёжа'),0,0],[find('Мудрец'),2,1],[find('Френдзона'),1,2],[find('Вольтаж'),0,4],[find('Чемодан'),1,0],[find('Бодрое'),2,3]].map(([i,o,br])=>'S.own['+i+']={o:'+o+',br:'+br+',m:0}').join(';'));
  __t('S.ps.forEach((q,k)=>q.pos=['+[12,J,12,36]+'][k]);S.turn=0;S.phase="roll";render()');window.dispatchEvent(new Event('resize'))});
 await p.waitForTimeout(1200);
 const r=await p.evaluate(()=>{const o={open:[],noBr:[],hasBr:[],tokH:[],tokOut:[],tokJail:null,rows:{}};const R=e=>e.getBoundingClientRect();
  for(const i of Object.keys(__t('S.own'))){const c=document.getElementById('c'+i),l=document.getElementById('l'+i);if(!c||!l)continue;const a=R(c),b=R(l),br=__t('S.own['+i+'].br');
   const vert=c.classList.contains('side-l')||c.classList.contains('side-r');
   if(vert?(Math.abs(a.top-b.top)>.6||Math.abs(a.bottom-b.bottom)>.6):(Math.abs(a.left-b.left)>.6||Math.abs(a.right-b.right)>.6))o.open.push(i+' тело и полоска не на одной линии');
   const bd=document.querySelector('.bxl .bd'),has=[...document.querySelectorAll('.bxl .bd')].some(e=>{const q=R(e);return q.left>=b.left-1&&q.right<=b.right+1&&q.top>=b.top-1&&q.bottom<=b.bottom+1});
   (br?o.hasBr:o.noBr).push([i,has,br])}
  for(const t of document.querySelectorAll('.fxl>.tk')){const q=R(t);o.tokH.push(Math.round(q.height*10)/10)}
  const j=document.getElementById('c12'),jr=R(j);for(const t of document.querySelectorAll('.fxl>.tk')){const q=R(t),cx=q.left+q.width/2;if(cx>jr.left&&cx<jr.right&&q.top+q.height/2>jr.top&&q.top<jr.bottom){const ring=window.getComputedStyle(t,'::before');o.tokJail=[Math.round(q.bottom-jr.bottom),Math.round(jr.left-q.left),Math.round(q.right-jr.right)]}}
  for(const id of [34,36,25,26,30,14]){const c=document.getElementById('c'+id);o.rows[id]=c?parseFloat(getComputedStyle(c.querySelector('b')).fontSize):null}
  return o});
 ok(!r.open.length,w+'x'+h+' рамка владельца замкнута: тело и полоска на одной линии '+r.open.join('; '));
 ok(r.noBr.every(x=>!x[1]),w+'x'+h+' без филиалов домика нет ('+r.noBr.length+' клеток)');
 ok(r.hasBr.every(x=>x[1]),w+'x'+h+' с филиалами домик в полоске ('+r.hasBr.length+' клеток)');
 const mn=Math.min(...r.tokH),mx=Math.max(...r.tokH);ok(mx-mn<=Math.max(1.5,mx*.07),w+'x'+h+' фишки одного размера: '+mn+'..'+mx+' px (на клетке Проверка и на остальных)');
 ok(r.tokJail&&r.tokJail[0]<=0&&r.tokJail[1]<=0&&r.tokJail[2]<=0,w+'x'+h+' фишка на Проверке внутри карточки (отступ снизу/слева/справа '+r.tokJail+')');
 ok(!errs.length,w+'x'+h+' ошибок консоли нет '+errs.slice(0,2));
 await p.screenshot({path:OUT+'/'+w+'x'+h+'-owner.png'});await p.close()}
await b.close();srv.close();console.log(bad?'SMOKE-OWNER: замечаний '+bad:'smoke-owner пройден');process.exit(bad?1:0)})();
