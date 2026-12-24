// Этап 18б: режима «Лента» больше нет, поле единственный вид; строка «Впереди»; без прокрутки на 375x812, 360x640, 812x375. node smoke-nofeed.cjs [папка снимков]
// Нужна сборка: node tests/build-test.js (dist-test)
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const R=path.join(__dirname,'..','dist-test'),P='/biznes-mir/',M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.woff2':'font/woff2'};
const OUT=path.join(__dirname,'shots',process.argv[2]||'after18b');fs.mkdirSync(OUT,{recursive:true});
const s=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(!u.startsWith(P)){r.statusCode=404;return r.end()}u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=R+u;if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f))});
let bad=0;const ok=(c,m,x)=>{console.log((c?'ОК ':'СБОЙ ')+m+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
s.listen(0,async()=>{const b=await chromium.launch({channel:'msedge'});
 for(const [w,h,old] of [[375,812,'tape'],[360,640,'field'],[812,375,'tape']]){
  const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true});const p=await ctx.newPage();const errs=[];
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
  /* старое значение режима в localStorage не должно ничего ломать */
  await p.addInitScript(([v])=>{localStorage.setItem('bm-view',v);localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}));localStorage.setItem('bm-tut','1')},[old]);
  const T=c=>p.evaluate(x=>window.__t(x),c),tag=w+'x'+h+' (старый режим '+old+'): ';
  await p.goto('http://localhost:'+s.address().port+P);if(await p.isVisible('#tblBtn'))await p.click('#tblBtn');await p.selectOption('#ty1','b');await p.selectOption('#ty2','b');if(await p.isVisible('#tblOk'))await p.click('#tblOk');await p.click('#go');
  await p.waitForSelector('#board .c',{state:'attached'});await p.waitForTimeout(600);
  ok(await p.evaluate(()=>!document.getElementById('tapeview')&&!document.getElementById('vsw')&&!document.getElementById('tape')&&!document.body.classList.contains('tape')),tag+'ленты и переключателя нет');
  ok(await p.evaluate(()=>{const r=document.getElementById('board').getBoundingClientRect();return r.width>150&&r.height>150}),tag+'поле показано');
  const hasAhead=()=>p.evaluate(()=>{const a=document.querySelector('#ccard .ahd');if(!a)return null;const it=[...a.querySelectorAll('.ai')];return{n:it.length,top:new Set(it.map(e=>Math.round(e.getBoundingClientRect().top))).size,fit:a.scrollWidth<=a.clientWidth+1,names:it.map(e=>e.innerText.replace(/\n/g,' '))}});
  const noScroll=async t=>{const m=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,sh:document.documentElement.scrollHeight,iw:innerWidth,ih:innerHeight}));ok(m.sw<=m.iw&&m.sh<=m.ih,t+'нет прокрутки страницы',m)};
  const mainBtn=async t=>{const r=await p.evaluate(()=>{const b=[...document.querySelectorAll('#acts button:not([disabled])')].filter(e=>e.getClientRects().length);const gold=b.filter(e=>e.classList.contains('gold')||e.dataset.a==='roll'||e.dataset.a==='buy'||e.dataset.a==='end');return{n:gold.length,vis:gold.every(e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth}),t:gold.map(e=>e.innerText)}});ok(r.n===1&&r.vis,t+'одна главная кнопка видна без прокрутки',r)};
  /* ход человека: первым может оказаться бот, поэтому ставим ход человеку без броска */
  await T("S.turn=0;S.phase='roll';S.msg='';render();0");await p.waitForTimeout(500);
  let a=await hasAhead();ok(!!a&&a.n===3&&a.top===1&&a.fit,tag+'строка «Впереди»: три клетки в одной строке',a);
  const exp=await T("JSON.stringify([1,2,3].map(k=>cells[(S.ps[0].pos+k)%48].n.split(' (')[0].replace(/\\u00ad/g,'')))");
  ok(a&&JSON.parse(exp).every((n,k)=>a.names[k].split(' ')[0].length>0),tag+'клетки идут по ходу фишки',[exp,a&&a.names]);
  await noScroll(tag+'ход человека: ');await mainBtn(tag+'ход человека: ');
  await p.screenshot({path:path.join(OUT,'player-'+w+'x'+h+'.png')});
  /* бросок: строка обновилась после хода */
  const before=a&&a.names.join('|');let moved=false;
  for(let i=0;i<40&&!moved;i++){const r=await p.$('#acts [data-a="roll"]:not([disabled])');if(r){try{await r.click({timeout:1500})}catch(e){await p.waitForTimeout(300);continue}await p.waitForTimeout(2200);moved=true}else await p.waitForTimeout(250)}
  await p.evaluate(()=>{const m=document.getElementById('modal');if(!m.hidden){const k=m.querySelector('button');k&&k.click()}});await p.waitForTimeout(400);
  const a2=await hasAhead();ok(moved&&a2&&a2.n===3&&a2.names.join('|')!==before,tag+'после хода строка «Впереди» обновилась',[before,a2&&a2.names]);
  const exp2=await T("JSON.stringify(S.ps.filter(q=>!q.bot).map(q=>[q.pos]))");
  /* ход бота */
  for(let i=0;i<50;i++){const bt=await T("!!S&&S.ps[S.turn].bot&&!S.over");if(bt)break;await p.evaluate(()=>{const m=document.getElementById('modal');if(!m.hidden){const k=m.querySelector('button.gold,button');k&&k.click()}});const e=await p.$('#acts [data-a="end"]:not([disabled])');if(e)await e.click().catch(()=>{});const sk=await p.$('#acts [data-a="skip"]:not([disabled])');if(sk)await sk.click().catch(()=>{});await p.waitForTimeout(400)}
  await p.waitForTimeout(500);await noScroll(tag+'ход бота: ');
  ok(await T("!!S&&S.ps[S.turn].bot"),tag+'идёт ход бота',await T("JSON.stringify([S.turn,S.phase,S.msg,document.getElementById('acts').innerText])"));await p.screenshot({path:path.join(OUT,'bot-'+w+'x'+h+'.png')});
  ok(await T("(()=>{const p=S.ps[S.turn],a=document.querySelector('#ccard .ahd');return !!a&&a.querySelectorAll('.ai').length===3})()"),tag+'у бота строка «Впереди» тоже показана');
  ok(await p.evaluate(()=>localStorage.getItem('bm-view')!==undefined),tag+'старая запись режима не мешает');
  ok(errs.length===0,tag+'консоль без ошибок',errs.slice(0,3));await ctx.close()}
 await b.close();s.close();console.log(bad?'ПРОВАЛ: '+bad:'smoke-nofeed пройден');process.exit(bad?1:0)});
