// Кубики и зал славы: по 5 бросков человека при анимации «полная» и «короткая» против 2 ботов (dist-test, подпуть /biznes-mir/).
// Каждый бросок: класс throw появляется, результат 1..6, флаг UI.rolling после броска false. Зал славы открывается, в партии есть рамки аватара, настройки открываются.
// node tests/smoke-dice.cjs [папка dist-test]
const {chromium}=require('playwright-core');const http=require('http'),fs=require('fs'),path=require('path');
const R=path.resolve(process.argv[2]||path.join(__dirname,'..','dist-test')),P='/biznes-mir/';const M={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.webp':'image/webp'};
const s=http.createServer((q,r)=>{let u=q.url.split('?')[0];if(!u.startsWith(P)){r.statusCode=404;return r.end()}u=u.slice(P.length-1);if(u==='/')u='/index.html';const f=R+u;if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.statusCode=404;return r.end()}r.setHeader('content-type',M[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});
let bad=0;const ok=(c,m,x)=>{console.log((c?'ОК ':'СБОЙ ')+m+(c?'':' '+JSON.stringify(x)));if(!c)bad++};
const T=(p,c)=>p.evaluate(x=>window.__t(x),c);
async function play(b,port,mode,name){const ctx=await b.newContext({viewport:{width:1300,height:950}});const p=await ctx.newPage();const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/favicon|Failed to load resource/.test(m.text()))errs.push(m.text())});
 await p.addInitScript(v=>{localStorage.setItem('bm-anim',JSON.stringify({move:v,dice:v,build:v}));localStorage.setItem('bm-fame',JSON.stringify({'игрок':{name:'Игрок',total:900000,wins:3,games:5},'аня':{name:'Аня',total:120000,wins:1,games:4}}))},mode);
 await p.goto('http://localhost:'+port+P);
 await p.click('#fameBtn');await p.waitForTimeout(300);
 const fm=await p.evaluate(()=>{const t=document.body.innerText;return t.includes('Зал славы')&&t.includes('Игрок')&&t.includes('Аня')});ok(fm,name+': зал славы открывается и показывает игроков');
 await p.click('#pickov [data-x]');
 await p.selectOption('#ty1','b');await p.selectOption('#ty2','b');await p.selectOption('#ty3','x');await p.click('#go');await p.waitForSelector('.c');
 let rolls=0,threw=0,res=[],stuck=0;const clearModal=()=>p.evaluate(()=>{const m=document.getElementById('modal');if(m.hidden)return false;const b=m.querySelector('[data-a=skip],[data-a=notake],[data-a=offNo],button.alt,button');if(b){b.click();return true}return false});
 for(let i=0;i<2500&&rolls<5;i++){await p.waitForTimeout(150);if(await clearModal())continue;const e=await p.$('#acts button:not([disabled])');if(!e||!await e.isVisible())continue;const a=await e.getAttribute('data-a');
  if(a==='roll'){await e.click().catch(()=>{});rolls++;
   const saw=await p.waitForFunction(()=>document.querySelector('#d0.throw'),null,{timeout:1500}).then(()=>true).catch(()=>false);if(saw)threw++;
   let k=0;for(;k<60&&await T(p,'UI.rolling');k++)await p.waitForTimeout(100);if(k>=60)stuck++;
   res.push(JSON.parse(await T(p,'JSON.stringify(S.dice)')))}
  else if(['buy','end','stay','notake','skip','take'].includes(a))await e.click().catch(()=>{})}
 ok(rolls>=5,name+': сделано 5 бросков',rolls);ok(stuck===0&&await T(p,'UI.rolling')===false,name+': флаг rolling сброшен после каждого броска',stuck);
 ok(res.every(d=>d.length===2&&d[0]>=1&&d[0]<=6&&d[1]>=1&&d[1]<=6),name+': результаты 1..6',res);
 ok(threw===rolls,name+': кубики анимируются (класс throw) на каждом броске',[threw,rolls]);
 const fr=await p.evaluate(()=>({ava:document.querySelectorAll('.ava').length,frames:document.querySelectorAll('img[data-spr^="frames/"]').length}));ok(fr.ava>0,name+': рамки аватара на экране',fr);
 await p.click('#optBtn',{force:true});await p.waitForTimeout(300);ok(await p.evaluate(()=>!document.getElementById('optov').hidden),name+': настройки открываются');
 ok(errs.length===0,name+': консоль без ошибок',errs.slice(0,3));await ctx.close()}
s.listen(0,async()=>{const b=await chromium.launch({channel:'msedge'});const port=s.address().port;
 await b.close();for(const [m,n] of [['f','полная'],['s','короткая']]){const bb=await chromium.launch({channel:'msedge'});await play(bb,port,m,n);await bb.close()}s.close();console.log(bad?'SMOKE-DICE НЕ ПРОЙДЕН: '+bad:'smoke-dice пройден');process.exit(bad?1:0)});
