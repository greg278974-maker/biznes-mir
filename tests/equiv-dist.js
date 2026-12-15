// Эквивалентность одиночной игры: одинаковые случайные числа и часы, случайный «человек» жмёт любые доступные кнопки.
const {chromium}=require('playwright-core');const fs=require('fs'),path=require('path');
const S=path.join(__dirname,'..');const http=require('http');
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
function serve(dir){return new Promise(ok=>{const sv=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(u==='/')u='/index.html';const f=path.join(dir,u);if(!f.startsWith(dir)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.setHeader('content-type',MIME[path.extname(f)]||'x');r.end(fs.readFileSync(f))});sv.listen(0,()=>ok({url:'http://localhost:'+sv.address().port+'/',close:()=>sv.close()}))})}
function hook(src){const i=src.lastIndexOf('}',src.lastIndexOf('</script>'));return src.slice(0,i)+'window.__t=c=>eval(c);\n'+src.slice(i)}
async function run(b,file,seed,w,h){const ctx=await b.newContext({viewport:{width:w,height:h}});const pg=await ctx.newPage();const errs=[];
 pg.on('pageerror',e=>errs.push(e.message));pg.on('console',m=>m.type()==='error'&&!/Failed to load/.test(m.text())&&errs.push(m.text()));
 await pg.addInitScript(sd=>{let a=sd;const r=()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};Math.random=r},seed);
 await pg.clock.install({time:0});const sv=file.startsWith('dir:')?await serve(file.slice(4)):null;await pg.goto(sv?sv.url:'file:///'+file.split(path.sep).join('/'));await pg.clock.pauseAt(60000);
 await pg.selectOption('#ty1','h');await pg.fill('#nm1','Вторая');await pg.selectOption('#ty3','b');await pg.fill('#nm3','Бот Дана');await pg.click('#go');
 let x=seed*7+1;const rnd=n=>{x=(x*48271)%2147483647;return x%n};const used={};let steps=0;
 while(steps++<900){await pg.clock.runFor(700);
  const st=await pg.evaluate(()=>window.__t("!S?'none':S.fameDone?'over':'go'"));if(st!=='go')break;
  const used1=await pg.evaluate(([k1,k2,k3,k4])=>{const m=document.getElementById('modal');const vis=e=>!e.disabled&&e.getClientRects().length;
   let list;if(!m.hidden){const boxes=[...m.querySelectorAll('input[type=checkbox]:not(:disabled)')];if(boxes.length&&k3%2)boxes[k2%boxes.length].click();
     const money=m.querySelector('#trMb');if(money&&k4%3===0){money.value=(k4%20)*10000;money.oninput&&money.oninput()}
     list=[...m.querySelectorAll('button')].filter(vis).filter(e=>e.id!=='dBust'||k2%12===0)}
   else{const main=[...document.querySelectorAll('.turn button')].filter(vis),side=[...document.querySelectorAll('.panel button,#ccard button')].filter(vis).filter(e=>!e.closest('#gameActs'));
     list=(side.length&&k3%4===0)?side:main;
     if(window.__t("S.phase==='tele'&&!cur().bot")&&k3%2){const t=[...document.querySelectorAll('.c.tgt')];if(t.length){t[k2%t.length].click();return'tele'}}}
   if(!list.length)return null;const e=list[k1%list.length];const name=e.id||e.dataset.a||Object.keys(e.dataset)[0]||e.textContent.slice(0,12);e.click();return name},[rnd(1000),rnd(1000),rnd(1000),rnd(1000)]);
  if(used1)used[used1]=(used[used1]||0)+1}
 const out=await pg.evaluate(()=>window.__t("JSON.stringify({log:S?S.log:null,round:S?S.round:0,ps:S?S.ps.map(p=>[p.name,p.cash,p.pos,p.out,p.cards]):null,own:S?S.own:null})"));
 await ctx.close();if(sv)sv.close();return{out,errs,used,steps}}
module.exports={hook};
if(require.main===module)(async()=>{const OLD=process.argv[2],NEWD=path.join(S,'dist-test');
 fs.writeFileSync(S+'/eq-a.html',hook(fs.readFileSync(OLD+'/index.html','utf8')));
 const b=await chromium.launch({channel:'msedge'});let bad=0;const total={};
 for(const [seed,w,h] of [[1,1300,950],[2,1300,950],[3,1300,950],[4,1300,950],[5,1300,950],[6,1300,950]]){
  const A=await run(b,S+'/eq-a.html',seed,w,h),B=await run(b,'dir:'+NEWD,seed,w,h);const same=A.out===B.out;if(!same||B.errs.length)bad++;
  for(const k in B.used)total[k]=(total[k]||0)+B.used[k];const j=JSON.parse(B.out);
  console.log('seed',seed,'совпадает',same,'круг',j.round,'строк журнала',j.log&&j.log.length,'ошибки',A.errs.length,B.errs.length,B.errs.slice(0,2).join('|'))}
 console.log('нажатия:',JSON.stringify(total));console.log(bad?'ЕСТЬ РАСХОЖДЕНИЯ '+bad:'всё совпало');fs.unlinkSync(S+'/eq-a.html');await b.close()})();