// Звук и сворачивание вкладки (этап 9б-7): при visibilitychange в hidden звук приостанавливается и новые звуки не создаются, при возврате возобновляется, если звук был включён.
// node tests/smoke-sound.cjs [папка dist-test]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const R=path.resolve(process.argv[2]||path.join(__dirname,'..','dist-test')),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const s=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(!u.startsWith(P)){r.statusCode=404;return r.end()}u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=R+u;if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
let bad=0;const ok=(c,m,x)=>{console.log((c?'ОК ':'СБОЙ ')+m+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
const T=(p,c)=>p.evaluate(x=>window.__t(x),c);
const vis=(p,h)=>p.evaluate(h=>{Object.defineProperty(document,'hidden',{get:()=>h,configurable:true});Object.defineProperty(document,'visibilityState',{get:()=>h?'hidden':'visible',configurable:true});document.dispatchEvent(new Event('visibilitychange'))},h);
s.listen(0,async()=>{const b=await chromium.launch({channel:'msedge',args:['--autoplay-policy=no-user-gesture-required']});const port=s.address().port;
 const ctx=await b.newContext({viewport:{width:1300,height:950}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{localStorage.setItem('bm-snd','1')});
 await p.goto('http://localhost:'+port+P);await p.click('#go');await p.waitForSelector('.c',{state:'attached'});await p.waitForTimeout(400);
 await T(p,'snd=true;SFX.card()');await p.waitForTimeout(300);
 ok(await T(p,'!!AC&&AC.state')==='running','звук включён: контекст работает',await T(p,'AC&&AC.state'));
 await vis(p,true);await p.waitForTimeout(300);
 ok(await T(p,'AC.state')==='suspended','вкладка свёрнута: звук приостановлен',await T(p,'AC.state'));
 const n0=await T(p,'(()=>{let n=0;const o=AC.createOscillator.bind(AC);AC.createOscillator=()=>{n++;return o()};window.__n=()=>n;return 0})()');
 await T(p,'SFX.card()');ok(await T(p,'window.__n()')===0,'вкладка свёрнута: новые звуки не создаются');
 await vis(p,false);await p.waitForTimeout(300);
 ok(await T(p,'AC.state')==='running','вкладка вернулась: звук возобновлён',await T(p,'AC.state'));
 await T(p,'SFX.card()');ok(await T(p,'window.__n()')>0,'после возврата звуки создаются снова');
 await T(p,'snd=false');await vis(p,true);await p.waitForTimeout(200);await vis(p,false);await p.waitForTimeout(300);
 ok(await T(p,'AC.state')==='suspended','звук был выключен: при возврате не возобновляется',await T(p,'AC.state'));
 ok(errs.length===0,'консоль без ошибок',errs.slice(0,3));
 await b.close();s.close();console.log(bad?'SMOKE-SOUND НЕ ПРОЙДЕН: '+bad:'smoke-sound пройден');process.exit(bad?1:0)});
