// Быстрый старт и стол для новичков (LocalTransport, вкладки одного браузера). node net/quickstart.js (из папки tests)
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.join(__dirname,'..','..');const PF=process.env.BM_PLATFORM||'';const DIST=PF?'dist-pikabu-test':'dist-test';
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'};
const serve=()=>new Promise(ok=>{const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,DIST,u);if(!f.startsWith(path.join(ROOT,DIST))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,()=>ok({url:'http://localhost:'+s.address().port+'/',close:()=>s.close()}))});
let bad=0;const ok=(c,m,x)=>{console.log((c?'ОК ':'СБОЙ ')+m+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
(async()=>{require('child_process').execSync('npx vite build --outDir dist-test',{cwd:ROOT,env:{...process.env,BM_TEST:'1'},stdio:'ignore'});
 const srv=await serve(),b=await chromium.launch({channel:'msedge'}),ctx=await b.newContext({viewport:{width:1300,height:950}}),errs=[];
 const T=(p,c)=>p.evaluate(x=>window.__t(x),c);
 const open=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));await p.addInitScript(()=>localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'})));await p.goto(srv.url+'?local&events=1');await p.waitForFunction(()=>typeof window.__t==='function');return p};
 const A=await open(),B=await open();
 await A.click('#netBtn');await A.fill('#netName','Хост');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
 await B.click('#netBtn');await B.fill('#netName','Гость');await B.fill('#netCode',code);await B.click('#netFind');await B.waitForSelector('[data-seat]');await B.fill('#netSeatName','Гость');await B.click('[data-seat="1"]');
 await A.waitForFunction(()=>window.__t('!!NET.seats.list[1]'));await A.click('#netStart');await B.waitForFunction(()=>window.__t('!!S&&NET.me!==null'));
 ok(await T(A,'!!(S.crisisOn&&S.goals&&S.goals.length===4)'),'кризисы включены, цели выданы');
 ok(await T(B,'S.seed')===await T(A,'S.seed'),'seed общий у хоста и гостя');
 /* перематываем на круг первого кризиса: расписание берём из того же seed */
 let r=8;for(;r<11;r++){await T(A,'S.round='+r+';render();netPublish()');if(await A.$('#crisis'))break}
 await B.waitForSelector('#crisis',{timeout:8000}).catch(()=>{});
 const txt=async p=>(await p.$('#crisis'))?p.textContent('#crisis'):'';
 ok(!!await txt(A)&&await txt(A)===await txt(B),'баннер одинаковый у хоста и гостя',[await txt(A),await txt(B)]);
 ok(await B.evaluate(()=>document.querySelectorAll('#goal').length===1),'у гостя одна цель: своя');
 await T(A,'endGame()');await B.waitForSelector('.goals',{timeout:8000}).catch(()=>{});
 ok(await A.evaluate(()=>document.querySelectorAll('.goals p').length===4)&&await B.evaluate(()=>document.querySelectorAll('.goals p').length===4),'в итогах открыты все цели');
 ok(errs.length===0,'консоль без ошибок',errs.slice(0,3));
 await b.close();srv.close();console.log(bad?'CRISIS НЕ ПРОЙДЕН: '+bad:'crisis пройден');process.exit(bad?1:0)})();
