// Две-три вкладки одного браузера в проверочном режиме (?local): настоящий main.js из dist-test, LocalTransport, uid у каждой вкладки свой.
// node net/browser.js  (из папки tests)
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),http=require('http');
const ROOT=path.join(__dirname,'..','..');const PF=process.env.BM_PLATFORM||'';const DIST=PF?'dist-pikabu-test':'dist-test';
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'};
const serve=()=>new Promise(ok=>{const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,DIST,u);if(!f.startsWith(path.join(ROOT,DIST))||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,()=>ok({url:'http://localhost:'+s.address().port+'/',close:()=>s.close()}))});
let bad=0;const ok=(c,m,x)=>{console.log((c?'ОК ':'СБОЙ ')+m+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
(async()=>{require('child_process').execSync('npx vite build --outDir '+DIST,{cwd:ROOT,env:{...process.env,BM_TEST:'1',...(PF?{PLATFORM:PF,SUPABASE_URL:process.env.SUPABASE_URL||'https://stub-project.supabase.co',SUPABASE_ANON_KEY:process.env.SUPABASE_ANON_KEY||'stub'}:{})},stdio:'ignore'});
 const srv=await serve();const b=await chromium.launch({channel:'msedge'});const ctx=await b.newContext({viewport:{width:1300,height:950}});const errs=[];
 const open=async()=>{const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));await p.addInitScript(()=>{localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}))});await p.route(/(eponesh|gamepush).com/,r=>r.abort());await p.goto(srv.url+'?local');await p.waitForFunction(()=>typeof window.__t==='function',null,{timeout:15000});return p};
 const T=(p,c)=>p.evaluate(x=>window.__t(x),c);
 const A=await open(),B=await open(),C=await open();
 await A.click('#netBtn');await A.fill('#netName','Хост');await A.click('#netCreate');await A.waitForSelector('#netRoomCode');const code=await A.textContent('#netRoomCode');
 ok(/^[A-Z2-9]{4}$/.test(code),'комната создана, код '+code);
 const uidA=await T(A,'NET.uid'),seats0=JSON.parse(await T(A,'JSON.stringify(NET.seats)'));
 ok(!!uidA&&seats0.list[0].uid===uidA&&!JSON.stringify(seats0).includes('token'),'в местах uid ведущего, токенов нет',seats0.list[0]);
 await B.click('#netBtn');await B.fill('#netName','Гость');await B.fill('#netCode',code);await B.click('#netFind');await B.waitForSelector('[data-seat]');
 await B.fill('#netSeatName','Гость');await B.click('[data-seat="1"]');
 await A.waitForFunction(()=>window.__t('!!NET.seats.list[1]'));
 const uidB=await T(B,'NET.uid'),s1=await T(A,'NET.seats.list[1].uid');ok(uidB&&uidB!==uidA&&s1===uidB,'место 1 записано на uid гостя из сообщения',[uidA,uidB,s1]);
 await A.click('#netStart');await A.waitForFunction(()=>window.__t('!!S'),null,{timeout:5000}).catch(async()=>console.log('ERR',errs,await A.textContent('#netErr').catch(e=>'-')));await B.waitForFunction(()=>window.__t('!!S&&NET.me!==null'),null,{timeout:6000}).catch(async()=>console.log('B:',await T(B,'JSON.stringify({on:NET.on,me:NET.me,ver:NET.ver,st:NET.status,S:!!S,seats:NET.seats&&NET.seats.list.map(x=>x&&[x.uid,x.pid])})'),'A:',await T(A,'JSON.stringify({ver:NET.ver,seats:NET.seats.list.map(x=>x&&[x.uid,x.pid])})')));
 ok(await T(B,'NET.me')===1,'гость получил своё место по uid, pid=1');
 /* чужая вкладка C (не за столом) шлёт ход от имени гостя: в action подставляем всё, что можно */
 await T(A,"S.turn=1;S.phase='roll';S.dbl=0;S.again=false;render()");const before=JSON.stringify(await T(A,'[S.ps[1].pos,S.log.length,S.phase]'));
 await C.evaluate(c=>window.__t("netTransport().send('"+c+"',1,{t:'roll',uid:'"+'X'+"',token:'x',seat:1})"),code);await C.waitForTimeout(600);
 ok(JSON.stringify(await T(A,'[S.ps[1].pos,S.log.length,S.phase]'))===before,'ход от чужого uid отвергнут',before);
 await B.evaluate(()=>window.__t("netSend({t:'roll'})"));await A.waitForFunction(()=>window.__t("S.phase!=='roll'||S.turn!==1||S.log.length>0&&S.rolling"),null,{timeout:8000}).catch(()=>{});await A.waitForTimeout(1500);
 const after=JSON.stringify(await T(A,'[S.ps[1].pos,S.log.length,S.phase]'));ok(after!==before,'ход от uid гостя принят ведущим',[before,after]);
 /* кубики: после броска гостя флаг rolling у обоих сброшен, у гостя пришла та же анимация */
 const idle=async pg=>{for(let i=0;i<80&&await T(pg,'UI.rolling');i++)await pg.waitForTimeout(100);return T(pg,'UI.rolling')};
 await A.waitForTimeout(1500);ok(await idle(A)===false&&await idle(B)===false,'бросок гостя: rolling у хоста и гостя false',[await T(A,'UI.rolling'),await T(B,'UI.rolling')]);
 const dA=await T(A,'JSON.stringify(S.dice)'),dB=await T(B,'JSON.stringify(S.dice)');ok(dA===dB&&JSON.parse(dA).length===2,'кубики гостя и хоста совпадают',[dA,dB]);
 /* бросок хоста */
 await T(A,"S.turn=0;S.phase='roll';S.dbl=0;S.again=false;S.trq=null;render()");const n0=await T(A,'S.spin?S.spin.n:0');
 await A.click('#acts [data-a="roll"]',{force:true});await A.waitForFunction(n=>window.__t('(S.spin?S.spin.n:0)')>n,n0,{timeout:5000}).catch(()=>{});await A.waitForTimeout(1800);
 const nA=await T(A,'S.spin?S.spin.n:0');ok(nA>n0,'бросок хоста принят (spin.n вырос)',[n0,nA]);ok(await idle(A)===false&&await idle(B)===false,'бросок хоста: rolling у хоста и гостя false',[await T(A,'UI.rolling'),await T(B,'UI.rolling')]);
 ok(await T(B,'S.spin?S.spin.n:0')===nA,'гость получил тот же номер броска',[nA,await T(B,'S.spin?S.spin.n:0')]);
 ok(errs.length===0,'ошибок консоли нет',errs.slice(0,3));
 await b.close();srv.close();console.log(bad?'NET BROWSER НЕ ПРОЙДЕН: '+bad:'net browser пройден');process.exit(bad?1:0)})();
