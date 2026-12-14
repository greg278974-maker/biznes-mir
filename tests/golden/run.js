// Золотой эталон: партия 4 ботов, "до банкротства", анимации выключены, посевной генератор, поддельные часы.
// node golden/run.js write   - записать expected-<зерно>.json
// node golden/run.js check   - сравнить с эталоном побайтно
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path'),http=require('http');
// С этапа 1 проверяется сборка Vite: перед партиями собирается dist-test (BM_TEST=1: добавляется window.__t, без минификации)
const DIST='dist-test';
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
function serveDist(){return new Promise(ok=>{const s=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,DIST,u);if(!f.startsWith(path.join(ROOT,DIST))||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.setHeader('content-type',MIME[path.extname(f)]||'application/octet-stream');r.end(fs.readFileSync(f))});s.listen(0,()=>ok({url:'http://localhost:'+s.address().port+'/',close:()=>s.close()}))})}
const ROOT=path.join(__dirname,'..','..');const SEEDS=[1,2,3,42,777];const MAXR=80,MAXSTEP=20000;
function hook(src){const i=src.lastIndexOf('}',src.lastIndexOf('</script>'));return src.slice(0,i)+'window.__t=c=>eval(c);\n'+src.slice(i)}
async function play(b,seed){
 const tmp=path.join(__dirname,'_g-'+seed+'.html');let srv=null;if(DIST)srv=await serveDist();else fs.writeFileSync(tmp,hook(fs.readFileSync(path.join(ROOT,'index.html'),'utf8')));
 const ctx=await b.newContext({viewport:{width:1300,height:950}});const pg=await ctx.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
 await pg.addInitScript(sd=>{let a=sd;Math.random=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  localStorage.setItem('bm-anim',JSON.stringify({move:'o',dice:'o',build:'o'}));localStorage.setItem('bm-auto','1')},seed);
 await pg.clock.install({time:0});await pg.goto(DIST?srv.url:'file:///'+tmp.split(path.sep).join('/'));await pg.clock.pauseAt(60000);
 for(let k=0;k<4;k++)await pg.selectOption('#ty'+k,'b');await pg.evaluate(()=>{document.getElementById('hmore').open=true});await pg.selectOption('#rounds','0');await pg.click('#go');
 const snap=()=>pg.evaluate(()=>window.__t(`JSON.stringify({round:S.round,over:!!S.over,
  ps:S.ps.map(p=>({id:p.id,name:p.name,cash:p.cash,pos:p.pos,out:!!p.out,own:Object.keys(S.own).filter(i=>S.own[i].o===p.id).map(Number).sort((a,b)=>a-b)})),
  price:S.price,branches:Object.keys(S.own).map(Number).sort((a,b)=>a-b).map(i=>[i,S.own[i].br||0,!!S.own[i].m]),
  feed:(S.feed||[]).map(e=>({n:e.n,i:e.i,pc:e.pc,text:e.text,round:e.round}))})`));
 const out=[];let last=-1,steps=0,seen=0;
 while(steps++<MAXSTEP){await pg.clock.runFor(500);
  if(await pg.evaluate(()=>window.__t("!S?'none':'go'"))==='none')continue;
  const j=JSON.parse(await snap());
  if(j.round!==last||j.over){last=j.round;const fresh=j.feed.filter(e=>e.n>seen);seen=Math.max(seen,...j.feed.map(e=>e.n),0);
   out.push({round:j.round,over:j.over,ps:j.ps,price:j.price,branches:j.branches,feedNew:fresh.reverse()})}
  if(j.over||j.round>MAXR)break}
 await ctx.close();if(srv)srv.close();else fs.unlinkSync(tmp);return{rounds:out,errs}}
(async()=>{require('child_process').execSync('npx vite build --outDir '+DIST,{cwd:ROOT,env:{...process.env,BM_TEST:'1'},stdio:'ignore'});const mode=process.argv[2]||'check';const b=await chromium.launch({channel:'msedge'});let bad=0;
 for(const seed of SEEDS){const r=await play(b,seed);const text=JSON.stringify(r.rounds,null,1)+'\n';const f=path.join(__dirname,'expected-'+seed+'.json');
  const last=r.rounds[r.rounds.length-1];const info='зерно '+seed+': записей '+r.rounds.length+', последний круг '+(last&&last.round)+', конец '+(last&&last.over)+', ошибок консоли '+r.errs.length;
  if(r.errs.length){console.log('СБОЙ '+info+' '+r.errs.slice(0,2).join('|'));bad++;continue}
  if(mode==='write'){fs.writeFileSync(f,text);console.log('записан '+info)}
  else{const same=fs.existsSync(f)&&fs.readFileSync(f,'utf8')===text;console.log((same?'ОК ':'СБОЙ ')+info);if(!same){bad++;fs.writeFileSync(path.join(__dirname,'actual-'+seed+'.json'),text)}}}
 await b.close();console.log(bad?'GOLDEN НЕ ПРОЙДЕН: '+bad:'golden пройден');process.exit(bad?1:0)})();
